import { screen } from '@testing-library/dom';
import { button, change, check, delay, eventually, start } from '../browser';
import App from './App';
import type { ConfirmationProps } from './types';

start<ConfirmationProps>(App, { save: () => {} }, async (render, log) => {
  const saved: string[] = [];
  render({ save: value => saved.push(value) });
  const password = await screen.findByLabelText<HTMLInputElement>('Password');
  const repeat = screen.getByLabelText<HTMLInputElement>('Confirm password');
  const mismatch = () =>
    screen
      .queryAllByText('Passwords do not match')
      .some(node => node.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true }));
  const reject = async () => {
    button('Save').click();
    await delay(60);
    check(!saved.length, 'Invalid values were saved');
  };

  check(password.type === 'password' && repeat.type === 'password', 'Fields must be masked');
  await reject();
  change(password, 'Rose17!');
  await reject();
  change(repeat, 'rose17!');
  await eventually(mismatch, 'Missing mismatch feedback');
  await reject();
  log('PASS Empty, incomplete and case-mismatched values rejected');

  change(repeat, 'Rose17!');
  await eventually(() => !mismatch(), 'Stale mismatch error');
  change(password, 'River29!');
  await eventually(mismatch, 'Password change did not revalidate confirmation');
  await reject();
  log('PASS Editing the first field invalidates a matching pair');

  change(repeat, 'River29!');
  await eventually(() => !mismatch(), 'Correction did not clear the error');
  button('Save').click();
  await eventually(() => saved.length > 0, 'Valid submission blocked');
  await delay(60);
  check(saved.length === 1 && saved[0] === 'River29!', 'Wrong password or duplicate submission');
  log('PASS Corrected pair submits the current value exactly once');
});
