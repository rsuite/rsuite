import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import DateInput from '..';
import DateRangeInput from '../../DateRangeInput';

const at = (hour: number) => new Date(2024, 0, 15, hour, 30);

function Controlled({ component: Component, defaultValue, onChange, ...rest }: any) {
  const [value, setValue] = React.useState(defaultValue);
  return (
    <Component
      {...rest}
      value={value}
      onChange={(next, event) => {
        setValue(next);
        onChange(next, event);
      }}
    />
  );
}

function press(input: HTMLElement, keys: string[]) {
  keys.forEach(key => fireEvent.keyDown(input, { key }));
}

describe.each([false, true])('Typing an hour next to AM/PM (controlled=%s)', controlled => {
  function setup(Component: React.ElementType, props: Record<string, any>) {
    const onChange = vi.fn();
    render(
      controlled ? (
        <Controlled component={Component} {...props} onChange={onChange} />
      ) : (
        <Component {...props} onChange={onChange} />
      )
    );
    const input = screen.getByRole('textbox') as HTMLInputElement;
    act(() => input.focus());
    fireEvent.click(input);
    return { input, onChange };
  }

  it.each([
    { from: 13, keys: '02', display: '02:30 PM', hours: [12, 14] },
    { from: 13, keys: '2', display: '02:30 PM', hours: [14] },
    { from: 14, keys: '11', display: '11:30 PM', hours: [13, 23] },
    { from: 14, keys: '12', display: '12:30 PM', hours: [13, 12] },
    { from: 12, keys: '01', display: '01:30 PM', hours: [12, 13] },
    { from: 9, keys: '12', display: '12:30 AM', hours: [1, 0] },
    { from: 0, keys: '11', display: '11:30 AM', hours: [1, 11] },
    // Hours above 12 are unambiguous 24-hour entries.
    { from: 9, keys: '14', display: '02:30 PM', hours: [1, 14] },
    { from: 21, keys: '14', display: '02:30 PM', hours: [13, 14] },
    { from: 13, keys: '00', display: '12:30 AM', hours: [12, 0] }
  ])(
    'Should show $display after typing $keys over hour $from',
    ({ from, keys, display, hours }) => {
      const { input, onChange } = setup(DateInput, { format: 'hh:mm aa', defaultValue: at(from) });

      press(input, Array.from(keys));

      expect(input).to.have.value(display);
      expect(onChange.mock.calls.map(([date]) => date.getHours())).to.deep.equal(hours);
    }
  );

  it('Should keep each endpoint in its own meridiem in a range', () => {
    const { input, onChange } = setup(DateRangeInput, {
      format: 'hh:mm aa',
      character: ' ~ ',
      defaultValue: [at(9), at(13)]
    });

    press(input, ['1', '2', 'ArrowRight', 'ArrowRight', '0', '2']);

    expect(input).to.have.value('12:30 AM ~ 02:30 PM');
    expect(onChange.mock.lastCall![0].map(date => date.getHours())).to.deep.equal([0, 14]);
  });

  it('Should read 12 as noon when the hour was empty', () => {
    const { input } = setup(DateInput, { format: 'hh:mm aa' });

    press(input, ['1', '2', '3', '0']);

    expect(input).to.have.value('12:30 PM');
  });

  it('Should follow a meridiem changed between two entries', () => {
    const { input } = setup(DateInput, { format: 'hh:mm aa', defaultValue: at(9) });

    press(input, ['ArrowRight', 'ArrowRight', 'p', 'ArrowLeft', 'ArrowLeft', '1', '1']);

    expect(input).to.have.value('11:30 PM');
  });

  it('Should keep a meridiem set by arrow keys while typing in an empty field', () => {
    const { input } = setup(DateInput, { format: 'hh:mm aa' });

    press(input, ['1', 'ArrowDown', 'ArrowDown', '5']);

    expect(input).to.have.value('05:mm PM');
  });

  it.each([
    { keys: '142', display: 'PM 02' },
    { keys: '1105', display: 'PM 05' }
  ])('Should start a new entry after a complete hour when typing $keys', ({ keys, display }) => {
    const { input } = setup(DateInput, { format: 'aa hh', defaultValue: at(13) });

    press(input, ['ArrowRight', ...Array.from(keys)]);

    expect(input).to.have.value(display);
  });

  it('Should not extend an hour that was changed from outside', () => {
    const { rerender } = render(<DateInput format="hh:mm aa" value={at(9)} />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    const onChange = vi.fn();
    act(() => input.focus());
    fireEvent.click(input);

    press(input, ['1']);
    rerender(<DateInput format="hh:mm aa" value={at(14)} onChange={onChange} />);
    input.setSelectionRange(0, 0);
    fireEvent.click(input);
    press(input, ['3']);

    expect(onChange.mock.lastCall![0].getHours()).to.equal(15);
  });

  it('Should show the typed digit with a single-letter hour format', () => {
    const { input, onChange } = setup(DateInput, { format: 'h:mm aa', defaultValue: at(13) });

    press(input, ['2']);

    expect(input).to.have.value('2:30 PM');
    expect(onChange.mock.lastCall![0].getHours()).to.equal(14);
  });

  it.each(['HH:mm aa', 'hh:mm'])('Should store the typed hour as is with %s', format => {
    const { input, onChange } = setup(DateInput, { format, defaultValue: at(13) });

    press(input, ['0', '2']);

    expect(onChange.mock.lastCall![0].getHours()).to.equal(2);
  });
});

it.each(['DateInput', 'DateRangeInput'])(
  'Should keep the displayed AM/PM in %s after a controlled parent rejects an hour',
  name => {
    const isRange = name === 'DateRangeInput';
    const Component: React.ElementType = isRange ? DateRangeInput : DateInput;
    const onChange = vi.fn();

    function MorningOnly() {
      const [date, setDate] = React.useState(at(9));
      return (
        <Component
          format="hh:mm aa"
          value={isRange ? [date, at(13)] : date}
          onChange={next => {
            const nextDate = isRange ? next[0] : next;
            onChange(nextDate.getHours());
            if (nextDate.getHours() < 12) setDate(nextDate);
          }}
        />
      );
    }

    render(<MorningOnly />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    act(() => input.focus());
    fireEvent.click(input);

    press(input, ['1', '4', 'ArrowLeft', '2']);

    expect(onChange.mock.calls.flat()).to.deep.equal([1, 14, 2]);
    expect(input.value).to.match(/^02:30 AM/);
  }
);
