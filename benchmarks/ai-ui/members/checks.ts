import { fireEvent, screen, waitFor, within } from '@testing-library/dom';
import type { MembersProps } from './types';

function check(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

export async function checkMembers(
  render: (save: MembersProps['onSave']) => void,
  log: (message: string) => void
) {
  const calls: [number, string][] = [];
  let rejectNext = false;
  render(async (id, email) => {
    calls.push([id, email]);
    if (rejectNext) {
      rejectNext = false;
      throw new Error('Simulated save failure');
    }
  });

  const search = () => screen.getByLabelText<HTMLInputElement>('Search members');
  const filter = (value: string) => fireEvent.change(search(), { target: { value } });
  const button = (name: string) => screen.getByRole('button', { name });
  const dialog = () => within(screen.getByRole('dialog'));
  const email = () => dialog().getByLabelText<HTMLInputElement>('Email');
  const changeEmail = (value: string) => fireEvent.change(email(), { target: { value } });
  const rows = () =>
    screen
      .queryAllByRole('row')
      .filter(row => within(row).queryAllByRole('columnheader').length === 0);
  const expectRows = (...names: string[]) =>
    waitFor(() => {
      const displayed = rows();
      check(
        displayed.length === names.length &&
          names.every((name, index) => {
            const row = within(displayed[index]);
            return row.queryByText(name) && row.queryByRole('button', { name: 'Edit' });
          }),
        'Expected rows: ' + names.join(', ')
      );
    });
  const open = async () => {
    button('Edit').click();
    await screen.findByRole('dialog');
    check(email().value === 'ivy@example.org', 'Wrong member or stale draft');
  };
  const closed = () => waitFor(() => check(!screen.queryByRole('dialog'), 'Dialog still open'));

  await screen.findByLabelText('Search members');
  await expectRows('Ava Chen', 'Leo Evans', 'Sam Chen');
  await within(rows()[0]).findByText('ava@example.org');
  button('2').click();
  await expectRows('Rae Park', 'Noah Chen', 'Mia Khan');
  log('PASS Initial rows and pagination');

  filter('missing');
  await screen.findByText('No members found');
  await expectRows();
  filter('');
  await expectRows('Ava Chen', 'Leo Evans', 'Sam Chen');
  button('2').click();
  await expectRows('Rae Park', 'Noah Chen', 'Mia Khan');
  filter('cHe');
  await expectRows('Ava Chen', 'Sam Chen', 'Noah Chen');
  button('2').click();
  await expectRows('Ivy Chen');
  log('PASS Empty state, reset and case-insensitive filtering across pages');

  await open();
  changeEmail('cancel@example.org');
  button('Cancel').click();
  await closed();
  await open();
  check(calls.length === 0, 'Cancel submitted a change');
  log('PASS Cancel and reopen');

  // Reopen each time so an old alert cannot satisfy the next assertion.
  for (const invalid of ['', 'broken', 'ivy@example', 'a@@example.org', 'a b@example.org']) {
    changeEmail(invalid);
    button('Save').click();
    await dialog().findByRole('alert');
    check(calls.length === 0, 'Invalid address submitted: ' + invalid);
    button('Cancel').click();
    await closed();
    await open();
  }
  log('PASS Email validation');

  const updated = 'ivy.new@example.org';
  changeEmail(updated);
  rejectNext = true;
  button('Save').click();
  await waitFor(() => check(calls.length > 0, 'Save callback missing'));
  await dialog().findByRole('alert');
  check(email().value === updated, 'Rejected save lost the draft');
  check(
    calls.length === 1 && calls[0][0] === 29 && calls[0][1] === updated,
    'Wrong first submission'
  );
  log('PASS Rejected save preserves the draft');

  button('Save').click();
  await closed();
  check(calls.length === 2 && calls[1][0] === 29 && calls[1][1] === updated, 'Wrong retry');
  check(search().value === 'cHe', 'Search was reset');
  await expectRows('Ivy Chen');
  await within(rows()[0]).findByText(updated);
  filter('');
  await expectRows('Ava Chen', 'Leo Evans', 'Sam Chen');
  button('3').click();
  await expectRows('Ivy Chen');
  await within(rows()[0]).findByText(updated);
  log('PASS Retry saves the correct ID, retains the view and persists across pages');
}
