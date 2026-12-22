import { screen, within } from '@testing-library/dom';
import { button, check, deferred, delay, eventually, start } from '../browser';
import App from './App';
import type { InventoryPage, InventoryProps, Order } from './types';

const items = [
  { id: 31, name: 'Apron' },
  { id: 54, name: 'Bench' },
  { id: 7, name: 'Chair' },
  { id: 66, name: 'Desk' }
];
const demo: InventoryProps = {
  load: async (page, order) => {
    const data = order === 'asc' ? items : [...items].reverse();
    return { items: data.slice((page - 1) * 2, page * 2), total: data.length };
  }
};

start<InventoryProps>(App, demo, async (render, log) => {
  const pending: { page: number; order: Order; finish: (result: InventoryPage) => void }[] = [];
  render({
    load: (page, order) => {
      const { promise, finish } = deferred<InventoryPage>();
      pending.push({ page, order, finish });
      return promise;
    }
  });
  const request = async (index: number, page: number, order: Order) => {
    await eventually(() => pending.length > index, 'Missing page request');
    const entry = pending[index];
    check(entry.page === page && entry.order === order, 'Expected request ' + page + ' ' + order);
    return (...indices: number[]) => entry.finish({ items: indices.map(i => items[i]), total: 4 });
  };
  const rowsMatch = (...names: string[]) => {
    const rows = screen
      .queryAllByRole('row')
      .filter(row => within(row).queryAllByRole('columnheader').length === 0);
    return (
      rows.length === names.length &&
      names.every((name, index) => within(rows[index]).queryByText(name))
    );
  };

  (await request(0, 1, 'asc'))(0, 1);
  await eventually(() => rowsMatch('Apron', 'Bench'), 'Missing initial page');
  button('2').click();
  const late = await request(1, 2, 'asc');
  button('Reverse order').click();
  (await request(2, 1, 'desc'))(3, 2);
  await eventually(() => rowsMatch('Desk', 'Chair'), 'Wrong reversed page');
  log('PASS Sorting during a request returns to page one');

  late(2, 3);
  await delay(150);
  check(rowsMatch('Desk', 'Chair'), 'Older response replaced the latest rows');
  log('PASS Late response ignored');

  button('2').click();
  (await request(3, 2, 'desc'))();
  await screen.findByText('No inventory');
  check(rowsMatch(), 'Old rows survived empty response');
  button('1').click();
  (await request(4, 1, 'desc'))(3, 2);
  await eventually(
    () => rowsMatch('Desk', 'Chair') && !screen.queryByText('No inventory'),
    'Page one did not recover'
  );
  check(pending.length === 5, 'Unexpected extra request');
  log('PASS Empty page recovers with the selected order');
});
