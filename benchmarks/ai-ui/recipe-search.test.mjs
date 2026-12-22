import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { searchRecipes } from '../../skills/rsuite/scripts/recipe-search.mjs';
import { examples } from './recipe-queries.mjs';

const catalog = JSON.parse(
  readFileSync(new URL('../../docs/public/react/recipes/index.json', import.meta.url), 'utf8')
);
const ids = (query, limit) => searchRecipes(catalog, query, limit).map(item => item.id);

test('rank a business request by matching distinct concepts', () => {
  for (const [query, expected] of examples) {
    assert.deepEqual(ids(query, 1), expected ? [expected] : [], query);
  }
  const mixed = '搜索并编辑成员表格，按日期区间和订单状态筛选';
  assert.deepEqual(ids(mixed), ['order-filters', 'member-editor']);
  assert.deepEqual(ids(mixed + ' 编辑 编辑 修改 更改', 1), ['order-filters']);
  assert.deepEqual(ids('How can I create an account?'), ['registration-form']);
  assert.deepEqual(ids('使用CheckTreePicker展示部门树'), ['tree-permissions']);
  assert.deepEqual(ids('I need a searchable dropdown.'), ['remote-select']);
});

test('preserve exact lookups, catalog order and summaries on cached and older indexes', () => {
  const before = JSON.stringify(catalog);
  const all = catalog.map(item => item.id);
  assert.deepEqual(ids('  '), all);
  assert.deepEqual(ids('', 2), all.slice(0, 2));
  assert.deepEqual(ids('Button'), all);
  assert.deepEqual(ids('ＴＡＢＬＥ，Modal'), ['member-editor']);
  assert.deepEqual(ids('table SelectPicker'), []);
  assert.deepEqual(ids('表格'), ['member-editor', 'order-filters']);
  for (const id of all) assert.deepEqual(ids(id.toUpperCase()), [id]);
  const old = searchRecipes(catalog);
  assert.ok(old.every(item => !('signals' in item) && !('code' in item)));
  assert.deepEqual(
    searchRecipes(old, '远程搜索').map(item => item.id),
    ['remote-select']
  );
  assert.equal(JSON.stringify(catalog), before);
});

test('abstain on weak evidence, unrelated requests and invalid limits', () => {
  for (const query of [
    '...?!',
    'and',
    'update the theme in one day',
    '为文件上传增加取消和重试',
    '上传文件，失败重试，取消请求',
    '多选下拉，支持关键字过滤',
    'tablecloth',
    'notebook'
  ])
    assert.deepEqual(ids(query), [], query);
  for (const limit of [0, -1, 2.5, '1', null, Infinity, NaN]) {
    assert.throws(() => ids('', limit), /positive integer/);
  }
  assert.throws(() => ids(123), /query string/);
  assert.throws(() => searchRecipes({}), /index/);
});
