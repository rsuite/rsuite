import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import ts from 'typescript';
import LLMSSimpleGenerator from '../../docs/scripts/generate-llms-txt.js';
import { grade } from './grade.mjs';
import { examples as queries, observed } from './recipe-queries.mjs';
import { external } from './storage.mjs';
import { prepareMcp, probeMcp, serveDocs, skillDir, snapshot } from './snapshot.mjs';
import { pilot, root, tasks } from './tasks.mjs';

// Map public examples to existing checks here. Keep the private fixtures and
// grading code out of the catalog, and the catalog out of live benchmark inputs.
const workflows = {
  'member-editor': 'members',
  'registration-form': 'registration',
  'remote-select': 'search',
  'order-filters': 'orders',
  'tree-permissions': 'permissions'
};

const prefix = '/react/recipes/';
function loadCatalog() {
  const { docs } = snapshot();
  const dir = join(root, 'docs/public/react/recipes');
  assert.ok(![...docs.keys()].some(path => path.startsWith(prefix)));
  const files = readdirSync(dir).filter(name => name === 'index.json' || name.endsWith('.tsx'));
  for (const file of files) docs.set(prefix + file, readFileSync(join(dir, file), 'utf8'));
  const index = JSON.parse(docs.get(prefix + 'index.json'));
  const links = new LLMSSimpleGenerator().generateResourceUrls();
  const ids = index.map(item => item.id);
  assert.deepEqual([...ids].sort(), Object.keys(workflows).sort());
  assert.deepEqual(files.sort(), ['index.json', ...ids.map(id => id + '.tsx')].sort());
  for (const { id, title, description, components, keywords, code, signals } of index) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(pilot.includes(workflows[id]));
    assert.ok(title && description && keywords.length);
    assert.ok(signals.topics.length && signals.phrases.length);
    const groups = [...signals.topics, ...signals.details];
    const terms = groups.flat();
    assert.equal(new Set(terms).size, terms.length, 'Duplicate signal in ' + id);
    for (const group of [...groups, signals.phrases]) {
      assert.ok(Array.isArray(group) && group.length);
      for (const term of group) assert.match(term, /^[a-z0-9\p{Script=Han}]+( [a-z0-9]+)*$/u);
    }
    assert.ok(links.some(link => link.name === title && link.url.endsWith(prefix + id + '.tsx')));
    assert.equal(code, undefined);
    const source = ts.createSourceFile(
      id + '.tsx',
      docs.get(prefix + id + '.tsx'),
      ts.ScriptTarget.Latest
    );
    const imports = source.statements.filter(ts.isImportDeclaration);
    assert.deepEqual(imports.map(node => node.moduleSpecifier.text).sort(), ['react', 'rsuite']);
    const api = imports.find(node => node.moduleSpecifier.text === 'rsuite');
    const bindings = api.importClause.namedBindings.elements;
    assert.deepEqual(bindings.map(node => node.name.text).sort(), [...components].sort());
  }
  const summaries = index.map(({ id, title, description, components, keywords }) => ({
    id,
    title,
    description,
    components,
    keywords
  }));
  return { docs, index: summaries };
}

async function checkClients(dir, docs, index) {
  const { entry } = prepareMcp(dir);
  const requested = new Set();
  const server = await serveDocs({
    get(path) {
      requested.add(path);
      return docs.get(path);
    }
  });
  const examples = [];
  const script = async (name, ...args) => {
    const { stdout } = await promisify(execFile)(
      process.execPath,
      [join(skillDir, 'scripts', name + '.mjs'), ...args],
      {
        env: {
          ...process.env,
          RSUITE_BASE_URL: args.includes('--local') ? 'http://127.0.0.1:1' : server.url
        }
      }
    );
    return stdout;
  };
  try {
    // The published service entry must work outside the source checkout too.
    const { RSuiteService } = await import(pathToFileURL(join(dir, 'mcp/dist/rsuite-service.js')));
    const service = new RSuiteService({ baseUrl: server.url });
    assert.deepEqual(await service.listRecipes('Table Modal', 1), index.slice(0, 1));
    await probeMcp(dir, entry, server.url, async client => {
      const { tools } = await client.listTools();
      for (const name of ['list_recipes', 'get_recipe', 'find_recipe'])
        assert.ok(
          tools.some(tool => tool.name === name),
          name
        );
      const { resources } = await client.listResources();
      const call = async (name, args) => {
        const response = await client.callTool({ name, arguments: args });
        assert.ok(!response.isError, response.content[0].text);
        return JSON.parse(response.content[0].text);
      };
      assert.deepEqual(await call('list_recipes', {}), index);
      assert.deepEqual(JSON.parse(await script('list_recipes')), index);
      assert.deepEqual(JSON.parse(await script('list_recipes', '--local')), index);
      for (const [query, ids] of [
        ['TABLE modal', ['member-editor']],
        ['表单校验', ['registration-form']],
        ['远程搜索', ['remote-select']],
        ['useAsyncSearch', ['remote-select']],
        ['表格', ['member-editor', 'order-filters']],
        ['树形权限', ['tree-permissions']],
        ['Table SelectPicker', []],
        ['搜索并编辑成员表格，按日期区间和订单状态筛选', ['order-filters', 'member-editor']],
        ['missing-workflow', []]
      ]) {
        const expected = ids.map(id => index.find(item => item.id === id));
        assert.deepEqual(await call('list_recipes', { query }), expected);
        assert.deepEqual(JSON.parse(await script('list_recipes', query)), expected);
      }
      for (const [query, id] of queries) {
        const expected = id ? [index.find(item => item.id === id)] : [];
        assert.deepEqual(await call('list_recipes', { query, limit: 1 }), expected, query);
        for (const args of [[], ['--local']]) {
          const output = await script('list_recipes', ...args, '--limit', '1', '--', query);
          assert.deepEqual(JSON.parse(output), expected, query);
        }
      }
      assert.deepEqual(await call('list_recipes', { limit: 2 }), index.slice(0, 2));
      assert.deepEqual(await call('list_recipes', {}), index);
      for (const query of ['Table', '表格', 'Button', 'missing-workflow']) {
        const matches = await call('list_recipes', { query });
        assert.notEqual(matches.length, 1);
        assert.deepEqual(await call('find_recipe', { query }), { matches });
        assert.deepEqual(JSON.parse(await script('find_recipe', query)), { matches });
        await assert.rejects(
          script('find_recipe', '--code', query),
          error =>
            !error.stdout &&
            error.stderr.includes(matches.length ? 'Multiple recipes' : 'No matching')
        );
      }
      await assert.rejects(script('find_recipe', '  '), /non-empty query/);
      assert.deepEqual(
        [...requested].filter(path => path.startsWith(prefix)),
        [prefix + 'index.json']
      );
      console.log('PASS', queries.length, 'queries · local Skill, HTTP Skill and MCP summaries');
      const requests = [
        ...queries,
        ...Object.entries(observed).map(([task, { query }]) => [query, tasks[task].recipe])
      ];
      for (const [query, id] of requests) {
        const expected = id
          ? { ...index.find(r => r.id === id), code: docs.get(prefix + id + '.tsx') }
          : { matches: [] };
        assert.deepEqual(await call('find_recipe', { query }), expected, query);
        for (const args of [[], ['--local']]) {
          const output = await script('find_recipe', ...args, '--', query);
          assert.deepEqual(JSON.parse(output), expected, query);
        }
      }
      console.log('PASS', requests.length, 'direct lookups · local Skill, HTTP Skill and MCP');
      for (const limit of ['0', '-1', '1.5', 'NaN']) {
        await assert.rejects(script('list_recipes', '--limit=' + limit), /positive integer/);
      }
      for (const item of index) {
        const recipeId = item.id;
        const uri = 'rsuite://recipe/' + recipeId;
        const recipe = await call('get_recipe', { recipeId });
        assert.deepEqual(await call('get_recipe', { id: recipeId }), recipe);
        assert.deepEqual(await service.findRecipe(recipeId), recipe);
        assert.equal(await script('find_recipe', '--local', '--code', recipeId), recipe.code);
        assert.deepEqual(recipe, { ...item, code: docs.get(prefix + recipeId + '.tsx') });
        assert.deepEqual(JSON.parse(await script('get_recipe', recipeId)), recipe);
        assert.equal(await script('get_recipe', recipeId, '--code'), recipe.code);
        assert.equal(await script('get_recipe', recipeId, '--local', '--code'), recipe.code);
        assert.ok(resources.some(resource => resource.uri === uri));
        const { contents } = await client.readResource({ uri });
        assert.deepEqual(JSON.parse(contents[0].text), recipe);
        examples.push(recipe);
      }
      for (const recipeId of ['unknown', '../types/button']) {
        await assert.rejects(script('get_recipe', recipeId), /Unknown recipe/);
        const response = await client.callTool({ name: 'get_recipe', arguments: { recipeId } });
        assert.ok(response.isError);
        assert.match(response.content[0].text, /Unknown recipe/);
      }
      for (const [name, args] of [
        ['list_recipes', { query: 1 }],
        ['list_recipes', { limit: 0 }],
        ['list_recipes', { limit: '1' }],
        ['list_recipes', { limit: 1.5 }],
        ['find_recipe', {}],
        ['find_recipe', { query: 2 }],
        ['find_recipe', { query: '  ' }],
        ['find_recipe', { query: 'Button', limit: 1 }],
        ['get_recipe', {}],
        ['get_recipe', { id: ' ' }],
        ['get_recipe', { id: 1 }],
        ['get_recipe', { id: 'remote-select', recipeId: 'member-editor' }],
        ['get_recipe', { id: '../types/button' }]
      ]) {
        assert.ok((await client.callTool({ name, arguments: args })).isError);
      }
      await assert.rejects(
        client.readResource({ uri: 'rsuite://recipe/unknown' }),
        /Unknown recipe/
      );
    });
  } finally {
    server.close();
  }
  return examples;
}

if (process.platform === 'darwin') external();
const { docs, index } = loadCatalog();
const dir = mkdtempSync(join(tmpdir(), 'rsuite-recipes-'));
try {
  const examples = await checkClients(dir, docs, index);
  console.log('PASS Skill scripts, MCP tools and resources for', examples.length, 'recipes');
  const browser = await chromium.launch();
  try {
    for (const { id, code } of examples) {
      const result = await grade(browser, workflows[id], code);
      assert.equal(result.stage, 'pass', id + ' ' + JSON.stringify(result));
      console.log('PASS', id, '· TypeScript, Vite and', result.checks.length, 'browser checks');
    }
  } finally {
    await browser.close();
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
