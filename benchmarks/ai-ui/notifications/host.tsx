import { screen, within } from '@testing-library/dom';
import { button, check, eventually, start } from '../browser';
import App from './App';
import type { NotificationProps } from './types';

const demo: NotificationProps = {
  channels: [
    { label: 'Inbox', value: 'inbox' },
    { label: 'Mobile', value: 'push' },
    { label: 'Mail', value: 'mail' }
  ],
  initial: ['retired', 'mail', 'mail'],
  save: () => {}
};
start<NotificationProps>(App, demo, async (render, log) => {
  const saved: string[][] = [];
  render({ ...demo, save: ids => saved.push([...ids].sort()) });
  const toggle = () => screen.getByRole<HTMLInputElement>('switch', { name: 'Notifications' });
  const picker = () => screen.getByRole('combobox');
  const disabled = () => picker().matches(':disabled,[aria-disabled=true]');
  const menu = () => within(screen.getByRole('listbox'));
  const selected = (name: string) =>
    menu().getByRole('option', { name }).getAttribute('aria-selected') === 'true';
  const open = async () => {
    picker().click();
    await screen.findByRole('listbox');
  };
  const close = async () => {
    picker().click();
    await eventually(() => !screen.queryByRole('listbox'), 'Picker did not close');
  };
  await eventually(() => toggle().checked && !disabled(), 'Expected notifications on');
  await open();
  check(selected('Mail') && !selected('Mobile'), 'Wrong initial channels');
  menu().getByText('Mobile').click();
  await eventually(() => selected('Mail') && selected('Mobile'), 'Channel not selected');
  await close();
  check(!saved.length, 'Selection submitted automatically');
  button('Save').click();
  await eventually(
    () => saved.length === 1 && saved[0].join() === 'mail,push',
    'Invalid active payload'
  );
  log('PASS Only available unique IDs are saved');
  toggle().click();
  await eventually(() => !toggle().checked && disabled(), 'Picker still enabled');
  button('Save').click();
  await eventually(() => saved.length === 2 && !saved[1].length, 'Disabled channels submitted');
  log('PASS Off disables the picker and saves no channels');
  toggle().click();
  await eventually(() => toggle().checked && !disabled(), 'Picker stayed disabled');
  await open();
  check(selected('Mobile') && selected('Mail'), 'Edited choices lost');
  menu().getByText('Mail').click();
  await eventually(() => !selected('Mail'), 'Channel could not be removed');
  await close();
  button('Save').click();
  await eventually(
    () => saved.length === 3 && saved[2].join() === 'push',
    'Wrong restored payload'
  );
  log('PASS Preferences survive disable and can be edited again');
});
