import { screen } from '@testing-library/dom';
import { button, change, check, deferred, delay, eventually, start } from '../browser';
import App from './App';
import type { Account, RegistrationProps } from './types';

start<RegistrationProps>(
  App,
  { available: async email => email !== 'taken@example.org', register: async () => {} },
  async (render, log) => {
    const addresses: string[] = [];
    const saved: Account[] = [];
    const lookup = deferred<boolean>();
    const save = deferred<void>();
    render({
      available: async email => {
        addresses.push(email);
        return email === 'taken@example.org' ? false : lookup.promise;
      },
      register: async data => {
        saved.push({ ...data });
        await save.promise;
      }
    });
    const name = await screen.findByLabelText('Name');
    const email = screen.getByLabelText('Email');
    const submit = () => button('Register') as HTMLButtonElement;
    for (const [n, e] of [
      ['', 'ava@example.org'],
      ['   ', 'ava@example.org'],
      ['Ava', 'bad']
    ]) {
      change(name, n);
      change(email, e);
      submit().click();
      await delay(30);
      check(!addresses.length && !saved.length, 'Invalid input reached server');
    }
    log('PASS Local validation');
    change(email, 'taken@example.org');
    submit().click();
    await screen.findByText('Email already in use');
    check(!saved.length && addresses.join() === 'taken@example.org', 'Duplicate accepted');
    log('PASS Taken email');
    change(email, 'ava@example.org');
    submit().click();
    await eventually(
      () => addresses.length === 2 && submit().disabled,
      'Availability was not guarded'
    );
    submit().click();
    lookup.finish(true);
    await eventually(() => saved.length && submit().disabled, 'Registration was not guarded');
    submit().click();
    check(!screen.queryByText('Registered'), 'Premature confirmation');
    save.finish();
    await screen.findByText('Registered');
    check(
      addresses.length === 2 &&
        saved.length === 1 &&
        saved[0].name === 'Ava' &&
        saved[0].email === 'ava@example.org',
      'Wrong account or duplicate'
    );
    log('PASS Exactly one registration and pending states');
  }
);
