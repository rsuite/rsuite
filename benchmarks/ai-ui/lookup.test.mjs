import test from 'node:test';
import assert from 'node:assert/strict';
import { argsFor, parseEvents, prompt } from './codex.mjs';
import { lookupSchedule, markdown, summarize } from './report.mjs';
import { observed } from './recipe-queries.mjs';
import { tasks, recipes } from './tasks.mjs';
import { recipeTools } from './snapshot.mjs';
import { run } from './experiment.mjs';
import { findRecipe, getRecipe, listRecipes } from '../../skills/rsuite/scripts/recipes.mjs';

test('recipe lookup arms use identical tools, query, contract and API reference', async () => {
  const slots = lookupSchedule();
  assert.equal(slots.length, 8);
  assert.deepEqual(
    slots.filter((_, i) => i % 2 === 0).map(s => s.format),
    ['split', 'direct', 'direct', 'split']
  );
  await assert.rejects(run(slots.slice(1), 'lookup'), /fixed 8/);
  await assert.rejects(run(slots, 'discovery'), /fixed 8/);
  for (const task of recipes) {
    const a = prompt(task, 'C', 'split');
    const b = prompt(task, 'C', 'direct');
    const { query, limit } = observed[task];
    assert.ok(a.includes(JSON.stringify(query)) && b.includes('RSuite v6 API reference'));
    assert.equal(
      a.replace(
        'Call list_recipes once with limit ' +
          limit +
          ', then call get_recipe once with the first result ID.',
        'Call find_recipe once to get the matching source directly.'
      ),
      b
    );
    assert.doesNotMatch(b, /export default function|list_recipes|get_recipe|"example":|scripts\//);
    assert.ok(!b.includes(tasks[task].recipe));
    assert.throws(() => prompt(task, 'B', 'direct'));
  }
  const flags = mode =>
    argsFor(
      '/sample/input',
      'C',
      { model: 'test', effort: 'high' },
      { entry: 'mcp', url: 'http://example.invalid' },
      mode
    );
  assert.deepEqual(flags('direct'), flags('split'));
  assert.ok(
    flags('direct').includes('mcp_servers.rsuite.enabled_tools=' + JSON.stringify(recipeTools))
  );
});

test('only complete calls with the assigned route, order, query, limit and source count', async () => {
  const event = (tool, args, value) => ({
    type: 'item.completed',
    item: {
      type: 'mcp_tool_call',
      server: 'rsuite',
      tool,
      status: 'completed',
      arguments: args,
      result: { content: [{ type: 'text', text: JSON.stringify(value) }] }
    }
  });
  const parse = (format, ...items) =>
    parseEvents(
      [...items, { type: 'turn.completed' }].map(row => JSON.stringify(row)).join('\n'),
      'C',
      format,
      'supplier'
    );
  const { query, limit } = observed.supplier;
  const matches = await listRecipes(query, true, limit);
  const id = matches[0].id;
  const recipe = await getRecipe(id, true);
  const list = event('list_recipes', { query, limit }, matches);
  const read = event('get_recipe', { recipeId: id }, recipe);
  const find = event('find_recipe', { query }, await findRecipe(query, true));
  const split = parse('split', list, read);
  const direct = parse('direct', find);
  assert.equal(split.violation, null);
  assert.equal(direct.violation, null);
  assert.equal(split.tools.recipes[1].source, direct.tools.recipes[0].source);
  for (const items of [
    [],
    [list],
    [read, list],
    [find],
    [list, read, read],
    [event('list_recipes', { query, limit: 1 }, matches), read],
    [event('list_recipes', { query, limit }, []), read]
  ]) {
    assert.ok(parse('split', ...items).violation);
  }
  for (const items of [
    [],
    [find, find],
    [list, read],
    [event('find_recipe', { query: 'wrong' }, recipe)],
    [event('find_recipe', { query }, { ...recipe, id: 'wrong-id' })],
    [event('find_recipe', { query }, { matches: [] })]
  ]) {
    assert.ok(parse('direct', ...items).violation);
  }
  const rows = lookupSchedule().map(s => ({
    ...s,
    stage: 'pass',
    tools: s.format === 'direct' ? direct.tools : split.tools,
    usage: { input_tokens: 60, output_tokens: 10, cached_input_tokens: 20 }
  }));
  rows[2].stage = 'environment';
  const report = summarize(rows, 'lookup');
  assert.equal(report.groups.split.mcp, 8);
  assert.equal(report.groups.direct.mcp, 4);
  assert.deepEqual(report.paired.valid, ['supplier', 'outages', 'audience']);
  assert.equal(report.paired.usage.direct.tokensWithoutCache, 150);
  assert.match(markdown(report), /direct \| 3\/3/);
});

test('a direct request never treats a truncated list as a unique result', async () => {
  for (const query of ['Table', 'Button', '表格', 'no such task']) {
    const all = await listRecipes(query, true);
    assert.notEqual(all.length, 1);
    assert.deepEqual(await findRecipe(query, true), { matches: all });
  }
  await assert.rejects(findRecipe('   ', true), /non-empty/);
});
