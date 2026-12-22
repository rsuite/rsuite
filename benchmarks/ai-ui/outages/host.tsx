import { screen, within } from '@testing-library/dom';
import { button, check, delay, eventually, start } from '../browser';
import App from './App';
import type { CoverageProps } from './types';

const date = (day: number, hour = 0) => new Date(2026, 2, day, hour, 59);
const props: CoverageProps = {
  month: date(1),
  outages: [
    { ref: 'W-16', site: 'North', start: date(3), end: date(6, 23) },
    { ref: 'W-28', site: 'East', start: date(4), end: date(7) },
    { ref: 'W-31', site: 'South', start: date(5), end: date(14) },
    { ref: 'W-42', site: 'East', start: date(9, 23), end: date(10) },
    { ref: 'W-55', site: 'South', start: date(1), end: null },
    { ref: 'W-67', site: 'East', start: date(10), end: null },
    { ref: 'W-78', site: 'West', start: date(8), end: date(8, 21) }
  ]
};
start<CoverageProps>(App, props, async (render, log) => {
  render(props);
  const rows = (expected: string) =>
    eventually(
      () =>
        screen
          .queryAllByRole('row')
          .map(row => within(row).queryByText(/^W-\d+$/)?.textContent)
          .filter(Boolean)
          .join() === expected,
      'Missing outages ' + expected
    );
  await rows('W-16,W-28,W-31,W-42,W-55,W-67,W-78');
  const dateInput = screen.getByRole<HTMLInputElement>('textbox');
  dateInput.click();
  (await screen.findByRole('gridcell', { name: '07 Mar 2026' })).click();
  await delay(0);
  const calendars = screen.queryAllByRole('button', { name: 'Select month' });
  if (calendars.length === 1 && calendars[0].textContent === 'Apr 2026')
    button('Previous month').click();
  (await screen.findByRole('gridcell', { name: '09 Mar 2026' })).click();
  await eventually(
    () => !button('OK').matches(':disabled,[aria-disabled=true]'),
    'Calendar not ready'
  );
  button('OK').click();
  await rows('W-28,W-31,W-42,W-55,W-78');
  log('PASS Both boundaries, spanning, ongoing and contained outages');
  const picker = () => screen.getByRole('combobox');
  picker().click();
  const list = within(await screen.findByRole('listbox'));
  check(!!list.queryByText('North'), 'Filtered site disappeared');
  list.getByText('East').click();
  await rows('W-28,W-42');
  list.getByText('South').click();
  await rows('W-28,W-31,W-42,W-55');
  log('PASS Site filter and unchanged option list');
  picker().click();
  await eventually(() => !screen.queryByRole('listbox'), 'Site menu stayed open');
  button('Clear dates').click();
  await rows('W-28,W-31,W-42,W-55,W-67');
  check(!dateInput.value, 'Date input not cleared');
  log('PASS Clearing dates preserves both sites');
});
