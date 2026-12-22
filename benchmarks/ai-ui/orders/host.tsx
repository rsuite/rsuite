import { screen, within } from '@testing-library/dom';
import { button, check, delay, eventually, start } from '../browser';
import App from './App';
import type { OrdersProps } from './types';

const props: OrdersProps = {
  month: new Date(2026, 0, 1),
  orders: [
    { id: 'O-18', placed: new Date(2026, 0, 11, 23, 59), status: 'Open' },
    { id: 'O-23', placed: new Date(2026, 0, 12, 0, 0), status: 'Open' },
    { id: 'O-45', placed: new Date(2026, 0, 13, 12), status: 'Refunded' },
    { id: 'O-67', placed: new Date(2026, 0, 14, 23, 59, 59), status: 'Paid' },
    { id: 'O-92', placed: new Date(2026, 0, 15, 0, 0), status: 'Paid' }
  ]
};
start<OrdersProps>(App, props, async (render, log) => {
  render(props);
  const rows = (ids: string) =>
    eventually(
      () =>
        screen
          .queryAllByRole('row')
          .map(row => within(row).queryByText(/^O-\d+$/)?.textContent)
          .filter(Boolean)
          .join() === ids,
      'Expected orders ' + ids
    );
  const all = 'O-18,O-23,O-45,O-67,O-92';
  await rows(all);
  screen.getByRole('textbox').click();
  (await screen.findByRole('gridcell', { name: '12 Jan 2026' })).click();
  // A single-calendar picker can switch to the February end panel after
  // the first click. Wait for React to commit before locating January 14.
  await delay(0);
  const calendars = screen.queryAllByRole('button', { name: 'Select month' });
  if (calendars.length === 1 && calendars[0].textContent === 'Feb 2026') {
    button('Previous month').click();
  }
  (await screen.findByRole('gridcell', { name: '14 Jan 2026' })).click();
  await eventually(
    () => !button('OK').matches(':disabled,[aria-disabled="true"]'),
    'Date confirmation disabled'
  );
  button('OK').click();
  await rows('O-23,O-45,O-67');
  log('PASS Inclusive local day boundaries');
  const picker = () => screen.getByRole('combobox');
  picker().click();
  const list = within(await screen.findByRole('listbox'));
  list.getByText('Paid').click();
  await rows('O-67');
  list.getByText('Open').click();
  await rows('O-23,O-67');
  log('PASS Combined range and multiple statuses');
  button('Reset').click();
  await rows(all);
  check(
    !screen.getByRole<HTMLInputElement>('textbox').value &&
      picker().getAttribute('data-has-value') !== 'true',
    'Filter still selected'
  );
  log('PASS Reset both filters');
});
