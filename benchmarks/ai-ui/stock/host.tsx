import { screen, within } from '@testing-library/dom';
import { button, change, check, deferred, delay, eventually, start } from '../browser';
import App from './App';
import type { StockProps } from './types';

const products = Object.freeze([
  Object.freeze({ sku: 'FS-41', quantity: 18 }),
  Object.freeze({ sku: 'QP-07', quantity: 6 })
]);

start<StockProps>(App, { products, update: async () => {} }, async (render, log) => {
  const attempts: [string, number][] = [];
  const reply = deferred<void>();
  render({
    products,
    update: async (sku, count) => {
      attempts.push([sku, count]);
      if (attempts.length === 1) throw new Error('Conflict');
      await reply.promise;
    }
  });
  function row(sku: string) {
    const target = screen.getAllByRole('row').find(node => within(node).queryByText(sku));
    if (!target) throw new Error('Missing SKU ' + sku);
    return within(target);
  }
  await screen.findByText('QP-07');
  row('QP-07').getByRole('button', { name: 'Edit' }).click();
  const quantity = () => screen.getByLabelText<HTMLInputElement>('Quantity');
  await eventually(() => quantity().value === '6', 'Incorrect initial stock');
  // A Table cell can still expose the previous render's Save handler during
  // the change event. Give React a paint between separate user actions.
  async function enterDraft(value: string) {
    change(quantity(), value);
    await new Promise<void>(resolve => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
    if (value === '-2') check(quantity().value === value, 'Cannot enter negative draft');
  }
  for (const draft of ['-2', '3.5', '']) {
    await enterDraft(draft);
    button('Save').click();
    await delay(50);
    check(attempts.length === 0, 'Invalid stock submitted');
  }
  log('PASS Invalid drafts blocked');
  await enterDraft('0');
  button('Save').click();
  await screen.findByRole('alert');
  check(
    attempts.length === 1 && attempts[0][0] === 'QP-07' && attempts[0][1] === 0,
    'Wrong stock request'
  );
  check(quantity().value === '0', 'Draft lost on failure');
  log('PASS Rejected update preserves zero and the correct SKU');
  button('Save').click();
  await eventually(
    () => attempts.length === 2 && button('Save').matches(':disabled,[aria-disabled=true]'),
    'Pending retry not guarded'
  );
  button('Save').click();
  reply.finish();
  await eventually(
    () =>
      !screen.queryByLabelText('Quantity') &&
      row('QP-07').queryByText('0') &&
      row('FS-41').queryByText('18'),
    'Wrong committed row'
  );
  check(
    attempts.length === 2 && attempts[1][0] === 'QP-07' && attempts[1][1] === 0,
    'Duplicate or incorrect retry'
  );
  log('PASS Exactly one successful commit');
});
