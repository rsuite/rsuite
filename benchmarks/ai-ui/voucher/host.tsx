import { screen } from '@testing-library/dom';
import { button, change, check, deferred, delay, eventually, start } from '../browser';
import App from './App';
import type { VoucherProps } from './types';

start<VoucherProps>(
  App,
  { quote: async () => ({ ticket: 'demo' }), redeem: () => {} },
  async (render, log) => {
    const asks: [string, number][] = [];
    const redemptions: [string, number][] = [];
    const first = deferred<null>();
    render({
      quote: async (key, n) => {
        asks.push([key, n]);
        if (asks.length === 1) return first.promise;
        return { ticket: 'offer-' + asks.length };
      },
      redeem: (ticket, n) => redemptions.push([ticket, n])
    });
    const key = await screen.findByLabelText<HTMLInputElement>('Voucher');
    const seats = screen.getByLabelText<HTMLInputElement>('Seats');
    const enabled = () => {
      const action = screen.queryByRole('button', { name: 'Redeem' });
      return action && !action.matches(':disabled,[aria-disabled=true]');
    };
    const submit = () => button('Quote').click();
    check(!enabled(), 'Redeem available before quote');
    for (const [code, count] of [
      ['abCD', '2'],
      ['FALL', '0'],
      ['FALL', '12'],
      ['FALL', '1.5']
    ]) {
      change(key, code);
      change(seats, count);
      await delay(20);
      submit();
      await delay(40);
      check(!asks.length, 'Invalid voucher or seats submitted');
    }
    change(seats, '2');
    await delay(20);
    submit();
    await eventually(
      () =>
        asks.length === 1 &&
        key.disabled &&
        seats.disabled &&
        button('Quote').matches(':disabled,[aria-disabled=true]'),
      'Pending request unguarded'
    );
    submit();
    first.finish(null);
    await screen.findByRole('alert');
    await eventually(() => !key.disabled && !seats.disabled, 'Fields stayed disabled');
    check(!enabled() && asks.length === 1, 'Rejected quote enabled redemption');
    log('PASS Local validation, pending state and rejection');
    const request = async (n: number) => {
      await delay(20);
      submit();
      await eventually(() => asks.length === n && enabled(), 'Missing valid quote');
    };
    change(key, 'MINT');
    await request(2);
    change(seats, '4');
    await eventually(() => !enabled(), 'Seat edit kept stale ticket');
    change(seats, '2');
    await delay(35);
    check(!enabled(), 'Restoring seats revived old ticket');
    change(seats, '3');
    await request(3);
    change(key, 'BLUE');
    await eventually(() => !enabled(), 'Voucher edit kept stale ticket');
    log('PASS Edits invalidate old tickets even on reversal');
    await request(4);
    check(!redemptions.length, 'Premature redemption');
    button('Redeem').click();
    await delay(70);
    check(
      JSON.stringify(asks) ===
        JSON.stringify([
          ['FALL', 2],
          ['MINT', 2],
          ['MINT', 3],
          ['BLUE', 3]
        ]),
      'Wrong quote requests'
    );
    check(
      redemptions.length === 1 && redemptions[0][0] === 'offer-4' && redemptions[0][1] === 3,
      'Wrong redemption'
    );
    log('PASS Only the latest ticket is redeemed once');
  }
);
