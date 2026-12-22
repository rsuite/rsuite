import { screen } from '@testing-library/dom';
import { change, check, deferred, delay, eventually, start } from '../browser';
import App from './App';
import type { Person, SearchProps } from './types';

start<SearchProps>(
  App,
  { search: async q => [{ label: q, value: 1 }], choose: () => {} },
  async (render, log) => {
    const first = deferred<Person[]>(),
      second = deferred<Person[]>();
    const calls: { query: string; signal: AbortSignal }[] = [];
    const choices: (number | null)[] = [];
    render({
      search: (query, signal) => {
        calls.push({ query, signal });
        return query === 'an' ? first.promise : second.promise;
      },
      choose: value => choices.push(value)
    });
    const input = await screen.findByLabelText('Query');
    change(input, 'a');
    await delay(30);
    change(input, 'an');
    await delay(90);
    check(!calls.length, 'No debounce');
    await eventually(() => calls.length > 0, 'Missing first search');
    check(calls.length === 1 && calls[0].query === 'an', 'Unexpected first query');
    log('PASS Debounce');
    change(input, 'ana');
    await eventually(() => calls.length === 2, 'Missing second search');
    check(calls[0].signal?.aborted && calls[1].query === 'ana', 'Old request not aborted');
    second.finish([{ label: 'Ana Zhou', value: 45 }]);
    await delay(50);
    first.finish([{ label: 'Andrew May', value: 71 }]);
    await delay(50);
    screen.getByRole('combobox').click();
    const option = await screen.findByRole('option', { name: 'Ana Zhou' });
    check(!screen.queryByText('Andrew May'), 'Stale results');
    log('PASS Newest response wins');
    option.click();
    await eventually(() => choices[0] === 45, 'Wrong ID');
    change(input, '');
    await delay(300);
    check(
      choices.length === 2 && choices[1] === null && calls.length === 2,
      'Clear did not reset selection'
    );
    const picker = screen.getByRole('combobox');
    check(!picker.textContent?.includes('Ana Zhou'), 'Old value after clear');
    if (picker.getAttribute('aria-expanded') !== 'true') picker.click();
    await screen.findByRole('listbox');
    // The empty list message is itself a disabled ARIA option.
    check(
      screen
        .queryAllByRole('option')
        .every(item => item.getAttribute('aria-disabled') === 'true') &&
        !screen.queryByText('Ana Zhou') &&
        !screen.queryByText('Andrew May'),
      'Old options after clear'
    );
    log('PASS Select and clear');
  }
);
