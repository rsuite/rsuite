import { screen, within } from '@testing-library/dom';
import { button, check, eventually, start } from '../browser';
import App from './App';
import type { PermissionProps } from './types';
const props: PermissionProps = {
  departments: [
    {
      value: 'dept',
      label: 'Engineering',
      children: [
        { value: 'web', label: 'Web' },
        { value: 'app', label: 'Mobile' },
        { value: 'ops', label: 'Operations' }
      ]
    },
    { value: 'people', label: 'People' }
  ],
  initial: ['people'],
  disabled: ['ops'],
  save: () => {}
};
start<PermissionProps>(App, props, async (render, log) => {
  const saves: string[][] = [];
  render({ ...props, save: ids => saves.push([...ids].sort()) });
  const region = within(await screen.findByRole('region', { name: 'Granted' }));
  const grants = (...names: string[]) =>
    eventually(
      () =>
        region.queryAllByRole('treeitem').length === names.length &&
        names.every(name => region.queryByText(name)),
      'Expected granted leaves ' + names.join()
    );
  const picker = () => screen.getByRole('combobox');
  const checkbox = (name: string) => screen.getByRole<HTMLInputElement>('checkbox', { name });
  await grants('People');
  picker().click();
  await screen.findByRole('checkbox', { name: 'Engineering' });
  check(checkbox('People').checked, 'Initial selection missing');
  check(checkbox('Operations').disabled, 'Operations must be disabled');
  log('PASS Initial value and disabled leaf');
  checkbox('Engineering').click();
  await grants('People', 'Web', 'Mobile');
  check(!checkbox('Operations').checked, 'Disabled leaf granted');
  log('PASS Cascade omits disabled leaves');
  checkbox('Mobile').click();
  await grants('People', 'Web');
  picker().click();
  await eventually(() => !screen.queryByRole('checkbox', { name: 'Web' }), 'Popup did not close');
  picker().click();
  await screen.findByRole('checkbox', { name: 'Web' });
  check(checkbox('Web').checked && !checkbox('Mobile').checked, 'Selection lost');
  button('Save').click();
  await eventually(
    () => saves.length === 1 && saves[0].join() === 'people,web',
    'Incorrect saved leaf IDs'
  );
  log('PASS Partial selection, reopen and save');
});
