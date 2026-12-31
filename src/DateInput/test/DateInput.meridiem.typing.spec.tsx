import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import DateInput from '..';
import DateRangeInput from '../../DateRangeInput';

const at = (hour: number) => new Date(2024, 0, 15, hour, 30);

function Controlled({ component: Component, defaultValue, onChange, ...rest }: any) {
  const [value, setValue] = React.useState(defaultValue ?? null);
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

function select(input: HTMLInputElement, index: number) {
  input.setSelectionRange(index, index);
  fireEvent.click(input);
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
    const { input, onChange } = setup(DateInput, { format: 'hh:mm aa' });

    press(input, ['1', '2', '3', '0']);

    expect(input).to.have.value('12:30 PM');
    expect(onChange.mock.lastCall![0].getHours()).to.equal(12);
  });

  it('Should start a new hour after refocusing a partial entry', () => {
    const { input, onChange } = setup(DateInput, { format: 'hh:mm aa', defaultValue: at(13) });
    press(input, ['1']);
    act(() => input.blur());
    act(() => input.focus());
    select(input, 0);
    press(input, ['0', '2']);

    expect(input).to.have.value('02:30 PM');
    expect(onChange.mock.lastCall![0]).toEqual(at(14));
  });

  it('Should keep a full hour available after changing it with an arrow key', () => {
    const { input, onChange } = setup(DateInput, { format: 'hh:mm aa', defaultValue: at(13) });
    press(input, ['0', 'ArrowDown', '0', '2']);

    expect(input).to.have.value('02:30 AM');
    expect(onChange.mock.lastCall![0]).toEqual(at(2));
    expect([input.selectionStart, input.selectionEnd]).toEqual([3, 5]);
  });

  it('Should start a new hour when clicking the other endpoint mid-entry', async () => {
    const { input, onChange } = setup(DateRangeInput, {
      format: 'hh:mm aa',
      defaultValue: [at(9), at(13)]
    });
    await userEvent.keyboard('1');
    select(input, 11);
    await userEvent.keyboard('02');
    expect(input).to.have.value('01:30 AM ~ 02:30 PM');
    expect(onChange.mock.lastCall![0]).toEqual([at(1), at(14)]);
    expect([input.selectionStart, input.selectionEnd]).toEqual([14, 16]);
  });

  it('Should keep noon in an initially empty range endpoint', () => {
    const { input, onChange } = setup(DateRangeInput, {
      format: 'hh:mm aa',
      defaultValue: [at(9), null]
    });
    select(input, 11);
    press(input, ['1', '2', '3', '0']);
    expect(input).to.have.value('09:30 AM ~ 12:30 PM');
    select(input, 11);
    press(input, ['0', '2']);
    expect(input).to.have.value('09:30 AM ~ 02:30 PM');
    const [start, end] = onChange.mock.lastCall![0];
    expect(start).toEqual(at(9));
    expect(end.getHours()).toBe(14);
  });

  it('Should start without a meridiem after the hour is cleared', () => {
    const { input, onChange } = setup(DateInput, { format: 'hh:mm aa', defaultValue: at(9) });
    press(input, ['Backspace']);
    expect(input).to.have.value('hh:30 aa');
    press(input, ['1', '2']);
    expect(input).to.have.value('12:30 PM');
    expect(onChange.mock.lastCall![0]).toEqual(at(12));
  });

  it('Should preserve PM when editing the last hour after entering noon in an empty field', () => {
    const { input, onChange } = setup(DateInput, { format: 'aa hh' });
    press(input, ['ArrowRight', '1', '2']);
    expect(input).to.have.value('PM 12');

    act(() => input.blur());
    act(() => input.focus());
    select(input, 3);
    press(input, ['0', '2']);

    expect(input).to.have.value('PM 02');
    expect(onChange.mock.lastCall![0].getHours()).to.equal(14);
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
    select(input, 0);
    press(input, ['0', '3']);

    expect(onChange.mock.lastCall![0]).toEqual(at(15));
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

describe.each(['single', 'start', 'end'])('Controlled hour entry in %s', kind => {
  function setup(initial: Date | null, format = 'hh:mm aa') {
    const onChange = vi.fn();
    const end = kind === 'end';
    const offset = end ? format.length + 3 : 0;
    const field = (date: Date | null) =>
      kind === 'single' ? (
        <DateInput format={format} value={date} onChange={onChange} />
      ) : (
        <DateRangeInput
          format={format}
          value={end ? [at(0), date] : [date, at(18)]}
          onChange={onChange}
        />
      );
    const { rerender } = render(field(initial));
    const input = screen.getByRole('textbox') as HTMLInputElement;
    act(() => input.focus());
    select(input, offset);
    const lastDate = (): Date => {
      const value = onChange.mock.lastCall![0];
      return Array.isArray(value) ? value[end ? 1 : 0] : value;
    };
    return { input, offset, lastDate, update: (date: Date | null) => rerender(field(date)) };
  }

  it('Should discard the accepted first digit when the parent restores the original hour', () => {
    const { input, offset, lastDate, update } = setup(at(9));
    press(input, ['1']);
    update(lastDate());
    expect(input.value.slice(offset, offset + 8)).toBe('01:30 AM');

    update(at(9));
    select(input, offset);
    press(input, ['5']);
    expect(lastDate()).toEqual(at(5));
  });

  it('Should start a new hour when the parent clears an accepted digit', () => {
    const { input, offset, lastDate, update } = setup(null, 'hh aa');
    press(input, ['1']);
    update(lastDate());
    expect(input.value.slice(offset, offset + 5)).toBe('01 AM');

    update(null);
    select(input, offset);
    press(input, ['5']);
    expect(lastDate().getHours()).toBe(5);
  });

  it('Should keep the first digit if the parent rejects it and rerenders the same hour', () => {
    const { input, lastDate, update } = setup(at(15));
    press(input, ['1']);
    expect(lastDate()).toEqual(at(13));
    update(at(15));
    press(input, ['1']);
    expect(lastDate()).toEqual(at(23));
  });
});

it('Should keep PM when the parent rejects clearing the hour and the first digit', () => {
  const onChange = vi.fn();
  render(<DateInput format="hh:mm aa" value={at(15)} onChange={onChange} />);
  const input = screen.getByRole('textbox') as HTMLInputElement;
  act(() => input.focus());
  select(input, 0);
  press(input, ['Backspace', '1', '1']);

  expect(input).to.have.value('03:30 PM');
  expect(onChange.mock.calls.slice(1).map(([date]) => date.getHours())).toEqual([13, 23]);
});

it.each(['single', 'start', 'end'])(
  'Should keep the displayed AM/PM in %s after a controlled parent rejects an hour',
  name => {
    const isRange = name !== 'single';
    const isEnd = name === 'end';
    const Component: React.ElementType = isRange ? DateRangeInput : DateInput;
    const onChange = vi.fn();

    function MorningOnly() {
      const [date, setDate] = React.useState(at(9));
      return (
        <Component
          format="hh:mm aa"
          value={isEnd ? [at(0), date] : isRange ? [date, at(13)] : date}
          onChange={next => {
            const nextDate = isRange ? next[isEnd ? 1 : 0] : next;
            onChange(nextDate.getHours());
            if (nextDate.getHours() < 12) setDate(nextDate);
          }}
        />
      );
    }

    render(<MorningOnly />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    act(() => input.focus());
    const offset = isEnd ? 11 : 0;
    select(input, offset);

    press(input, ['1', '4', 'ArrowLeft', '2']);

    expect(onChange.mock.calls.flat()).to.deep.equal([1, 14, 2]);
    expect(input.value.slice(offset, offset + 8)).toBe('02:30 AM');

    press(input, ['ArrowLeft', '1', '4', '3', '1']);
    expect(onChange.mock.calls.flat().slice(-4)).toEqual([1, 14, 1, 1]);
    expect(input.value.slice(offset, offset + 8)).toBe('01:31 AM');
  }
);

it.each(['single', 'start', 'end'])(
  'Should use the displayed AM after a digit on the meridiem in an uncontrolled %s field',
  kind => {
    const onChange = vi.fn();
    const isEnd = kind === 'end';
    const offset = isEnd ? 11 : 0;
    render(
      kind === 'single' ? (
        <DateInput format="hh:mm aa" defaultValue={at(9)} onChange={onChange} />
      ) : (
        <DateRangeInput
          format="hh:mm aa"
          character=" ~ "
          defaultValue={isEnd ? [at(1), at(9)] : [at(9), at(18)]}
          onChange={onChange}
        />
      )
    );
    const input = screen.getByRole('textbox') as HTMLInputElement;
    act(() => input.focus());
    select(input, offset + 6);
    press(input, ['3']);
    expect(input.value.slice(offset, offset + 8)).to.equal('09:30 AM');
    expect(onChange).not.toHaveBeenCalled();

    select(input, offset);
    press(input, ['0', '2']);

    expect(input.value.slice(offset, offset + 8)).to.equal('02:30 AM');
    const value = onChange.mock.lastCall![0];
    const date = kind === 'single' ? value : value[isEnd ? 1 : 0];
    expect(date.getHours()).to.equal(2);
  }
);
