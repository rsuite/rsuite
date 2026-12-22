import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { promisify } from 'node:util';
import { join } from 'node:path';
import {
  directory,
  input,
  pilot,
  transfer,
  compact,
  recipes,
  tasks,
  root,
  variants
} from './tasks.mjs';
import { auditTypes } from './audit-types.mjs';
import { latestExperiment, report, reserve, run } from './experiment.mjs';
import {
  groups,
  limit,
  markdown,
  schedule,
  summarize,
  transferSchedule,
  compactSchedule,
  recipeSchedule
} from './report.mjs';
import { freezeBenchmark, searchStats } from './search-retest.mjs';
import { base, external, fingerprint, mounted, readJSON, saveJSON } from './storage.mjs';
import { argsFor, parseEvents, prompt } from './codex.mjs';
import { snapshot, serveDocs, skillDir } from './snapshot.mjs';
import { matches, typecheck, validateSource } from './grade.mjs';

test('only the configured mounted external volume is accepted', () => {
  const uuid = '12345678-1234-4000-8000-123456789ABC';
  const info = [
    'Mounted: Yes',
    'Mount Point: /Volumes/Data',
    'Device Location: External',
    'Volume UUID: ' + uuid
  ].join('\n');
  assert.ok(mounted(info, uuid));
  assert.equal(mounted(info), false);
  assert.equal(mounted(''), false);
  for (const token of ['Yes', '/Volumes/Data', 'External', uuid])
    assert.equal(mounted(info.replace(token, 'wrong'), uuid), false);
});

test('three trials rotate group order within each task', () => {
  const slots = schedule();
  assert.equal(slots.length, 45);
  assert.equal(new Set(slots.map(s => s.id)).size, 45);
  for (const name of pilot) {
    const rounds = [1, 2, 3].map(n =>
      slots.filter(s => s.task === name && s.trial === n).map(s => s.group)
    );
    for (const round of rounds) assert.deepEqual([...round].sort(), groups);
    assert.equal(new Set(rounds.map(r => r[0])).size, 3);
  }
  assert.deepEqual(schedule(['members'], ['B'], 1), [slots[1]]);
  for (const n of [0, 1.5, 4, NaN]) assert.throws(() => schedule(pilot, groups, n));
  assert.throws(() => schedule(['unseen']));
  assert.throws(() => schedule(pilot, ['D']));
});

test('new workflows have nine fixed slots isolated from the pilot', async () => {
  const slots = transferSchedule();
  assert.equal(slots.length, 9);
  assert.equal(new Set(slots.map(s => s.id)).size, 9);
  assert.equal(slots.map(s => s.group).join(''), 'ABCBCACAB');
  assert.throws(() => schedule(transfer));
  await assert.rejects(run(slots.slice(1), 'transfer'), /fixed 9/);
  await assert.rejects(run(slots, 'pilot'), /Invalid/);
  await assert.rejects(run(slots, 'search-retest'), /fixed 9/);
  const rows = slots.map(slot => ({ ...slot, stage: 'pass' }));
  rows[0].stage = 'environment';
  rows[0].usage = { input_tokens: 24, cached_input_tokens: 18, output_tokens: 3 };
  assert.throws(() => summarize(rows));
  const stats = summarize(rows, 'transfer');
  assert.equal(stats.sampleGate, false);
  assert.equal(stats.missing, 0);
  assert.equal(stats.groups.A.valid, 2);
  assert.equal(stats.groups.A.tokensWithoutCache, 9);
  assert.match(markdown(stats), /A \| 27 \| 9 \| 9 \| 0 \/ 0/);
  assert.equal(stats.groups.B.pass, 3);
  assert.deepEqual(Object.keys(stats.tasks), transfer);
  assert.match(markdown(stats), /One attempt per task and group/);
  for (const name of transfer) {
    const baseline = prompt(name, 'A');
    assert.match(baseline, /No RSuite scripts/);
    assert.equal(prompt(name, 'B'), prompt(name, 'C'));
    for (const group of groups) {
      const request = prompt(name, group);
      assert.ok(request.includes(input(name, 'TASK.md')));
      assert.ok(request.includes(input(name, 'types.ts')));
      assert.doesNotMatch(request, /Rose17!|River29!|Apron|Harbour|Older response replaced/);
    }
  }
});

test('full and compact attempts are paired by workflow and channel', async () => {
  const slots = compactSchedule();
  assert.equal(slots.length, 8);
  assert.equal(new Set(slots.map(s => s.id)).size, 8);
  await assert.rejects(run(slots.slice(1), 'compact'), /fixed 8/);
  const rows = slots.map(s => ({ ...s, stage: 'pass' }));
  const summary = summarize(rows, 'compact');
  assert.equal(summary.missing, 0);
  assert.equal(summary.sampleGate, false);
  assert.deepEqual(Object.keys(summary.tasks), compact);
  assert.ok(Object.values(summary.groups).every(r => r.pass === 2));
  assert.throws(() => summarize(rows));
  for (const s of slots) {
    const text = prompt(s.task, s.group, s.format);
    assert.doesNotMatch(text, /QP-07|FS-41|Draft lost|Edited choices lost|retired/);
    assert.match(text, /exactly once using/);
    if (s.group === 'C') assert.ok(text.includes('compact set to ' + (s.format === 'compact')));
  }
  rows[0].format = 'compact';
  assert.throws(() => summarize(rows, 'compact'));
});

test('recipe pairs differ only by one preloaded example and never use tools', async () => {
  const slots = recipeSchedule();
  assert.equal(slots.length, 8);
  assert.equal(new Set(slots.map(s => s.id)).size, 8);
  assert.deepEqual(
    slots.filter((_, i) => i % 2 === 0).map(s => s.format),
    ['api', 'recipe', 'recipe', 'api']
  );
  await assert.rejects(run(slots.slice(0, 2), 'recipes'), /fixed 8/);
  await assert.rejects(run(slots, 'compact'), /fixed 8/);
  assert.throws(() => schedule(recipes));
  const catalog = JSON.parse(
    readFileSync(join(root, 'docs/public/react/recipes/index.json'), 'utf8')
  );
  for (const name of recipes) {
    const api = prompt(name, 'A', 'api');
    const example = prompt(name, 'A', 'recipe');
    assert.ok(example.startsWith(api + '\nRelated example.'));
    assert.ok(api.includes(input(name, 'TASK.md')) && api.includes(input(name, 'types.ts')));
    assert.doesNotMatch(
      example,
      /Marina Goods|FALL|MINT|W-31|Zion|offer-4|onCascadeChange=\{setExpanded\}.*Send/s
    );
    assert.doesNotMatch(api, /export default function|"example":|scripts\//);
    assert.throws(() => prompt(name, 'B', 'api'));
    assert.throws(() => prompt(name, 'A', 'compact'));
    for (const { id } of catalog) {
      const code = readFileSync(join(root, 'docs/public/react/recipes', id + '.tsx'), 'utf8');
      assert.equal(example.includes(code), id === tasks[name].recipe);
    }
  }
  const rows = slots.map(slot => ({ ...slot, stage: 'pass' }));
  rows[0].stage = 'environment';
  const summary = summarize(rows, 'recipes');
  assert.equal(summary.missing, 0);
  assert.equal(summary.groups.api.valid, 3);
  assert.equal(summary.groups.recipe.pass, 4);
  assert.equal(summary.sampleGate, false);
  rows[1].format = 'api';
  assert.throws(() => summarize(rows, 'recipes'));
  const events = JSON.stringify({
    type: 'item.completed',
    item: { type: 'command_execution', command: 'cat TASK.md' }
  });
  for (const format of ['api', 'recipe'])
    assert.match(parseEvents(events, 'A', format).violation, /Tool use/);
});

test('paired totals isolate interrupted, unmeasured and failed workflows', () => {
  const rows = recipeSchedule().map(s => ({
    ...s,
    stage: 'pass',
    usage: { input_tokens: 10, cached_input_tokens: 2, output_tokens: s.format === 'api' ? 5 : 3 }
  }));
  rows[0].stage = 'environment';
  delete rows[2].usage;
  rows[4].stage = 'types';
  const report = summarize(rows, 'recipes');
  assert.deepEqual(report.paired.valid, ['voucher', 'outages', 'audience']);
  assert.deepEqual(report.paired.measured, ['outages', 'audience']);
  assert.equal(report.groups.api.tokens, 60);
  assert.equal(report.paired.outcomes.recipe.pass, 2);
  assert.equal(report.paired.usage.api.inputTokens, 20);
  assert.equal(report.paired.usage.api.outputTokens, 10);
  assert.equal(report.paired.usage.recipe.tokensWithoutCache, 22);
  assert.match(markdown(report), /recipe \| 2\/3 \(66.7%\) \| 20 \| 6 \| 26 \| 22/);
  assert.equal(summarize(rows.slice(0, 1), 'recipes').paired.usage.api.tokens, null);
});

test('type audit detects missing values, nullable callbacks and readonly arrays', () => {
  const { docs } = snapshot();
  const corrupt = (id, name, prop, type) => {
    const key = '/api/types/' + id;
    const doc = JSON.parse(docs.get(key));
    doc[name].props[prop].type = type;
    docs.set(key, JSON.stringify(doc));
  };
  corrupt('number-input', 'NumberInput', 'value', 'number');
  corrupt('tree-picker', 'TreePicker', 'onChange', '(value: string, event) => void');
  corrupt(
    'check-tree-picker',
    'CheckTreePicker',
    'onCascadeChange',
    '(values: string[], event) => void'
  );
  corrupt('tag-input', 'TagInput', 'value', 'string[]');
  corrupt('date-picker', 'DatePicker', 'defaultValue', 'Date');
  corrupt('cascader', 'Cascader', 'value', 'null | number | string');
  const result = auditTypes(docs);
  assert.ok(result.checked >= 900);
  assert.equal(
    result.checked + Object.values(result.skipped).reduce((n, v) => n + v, 0),
    result.props
  );
  assert.deepEqual(
    result.issues.map(i => i.name + '.' + i.prop),
    [
      'CheckTreePicker.onCascadeChange',
      'DatePicker.defaultValue',
      'NumberInput.value',
      'TagInput.value',
      'TreePicker.onChange'
    ]
  );
});

test('reservations never overwrite or exceed the campaign budget', () => {
  const occupied = new Set();
  const write = (path, value, options) => {
    assert.equal(options.flag, 'wx');
    if (occupied.has(path)) throw Object.assign(new Error(), { code: 'EEXIST' });
    occupied.add(path);
  };
  for (let n = 1; n <= limit; n++) assert.equal(reserve('ledger', {}, write), n);
  assert.throws(() => reserve('ledger', {}, write), /exhausted/);
  assert.throws(
    () =>
      reserve('ledger', {}, () => {
        throw new Error('Offline');
      }),
    /Offline/
  );
});

test('report distinguishes invalid environments, reviews, costs and first failures', () => {
  const [a, b, c, d, e] = schedule(['members']);
  const data = [
    { ...a, stage: 'environment', error: 'offline' },
    {
      ...b,
      stage: 'types',
      diagnostics: [{ code: 2322 }],
      usage: { input_tokens: 50, cached_input_tokens: 20, output_tokens: 10 },
      durationMs: 12
    },
    { ...c, stage: 'workflow', apiMisuse: true, reason: 'Wrong callback', tools: { mcp: 2 } },
    { ...d, stage: 'pass', durationMs: 14, tools: { scripts: 2 } },
    { ...e, stage: 'build' }
  ];
  const result = summarize(data);
  assert.equal(result.groups.A.valid, 0);
  assert.equal(result.groups.A.environment, 1);
  assert.equal(result.groups.A.meanTokens, null);
  assert.equal(result.groups.B.pass, 1);
  assert.equal(result.groups.B.checked, 0);
  assert.equal(result.groups.B.scriptSamples, 1);
  assert.equal(result.groups.B.meanTokens, 60);
  assert.equal(result.groups.B.medianMs, 13);
  assert.equal(result.groups.C.compiled, 1);
  assert.equal(result.groups.C.mcpSamples, 1);
  assert.equal(result.groups.C.api, 1);
  assert.equal(result.groups.C.checked, 1);
  assert.equal(result.failures.length, 3);
  assert.match(markdown(result), /40 unfilled/);
  assert.throws(() => summarize([...data, data[0]]));
  assert.throws(() => summarize([{ ...data[0], stage: 'unknown' }]));
  assert.throws(() => summarize([{ ...data[0], trial: 2 }]));
});

test('expansion requires all slots and at least 13 valid samples in every group', () => {
  const records = schedule().map(s => ({ ...s, stage: 'workflow' }));
  assert.equal(summarize(records.slice(1)).sampleGate, false);
  const a = records.filter(r => r.group === 'A');
  a[0].stage = a[1].stage = 'environment';
  assert.equal(summarize(records).sampleGate, true);
  a[2].stage = 'environment';
  assert.equal(summarize(records).sampleGate, false);
});

test('baseline prompt excludes grading data and only C configures MCP', () => {
  const env = { model: 'fixed', effort: 'high' };
  const server = { entry: '/mcp/index.js', url: 'http://127.0.0.1:1234' };
  for (const group of groups) {
    const text = prompt('members', group);
    assert.ok(text.includes(input('members', 'TASK.md')));
    assert.ok(text.includes(input('members', 'types.ts')));
    assert.ok(!text.includes('ivy@example.org'));
    assert.equal(text.includes('get_component_props.mjs'), group !== 'A');
    const args = argsFor('/sample/input', group, env, server);
    for (const item of [
      '--ignore-user-config',
      '--ephemeral',
      '--no-subagents',
      'web_search="disabled"',
      'permissions.bench.network.enabled=false'
    ])
      assert.ok(args.includes(item));
    assert.equal(
      args.some(s => s.includes('mcp_servers.')),
      group === 'C'
    );
    assert.equal(
      args.filter(s => s.includes('.approval_mode="approve"')).length,
      group === 'C' ? 5 : 0
    );
    assert.equal(
      args.some(s => s.includes('default_tools_approval_mode')),
      false
    );
    assert.equal(
      args.some(s => s.includes('offline.mjs')),
      group !== 'A'
    );
  }
  assert.equal(prompt('members', 'B'), prompt('members', 'C'));
});

test('events count completed lookups and reject unexpected tool access', () => {
  const events = (...items) =>
    [
      ...items.map(item => ({ type: 'item.completed', item })),
      { type: 'turn.completed', usage: { input_tokens: 5, output_tokens: 7 } }
    ]
      .map(e => JSON.stringify(e))
      .join('\n');
  const tool = { type: 'mcp_tool_call', server: 'rsuite', tool: 'list_hooks' };
  const command = { type: 'command_execution', command: 'node rsuite/scripts/list_hooks.mjs' };
  const result = parseEvents(events(tool, command), 'C');
  assert.ok(result.completed);
  assert.equal(result.usage.output_tokens, 7);
  assert.equal(result.violation, null);
  assert.deepEqual(result.tools.lookups, ['list_hooks', 'list_hooks.mjs']);
  assert.ok(parseEvents(events(tool), 'B').violation);
  const denied = {
    ...tool,
    status: 'failed',
    error: { message: 'MCP tool call requires approval, but approval policy is never' }
  };
  const fallback = parseEvents(events(denied, command), 'C');
  assert.match(fallback.violation, /MCP unavailable/);
  assert.equal(fallback.tools.failedMcp, 1);
  assert.equal(
    parseEvents(events({ ...command, command: command.command + '\n' + command.command }), 'B')
      .tools.scripts,
    2
  );
  assert.ok(parseEvents(events(command), 'A').violation);
  const getHook = { ...command, command: 'node rsuite/scripts/get_hook.mjs useAsyncSearch' };
  assert.equal(parseEvents(events(getHook), 'B').violation, null);
  assert.ok(parseEvents(events(getHook), 'A').violation);
  assert.ok(
    parseEvents(
      events({ ...command, command: 'node rsuite/scripts/get_hook_props.mjs useAsyncSearch' }),
      'B'
    ).violation
  );
  assert.ok(parseEvents(events({ ...tool, server: 'other' }), 'C').violation);
  assert.ok(parseEvents(events({ type: 'web_search' }), 'C').violation);
  assert.ok(parseEvents(events({ ...command, command: 'npm test' }), 'B').violation);
  assert.equal(parseEvents('', 'A').completed, false);
});

test('report audits fallback and interrupted slots without editing the raw result', t => {
  if (process.platform === 'darwin') external();
  const dir = mkdtempSync(join(tmpdir(), 'rsuite-report-'));
  t.after(() => rmSync(dir, { force: true, recursive: true }));
  t.mock.method(console, 'log', () => {});
  const ledger = join(dir, 'calls');
  assert.equal(latestExperiment(ledger), undefined);
  mkdirSync(ledger);
  const latest = join(base, '0123456789abcdef');
  saveJSON(join(ledger, '9.json'), { dir: join(base, '123456789abcdef0') });
  saveJSON(join(ledger, '10.json'), { dir: latest });
  assert.equal(latestExperiment(ledger), latest);
  const retest = join(base, 'abcde01234567891');
  saveJSON(join(ledger, '11.json'), { dir: retest, study: 'search-retest' });
  assert.equal(latestExperiment(ledger), latest);
  assert.equal(latestExperiment(ledger, 'search-retest'), retest);
  const next = join(base, '123456789abcdeff');
  saveJSON(join(ledger, '12.json'), { dir: next, study: 'transfer' });
  assert.equal(latestExperiment(ledger), latest);
  assert.equal(latestExperiment(ledger, 'search-retest'), retest);
  assert.equal(latestExperiment(ledger, 'transfer'), next);
  saveJSON(join(ledger, '13.json'), { dir: '../invalid' });
  assert.throws(() => latestExperiment(ledger), /ledger/);
  const [a, b, c] = schedule();
  saveJSON(join(dir, 'environment.json'), {});
  for (const slot of [a, b, c]) {
    const folder = join(dir, slot.id);
    mkdirSync(folder);
    saveJSON(join(folder, 'reserved.json'), {
      number: 1 + schedule().findIndex(s => s.id === slot.id)
    });
    if (slot === a) continue;
    saveJSON(join(folder, 'result.json'), { ...slot, stage: 'pass' });
    const events = [{ type: 'turn.completed' }];
    if (slot === c)
      events.unshift({
        type: 'item.completed',
        item: {
          type: 'mcp_tool_call',
          server: 'rsuite',
          tool: 'list_hooks',
          status: 'failed',
          error: { message: 'MCP tool call requires approval, but approval policy is never' }
        }
      });
    writeFileSync(
      join(folder, 'events.jsonl'),
      events.map(event => JSON.stringify(event)).join('\n')
    );
  }
  const review = join(dir, b.id, 'review.json');
  saveJSON(review, { apiMisuse: false, reason: 'Verified callbacks' });
  const { groups } = report(dir);
  assert.equal(groups.A.environment, 1);
  assert.equal(groups.B.checked, 1);
  assert.equal(groups.C.valid, 0);
  const audit = readJSON(join(dir, 'report.json')).records[2];
  assert.equal(audit.originalStage, 'pass');
  assert.match(audit.error, /MCP unavailable/);
  assert.equal(readJSON(join(dir, c.id, 'result.json')).stage, 'pass');
  saveJSON(review, { apiMisuse: 'no', reason: '' });
  assert.throws(() => report(dir), /Bad review/);
});

test('an interrupted pilot archive can resume without replacing existing files', t => {
  if (process.platform === 'darwin') external();
  const dir = mkdtempSync(join(tmpdir(), 'rsuite-archive-'));
  t.after(() => rmSync(dir, { force: true, recursive: true }));
  const workspace = fingerprint([directory, join(root, 'src')]);
  const file = join(dir, 'baseline/benchmarks/ai-ui/search/TASK.md');
  freezeBenchmark(dir, workspace);
  rmSync(file);
  freezeBenchmark(dir, workspace);
  writeFileSync(file, 'changed task');
  assert.throws(() => freezeBenchmark(dir, workspace), /archive or SDK changed/);
});

test('search follow-up separates policy exclusions from first-answer diagnostics', () => {
  const excluded = {
    stage: 'environment',
    firstAnswer: 'pass',
    durationMs: 30,
    usage: { input_tokens: 20, cached_input_tokens: 15, output_tokens: 2 }
  };
  const invalid = searchStats([excluded]);
  assert.equal(invalid.valid, 0);
  assert.equal(invalid.pass, 0);
  assert.equal(invalid.firstPass, 1);
  assert.equal(invalid.tokensWithoutCache, 7);
  const stats = searchStats([
    excluded,
    { stage: 'environment', firstAnswer: null },
    { stage: 'workflow', firstAnswer: 'workflow', durationMs: 10 },
    { stage: 'pass', firstAnswer: 'pass', usage: { input_tokens: 8, output_tokens: 2 } }
  ]);
  assert.equal(stats.attempts, 4);
  assert.equal(stats.valid, 2);
  assert.equal(stats.pass, 1);
  assert.equal(stats.graded, 3);
  assert.equal(stats.firstPass, 2);
  assert.equal(stats.compiled, 3);
  assert.equal(stats.meanTokens, 16);
  assert.equal(stats.tokensWithoutCache, null);
  assert.equal(stats.medianMs, 20);
  assert.equal(searchStats([]).tokens, null);
});

test('the hook index includes the async callback context and result contract', () => {
  const { docs, missingHooks } = snapshot();
  assert.deepEqual(missingHooks, []);
  const { useAsyncSearch: hook } = JSON.parse(docs.get('/api/types/use-async-search'));
  assert.equal(hook.parameters.length, 1);
  const [options] = hook.parameters;
  assert.equal(options.isRequired, true);
  assert.equal(options.properties.query.isRequired, true);
  assert.equal(options.properties.enabled.isRequired, false);
  assert.match(options.properties.search.type, /context: AsyncSearchContext/);
  assert.match(hook.definitions.AsyncSearchContext, /signal: AbortSignal/);
  assert.equal(hook.returns.properties.items.type, 'T[]');
  assert.equal(hook.returns.properties.reload.type, '() => void');
  assert.match(hook.definitions.UseAsyncSearchReturn, /status: 'pending'; loading: true/);
});

test('Skill scripts resolve via the frozen HTTP snapshot', async t => {
  const { docs } = snapshot();
  const server = await serveDocs(docs);
  t.after(server.close);
  for (const [script, arg, pattern] of [
    ['list_hooks', '', /use-async-search/],
    ['get_hook', 'useAsyncSearch', /AsyncSearchContext/],
    ['list_components', '', /table/],
    ['search_components', 'table', /table/],
    ['get_component_props', 'Table', /"Table"/]
  ]) {
    const { stdout } = await promisify(execFile)(
      process.execPath,
      [join(skillDir, 'scripts', script + '.mjs'), arg],
      { env: { ...process.env, RSUITE_BASE_URL: server.url } }
    );
    assert.match(stdout, pattern);
  }
  assert.equal((await fetch(server.url + '/api/types/unknown')).status, 404);
  assert.equal((await fetch(server.url + '/api/types/index', { method: 'POST' })).status, 405);
});

test('negative controls must reach the intended workflow failure', () => {
  for (const task of [...pilot, ...transfer, ...compact, ...recipes]) {
    const [reference, ...mutations] = variants(task);
    const controls = mutations.filter(v => v.expected);
    assert.equal(controls.length, 2);
    assert.equal(mutations.length, task === 'orders' || task === 'stock' ? 3 : 2);
    for (const v of [reference, ...mutations]) validateSource(task, v.code);
    for (const control of controls) {
      assert.notEqual(control.code, reference.code);
      const error = 'FAIL ' + control.expected;
      assert.ok(matches({ stage: 'workflow', error }, control.expected));
      assert.equal(matches({ stage: 'types', error }, control.expected), false);
      assert.equal(
        matches({ stage: 'workflow', error: 'FAIL unrelated' }, control.expected),
        false
      );
    }
  }
});

test('only a single static candidate is accepted and TypeScript checks its actual contents', () => {
  const code = input('members', 'App.tsx');
  for (const prefix of [
    'import "../browser";',
    'import("other");',
    'require("other");',
    'export * from "./host";',
    '// @ts-nocheck',
    '/// <reference path="./host.tsx"/>',
    '/** @jsxImportSource some-lib */'
  ]) {
    assert.throws(() => validateSource('members', prefix + '\n' + code));
  }
  assert.throws(
    () => validateSource('members', code.replace('Modal,', '')),
    /Missing RSuite import/
  );
  const diagnostics = typecheck(
    'members',
    code.replace('const pageSize = 3;', 'const pageSize: string = 3;')
  );
  assert.ok(diagnostics.some(d => d.code === 2322));
  assert.equal(input('members', 'App.tsx'), code);
});
