import test from 'node:test';
import assert from 'node:assert/strict';
import { recipes, tasks } from './tasks.mjs';
import { argsFor, parseEvents, prompt } from './codex.mjs';
import { lookupTools, discoveryTools, snapshot, withRecipes } from './snapshot.mjs';
import { discoverySchedule, markdown, summarize } from './report.mjs';
import { run } from './experiment.mjs';
import { listRecipes, getRecipe, findRecipe } from '../../skills/rsuite/scripts/recipes.mjs';
import { observed } from './recipe-queries.mjs';

test('the first results of the four observed MCP queries still resolve to source', async () => {
  for (const [task, { query, limit }] of Object.entries(observed)) {
    const [first] = await listRecipes(query, true, limit);
    assert.equal(first?.id, tasks[task].recipe, query);
    const { code, ...summary } = await getRecipe(first.id, true);
    assert.deepEqual(summary, first);
    assert.match(code, /export default function/);
    assert.deepEqual(await findRecipe(query, true), { ...first, code });
  }
});

test('MCP comparisons keep task prompts identical and separate the recipe tools', async () => {
  const slots = discoverySchedule();
  assert.deepEqual(
    slots.filter((_, i) => i % 2 === 0).map(s => s.format),
    ['reference', 'discovery', 'discovery', 'reference']
  );
  await assert.rejects(run(slots.slice(0, 1), 'discovery'), /fixed 8/);
  await assert.rejects(run(slots, 'recipes'), /fixed 8/);
  const { docs } = snapshot();
  const library = withRecipes(docs);
  assert.equal(docs.has('/react/recipes/index.json'), false);
  for (const task of recipes) {
    const source = '/react/recipes/' + tasks[task].recipe + '.tsx';
    assert.ok(!docs.has(source) && library.has(source));
    const request = prompt(task, 'C', 'discovery');
    assert.equal(request, prompt(task, 'C', 'reference'));
    assert.ok(!request.includes(tasks[task].recipe));
    assert.doesNotMatch(
      request,
      /list_recipes|get_recipe|scripts\/|API reference|Marina Goods|MINT|offer-4|W-31|Zion/
    );
    assert.throws(() => prompt(task, 'A', 'discovery'));
  }
  for (const format of ['reference', 'discovery']) {
    const flags = argsFor(
      '/sample/input',
      'C',
      { model: 'test', effort: 'high' },
      { entry: 'mcp', url: 'http://example.invalid' },
      format
    );
    const names = format === 'reference' ? lookupTools : discoveryTools;
    assert.ok(flags.includes('mcp_servers.rsuite.enabled_tools=' + JSON.stringify(names)));
    assert.equal(flags.filter(f => f.includes('.approval_mode="approve"')).length, names.length);
    assert.ok(!flags.some(f => f.includes('offline.mjs')));
    assert.ok(flags.includes('shell_tool'));
  }
});

test('the discovery report distinguishes reads, selection after search, and workflow success', () => {
  const events = (...items) =>
    items.map(item => JSON.stringify({ type: 'item.completed', item })).join('\n');
  const mcp = (tool, args, result) => ({
    type: 'mcp_tool_call',
    server: 'rsuite',
    tool,
    arguments: args,
    status: 'completed',
    result: { content: [{ text: JSON.stringify(result) }] }
  });
  const id = 'remote-select';
  const search = mcp('list_recipes', { query: 'remote' }, [{ id: 'member-editor' }, { id }]);
  const read = mcp('get_recipe', { recipeId: id }, { id, code: 'source' });
  const log = events(search, read);
  const { tools, violation } = parseEvents(log, 'C', 'discovery');
  assert.equal(violation, null);
  assert.equal(tools.recipes[0].query, 'remote');
  assert.match(tools.recipes[1].source, /^[0-9a-f]{64}$/);
  assert.ok(parseEvents(log, 'C', 'reference').violation);
  assert.ok(
    parseEvents(events({ ...read, arguments: { recipeId: 'different' } }), 'C', 'discovery')
      .violation
  );
  assert.ok(
    parseEvents(events({ type: 'command_execution', command: 'cat TASK.md' }), 'C', 'discovery')
      .violation
  );
  const rows = discoverySchedule().map(s => ({ ...s, stage: 'pass' }));
  rows[1].tools = tools;
  rows[1].stage = 'types';
  rows[5].stage = 'environment';
  const summary = summarize(rows, 'discovery');
  assert.deepEqual(summary.paired.valid, ['supplier', 'voucher', 'audience']);
  assert.equal(summary.discovery[0].selected, true);
  assert.equal(summary.discovery[0].pass, false);
  assert.equal(summary.discovery[1].selected, false);
  assert.match(markdown(summary), /supplier \| 1 \| member-editor \| remote-select \| yes \| fail/);
  rows[1].tools = parseEvents(events(read, search), 'C', 'discovery').tools;
  assert.equal(summarize(rows, 'discovery').discovery[0].selected, false);
});
