import { screen } from '@testing-library/dom';
import { button, change, check, deferred, delay, eventually, start } from '../browser';
import App from './App';
import type { Supplier, SupplierProps } from './types';

const options = [
  { code: 'B7', title: 'Marble Bay', suspended: true },
  { code: '0', title: 'Market Row', suspended: false },
  { code: 'B9', title: 'Marina Goods', suspended: false }
];

start<SupplierProps>(App, { find: async () => options, confirm: () => {} }, async (render, log) => {
  const stale = deferred<Supplier[]>();
  const calls: { text: string; signal: AbortSignal }[] = [];
  const commits: string[] = [];
  render({
    find: async (text, signal) => {
      calls.push({ text, signal });
      if (calls.length === 1) return stale.promise;
      if (calls.length === 2) throw new Error('Offline');
      return options;
    },
    confirm: code => commits.push(code)
  });
  const input = await screen.findByLabelText('Vendor');
  const disabled = () => button('Confirm').matches(':disabled,[aria-disabled=true]');
  check(disabled(), 'Empty draft enabled');
  change(input, '  m ');
  await delay(260);
  check(!calls.length, 'Short query searched');
  change(input, ' ma ');
  await delay(90);
  check(!calls.length, 'Missing debounce');
  await eventually(() => calls.length === 1, 'Missing initial lookup');
  check(calls[0].text === 'ma', 'Untrimmed lookup');
  change(input, 'mar');
  const retry = await screen.findByRole('button', { name: 'Retry' }, { timeout: 2400 });
  check(calls[0].signal?.aborted && calls.length === 2, 'Obsolete request still active');
  retry.click();
  await eventually(() => calls.length === 3, 'Missing retry');
  check(
    calls.slice(1).every(c => c.text === 'mar'),
    'Wrong retry query'
  );
  stale.finish([{ code: 'X', title: 'Maple Farm', suspended: false }]);
  await delay(60);
  log('PASS Minimum length, debounce, cancellation and retry');
  const pick = async (name: string) => {
    const picker = screen.getByRole('combobox');
    if (picker.getAttribute('aria-expanded') !== 'true') picker.click();
    const target = await screen.findByRole('option', { name });
    check(!screen.queryByText('Maple Farm'), 'Stale supplier appeared');
    check(!screen.queryByText('Marble Bay'), 'Suspended supplier appeared');
    target.click();
    await eventually(() => !disabled(), 'Selection was not enabled');
  };
  await pick('Marina Goods');
  change(input, 'mark');
  await delay(40);
  check(disabled(), 'Draft survived a new query');
  check(!commits.length, 'Draft committed automatically');
  log('PASS Only eligible results and draft invalidation');
  await eventually(() => calls.length === 4, 'Missing final query');
  await pick('Market Row');
  check(!commits.length, 'Premature commit');
  button('Confirm').click();
  await eventually(() => commits.length === 1 && commits[0] === '0', 'Wrong supplier code');
  log('PASS Confirm commits only the selected string code');
});
