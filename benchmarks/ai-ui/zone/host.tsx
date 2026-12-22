import { screen } from '@testing-library/dom';
import { button, check, delay, eventually, start } from '../browser';
import App from './App';
import type { ZoneProps } from './types';

const props: ZoneProps = {
  zones: [
    { code: 91, title: 'West', areas: [{ code: 47, title: 'Harbour' }] },
    {
      code: 82,
      title: 'East',
      areas: [
        {
          code: 33,
          title: 'Central',
          areas: [
            { code: 55, title: 'Market' },
            { code: 0, title: 'Station' }
          ]
        }
      ]
    }
  ],
  choose: () => {}
};

start<ZoneProps>(App, props, async (render, log) => {
  const events: (number | null)[] = [];
  render({ ...props, choose: code => events.push(code) });
  const toggle = () => screen.getByRole('combobox');
  const item = (name: string) => screen.findByRole('treeitem', { name });
  const displays = (name: string) => toggle().textContent?.includes(name);
  await screen.findByRole('combobox');
  check(displays('Choose zone') && !events.length, 'Expected an empty picker');
  toggle().click();
  (await item('East')).click();
  const central = await item('Central');
  check(!events.length && displays('Choose zone'), 'Parent committed a selection');
  central.click();
  const station = await item('Station');
  check(!events.length && displays('Choose zone'), 'Incomplete path committed');
  log('PASS Custom keys and parent navigation without a selection');

  station.click();
  await eventually(() => displays('Station') && events.length > 0, 'Leaf did not appear');
  await eventually(() => !screen.queryByRole('treeitem'), 'Picker did not close');
  check(events.length === 1 && events[0] === 0, 'Expected numeric leaf zero');
  log('PASS Deep leaf keeps code zero');

  button('Reset').click();
  await eventually(
    () => displays('Choose zone') && events.length === 2 && events[1] === null,
    'Reset did not clear the stored ID'
  );
  toggle().click();
  (await item('West')).click();
  (await item('Harbour')).click();
  await eventually(() => displays('Harbour') && events.length > 2, 'Reselection blocked');
  await delay(50);
  check(events.length === 3 && events[2] === 47, 'Wrong second leaf');
  log('PASS Reset clears the ID and a shorter path works');
});
