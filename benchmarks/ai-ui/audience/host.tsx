import { screen } from '@testing-library/dom';
import { button, check, eventually, start, delay } from '../browser';
import App from './App';
import type { AudienceProps } from './types';
const props: AudienceProps = {
  staff: [
    {
      id: 91,
      name: 'Design',
      reports: [
        { id: 35, name: 'Emil' },
        { id: 9, name: 'Sora' },
        { id: 0, name: 'Nell' },
        { id: 4, name: 'Remy' }
      ]
    },
    { id: 6, name: 'Zion' }
  ],
  initial: [6],
  muted: [9],
  limit: 3,
  deliver: () => {}
};
start<AudienceProps>(App, props, async (render, log) => {
  const sent: number[][] = [];
  render({ ...props, deliver: ids => sent.push([...ids]) });
  const names = ['Design', 'Emil', 'Sora', 'Nell', 'Remy', 'Zion'];
  const preview = (expected: string) =>
    eventually(() => {
      const text = screen.getByRole('region', { name: 'Recipients' }).textContent || '';
      return (
        names
          .filter(name => text.includes(name))
          .sort((a, b) => text.indexOf(a) - text.indexOf(b))
          .join() === expected
      );
    }, 'Unexpected preview, expected ' + expected);
  const toggle = () => screen.getByRole('combobox').click();
  const box = (name: string) => screen.getByRole<HTMLInputElement>('checkbox', { name });
  const disabled = () => button('Send').matches(':disabled,[aria-disabled=true]');
  await preview('Zion');
  toggle();
  await screen.findByRole('checkbox', { name: 'Design' });
  check(box('Sora').disabled, 'Muted leaf enabled');
  box('Zion').click();
  await preview('');
  await eventually(disabled, 'Empty send enabled');
  button('Send').click();
  log('PASS Initial recipient, muted leaf and empty selection');
  box('Zion').click();
  await preview('Zion');
  box('Design').click();
  await preview('Emil,Nell,Remy,Zion');
  await eventually(() => screen.queryByRole('alert') && disabled(), 'Over limit not blocked');
  check(!box('Sora').checked, 'Muted recipient checked');
  button('Send').click();
  check(!sent.length, 'Invalid send submitted');
  log('PASS Excess selection retained and blocked');
  box('Remy').click();
  await preview('Emil,Nell,Zion');
  await eventually(
    () => !screen.queryByRole('alert') && !disabled(),
    'Valid recipients still blocked'
  );
  toggle();
  await eventually(
    () => !screen.queryByRole('listbox') && !screen.queryByRole('checkbox', { name: 'Design' }),
    'Menu not closed'
  );
  check(!sent.length, 'Selection sent automatically');
  button('Send').click();
  await delay(60);
  check(sent.length === 1 && sent[0].join() === '0,6,35', 'Wrong delivery order or IDs');
  log('PASS Exactly one ordered delivery including zero');
});
