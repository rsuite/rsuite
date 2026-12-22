import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import ts from 'typescript';
import { createHookDocuments } from '../../docs/scripts/hook-types.js';
import { grade } from './grade.mjs';
import { directory, root } from './tasks.mjs';
import { external } from './storage.mjs';
import { installSkill, prepareMcp, probeMcp, serveDocs, snapshot } from './snapshot.mjs';

function checkExamples(examples) {
  const config = ts.getParsedCommandLineOfConfigFile(
    join(directory, 'tsconfig.json'),
    {},
    {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic: d => {
        throw Error(String(d.messageText));
      }
    }
  );
  const host = ts.createCompilerHost(config.options);
  const read = host.readFile;
  host.readFile = file => examples.get(file) ?? read(file);
  const program = ts.createProgram(
    [...examples.keys(), join(root, 'src/global.d.ts')],
    config.options,
    host
  );
  const errors = [...config.errors, ...ts.getPreEmitDiagnostics(program)];
  assert.equal(errors.length, 0, ts.formatDiagnostics(errors, host));
  for (const [file, source] of examples) assert.equal(program.getSourceFile(file)?.text, source);
}

function checkFormAndCascader(examples, docs, dir) {
  const form = JSON.parse(docs.get('/api/types/form')).Form.props;
  const cascader = JSON.parse(docs.get('/api/types/cascader')).Cascader.props;
  assert.match(form.model.description, /model\.check\(values\)/);
  assert.match(form.model.description, /name\?\.hasError/);
  assert.match(form.onSubmit.type, /Record<string, any> \| null/);
  assert.ok(form.onSubmit.description.includes("FormProps['onSubmit']"));
  assert.equal(cascader.value.type, 'string | number | null');
  assert.equal(cascader.defaultValue.type, cascader.value.type);
  assert.ok(cascader.onChange.type.includes(cascader.value.type));
  assert.match(cascader.value.description, /numeric/i);

  const skill = readFileSync(join(dir, 'rsuite/SKILL.md'), 'utf8');
  const formExample = skill.match(/### Form with validation\s+```tsx\n([\s\S]*?)\n```/)?.[1];
  assert.ok(formExample?.includes("FormProps['onSubmit']"), 'Missing named Form submit handler');
  examples.set(join(directory, 'profile-form.tsx'), formExample);
  const snippet = skill.match(/```ts\n(const result = model\.check\(values\);[\s\S]*?)\n```/)?.[1];
  assert.ok(snippet, 'Missing manual validation example');
  examples.set(
    join(directory, 'validation.tsx'),
    `
import { Cascader, Schema } from 'rsuite';
const model = Schema.Model({ name: Schema.Types.StringType().isRequired('Required') });
export function validate(values: { name: string }) {
  ${snippet}
  return message;
}
type Selection = ${cascader.value.type};
export function picker(value: Selection, select: (next: Selection) => void) {
  return <Cascader value={value} data={[{ label: 'New', value: 1 }]} onChange={select} />;
}`
  );
}

// Put the retrieved generic example inside a test-only UI. No grading data
// or picker implementation is included in the published hook document.
async function checkSearch(example) {
  const code =
    example +
    `
import { useEffect, useState } from 'react';
import { Input, SelectPicker } from 'rsuite';
import type { SearchProps } from './types';

export default function App({ search, choose }: SearchProps) {
  const [query, setQuery] = useState('');
  const [term, setTerm] = useState('');
  const [id, setId] = useState<number | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setTerm(query), 200);
    return () => clearTimeout(timer);
  }, [query]);
  const { items, loading } = useCatalog(query === term ? term : '', search);
  function select(value: number | null) {
    setId(value);
    choose(value);
  }
  return <>
    <Input aria-label="Query" value={query} onChange={text => {
      setQuery(text);
      if (!text && id !== null) select(null);
    }} />
    <SelectPicker searchable={false} value={id} onChange={select} data={items} loading={loading} />
  </>;
}`;
  const browser = await chromium.launch({ chromiumSandbox: process.platform === 'darwin' });
  try {
    const result = await grade(browser, 'search', code);
    assert.equal(result.stage, 'pass', JSON.stringify(result));
    console.log(result.checks.join('\n'));
  } finally {
    await browser.close();
  }
}

async function checkHooks(dir) {
  const { docs, missingHooks } = snapshot();
  assert.deepEqual(missingHooks, []);
  const index = JSON.parse(docs.get('/api/types/index'));
  const definitions = index.hooks.map(id => {
    const doc = JSON.parse(docs.get('/api/types/' + id));
    assert.equal(Object.keys(doc).length, 1);
    const name = Object.keys(doc)[0];
    assert.equal(name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(), id);
    return { id, name, doc };
  });
  const generated = createHookDocuments(definitions);
  const examples = new Map();
  for (const { id, name, doc } of definitions) {
    assert.deepEqual(doc, generated[id], 'Regenerate stale hook ' + id);
    assert.match(doc[name].signature, new RegExp('^' + name + '[<(]'));
    examples.set(join(directory, id + '.tsx'), doc[name].example);
  }
  installSkill(dir, docs);
  checkFormAndCascader(examples, docs, dir);
  checkExamples(examples);
  const { entry } = prepareMcp(dir);
  const server = await serveDocs(docs);
  const script = async (tool, arg, offline = false, compact = false) => {
    const env = { ...process.env, RSUITE_BASE_URL: server.url };
    if (offline)
      env.NODE_OPTIONS = '--import=' + pathToFileURL(join(dir, 'rsuite/offline.mjs')).href;
    const { stdout } = await promisify(execFile)(
      process.execPath,
      [join(dir, 'rsuite/scripts', tool + '.mjs'), arg, ...(compact ? ['--compact'] : [])],
      { env }
    );
    return compact ? stdout.trim() : JSON.parse(stdout);
  };
  let searchExample;
  try {
    await probeMcp(dir, entry, server.url, async client => {
      const { resources } = await client.listResources();
      const call = async (name, args) => {
        const response = await client.callTool({ name, arguments: args });
        assert.ok(!response.isError, response.content[0].text);
        return JSON.parse(response.content[0].text);
      };
      let fullBytes = 0,
        compactBytes = 0,
        props = 0;
      const names = {};
      for (const componentId of index.components) {
        const full = JSON.parse(docs.get('/api/types/' + componentId));
        const cli = await script('get_component_props', componentId, true, true);
        const response = await client.callTool({
          name: 'get_component_props',
          arguments: { componentId, compact: true }
        });
        assert.equal(response.content[0].text, cli, componentId);
        const compact = JSON.parse(cli);
        assert.deepEqual(Object.keys(compact), Object.keys(full));
        for (const [name, definition] of Object.entries(full)) {
          names[name] = componentId;
          assert.deepEqual(Object.keys(compact[name].props), Object.keys(definition.props));
          for (const [key, prop] of Object.entries(definition.props)) {
            const actual = compact[name].props[key];
            assert.equal(actual.type, prop.type);
            assert.equal(actual.isRequired ?? false, prop.isRequired);
            assert.equal(actual.defaultValue, prop.defaultValue);
            if (['model', 'onSubmit', 'value', 'onChange', 'onCascadeChange'].includes(key))
              assert.equal(actual.description, prop.description);
            else assert.equal(actual.description, undefined);
            if (!prop.isRequired) assert.equal(actual.isRequired, undefined);
            props++;
          }
        }
        const original = await client.callTool({
          name: 'get_component_props',
          arguments: { componentId }
        });
        assert.deepEqual(JSON.parse(original.content[0].text), full);
        assert.deepEqual(await script('get_component_props', componentId, true), full);
        fullBytes += Buffer.byteLength(original.content[0].text);
        compactBytes += Buffer.byteLength(cli);
      }
      assert.deepEqual(index.componentNames, names);
      assert.ok(compactBytes < fullBytes);
      console.log(
        'PASS compact',
        index.components.length,
        'documents',
        props,
        'props',
        fullBytes,
        '→',
        compactBytes,
        'bytes'
      );
      for (const name of ['Col', 'Table.Cell', 'Form.Control', 'HStack']) {
        const owner = JSON.parse(docs.get('/api/types/' + names[name]));
        const projected = JSON.parse(await script('get_component_props', names[name], true, true));
        const member = { [name]: projected[name] };
        assert.deepEqual(JSON.parse(await script('get_component_props', name, true, true)), member);
        assert.deepEqual(
          await call('get_component_props', { componentId: name, compact: true }),
          member
        );
        assert.deepEqual(
          await call('get_component_props', {
            componentId: names[name],
            componentName: name,
            compact: true
          }),
          projected[name].props
        );
        assert.deepEqual(await script('get_component_props', name, true), { [name]: owner[name] });
        assert.deepEqual(await call('get_component_props', { componentId: name }), {
          [name]: owner[name]
        });
        assert.deepEqual(
          await call('get_component_props', { componentId: names[name], componentName: name }),
          owner[name].props
        );
      }
      const bad = await client.callTool({
        name: 'get_component_props',
        arguments: { componentId: 'button', compact: 'false' }
      });
      assert.ok(bad.isError);
      await assert.rejects(script('get_component_props', '--unknown'), /Unknown option/);
      for (const name of ['Form', 'Cascader']) {
        const componentId = name.toLowerCase();
        const doc = JSON.parse(docs.get('/api/types/' + componentId));
        assert.deepEqual(await script('get_component_props', name, true), doc);
        assert.deepEqual(await call('get_component_props', { componentId }), doc);
        console.log('PASS', componentId, '· Skill, MCP tool, TypeScript');
      }
      for (const { id, name, doc } of definitions) {
        const uri = 'rsuite://hook/' + id;
        assert.ok(
          resources.some(r => r.uri === uri),
          uri
        );
        const { contents } = await client.readResource({ uri });
        assert.deepEqual(JSON.parse(contents[0].text), doc);
        for (const hookId of [name, id]) {
          assert.deepEqual(await script('get_hook', hookId), doc);
          assert.deepEqual(await call('get_hook', { hookId }), doc);
        }
        assert.deepEqual(await script('get_component_props', name), doc);
        assert.deepEqual(await call('get_component_props', { componentId: id }), doc);
        assert.deepEqual(
          await call('get_component_props', { componentId: name, compact: true }),
          doc
        );
        assert.deepEqual(JSON.parse(await script('get_component_props', name, true, true)), doc);
        const offline = await script('get_hook', name, true);
        assert.deepEqual(offline, doc);
        if (name === 'useAsyncSearch') searchExample = offline[name].example;
        console.log('PASS', id, '· Skill, MCP tool, resource, legacy lookup, TypeScript');
      }
      await assert.rejects(script('get_hook', 'table'), /Unknown hook/);
      const unknown = await client.callTool({ name: 'get_hook', arguments: { hookId: 'table' } });
      assert.ok(unknown.isError);
      assert.match(unknown.content[0].text, /Unknown hook/);
    });
  } finally {
    server.close();
  }
  assert.ok(searchExample);
  await checkSearch(searchExample);
}

if (process.platform === 'darwin') external();
const dir = mkdtempSync(join(tmpdir(), 'rsuite-hooks-'));
try {
  await checkHooks(dir);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
