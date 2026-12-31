import React from 'react';
import userEvent from '@testing-library/user-event';
import { userEvent as browserUserEvent } from 'vitest/browser';
import type {} from '@vitest/browser-playwright';
import DateInput from '../DateInput';
import CustomProvider from '../../CustomProvider';
import zhCN from '../../locales/zh_CN';
import esES from '../../locales/es_ES';
import { describe, expect, it, vi } from 'vitest';
import { format, isValid } from 'date-fns';
import { testStandardProps, testControlledUnControlled, testFormControl } from '@test/cases';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { mockClipboardEvent } from '@test/mocks/data-mock';
import { keyPressTests } from './testUtils';
import { TestKeyPressProps } from './types/TestKeyPressProps';

const { testKeyPress, testKeyPressAsync, testContinuousKeyPress } = keyPressTests(DateInput);

describe('DateInput', () => {
  testStandardProps(<DateInput />, { sizes: ['lg', 'md', 'sm', 'xs'] });

  testControlledUnControlled(DateInput, {
    defaultValue: new Date('2023-10-01'),
    value: new Date('2023-10-01'),
    changedValue: new Date('2023-10-02'),
    simulateEvent: null,
    componentProps: {
      format: 'yyyy-MM-dd'
    },
    simulateChangeEvents: [
      {
        change: () => {
          userEvent.type(screen.getByRole('textbox'), '2025');
        },
        value: new Date('2025-10-01'),
        callCount: 4
      },
      {
        change: () => {
          userEvent.type(screen.getByRole('textbox'), '{backspace}');
        },
        value: new Date(''),
        expectedValue: () => {
          expect(screen.getByRole('textbox')).to.value('yyyy-10-01');
        }
      }
    ],
    expectedValue: (value: Date) => {
      expect(screen.getByRole('textbox')).to.value(format(value, 'yyyy-MM-dd'));
    }
  });

  testFormControl(DateInput, {
    value: new Date('2023-10-01'),
    componentProps: {
      format: 'yyyy-MM-dd'
    }
  });

  it('Should render placeholder according to the default format', () => {
    render(<DateInput format="yyyy-MM-dd" />);

    expect(screen.getByRole('textbox')).to.have.attribute('placeholder', 'yyyy-MM-dd');

    fireEvent.focus(screen.getByRole('textbox'));
    expect(screen.getByRole('textbox')).to.have.value('yyyy-MM-dd');
  });

  it('Should render placeholder according to the given format', () => {
    render(<DateInput format="dd-MM-yyyy" />);

    expect(screen.getByRole('textbox')).to.have.attribute('placeholder', 'dd-MM-yyyy');

    fireEvent.focus(screen.getByRole('textbox'));
    expect(screen.getByRole('textbox')).to.have.value('dd-MM-yyyy');
  });

  it('Should format the value according to the given `format`', () => {
    render(<DateInput format="MMMM dd, yyyy" value={new Date('2023-12-08')} />);

    expect(screen.getByRole('textbox')).to.value('December 08, 2023');
  });

  it('Should call `onChange` with the new value', () => {
    const onChange = vi.fn();
    render(<DateInput onChange={onChange} format="yyyy-MM-dd" data-test="true" />);

    const input = screen.getByRole('textbox') as HTMLInputElement;

    userEvent.click(input);
    userEvent.type(input, '2024');

    expect(isNaN(onChange.mock.calls[3][0].getTime())).toBe(true);
    expect(input).to.value('2024-MM-dd');

    input.setSelectionRange(5, 7);
    fireEvent.click(input);
    userEvent.type(input, '12');

    expect(isNaN(onChange.mock.calls[5][0].getTime())).toBe(true);
    expect(input).to.value('2024-12-dd');

    input.setSelectionRange(8, 10);
    fireEvent.click(input);
    userEvent.type(input, '20');

    expect(format(onChange.mock.lastCall?.[0], 'yyyy-MM-dd')).toBe('2024-12-20');
    expect(input).to.value('2024-12-20');

    expect(onChange).toHaveBeenCalledTimes(8);
  });

  it('Should get null value in onChange callback', () => {
    const onChange = vi.fn();

    render(<DateInput onChange={onChange} format="yyyy" defaultValue={new Date('2023-10-01')} />);

    const input = screen.getByRole('textbox') as HTMLInputElement;

    fireEvent.click(input);
    fireEvent.keyDown(input, { key: 'Backspace' });
    fireEvent.blur(input);

    expect(input).to.value('');
    expect(onChange).toHaveBeenCalledWith(null, expect.any(Object));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('Should clear the value in the input box', () => {
    const onChange = vi.fn();

    render(
      <DateInput onChange={onChange} format="yyyy-MM-dd" defaultValue={new Date('2023-10-01')} />
    );

    const input = screen.getByRole('textbox') as HTMLInputElement;

    fireEvent.click(input);

    input.select();
    fireEvent.keyDown(input, { key: 'Backspace' });
    fireEvent.blur(input);

    expect(input).to.value('');
    expect(onChange).toHaveBeenCalledWith(null, expect.any(Object));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('Should format dates according to locale configuration', () => {
    const { rerender } = render(
      <CustomProvider locale={zhCN}>
        <DateInput value={new Date('2023-10-01')} format="dd MMMM yyyy" />
      </CustomProvider>
    );

    expect(screen.getByRole('textbox')).to.have.value('01 十月 2023');

    rerender(
      <CustomProvider locale={zhCN}>
        <DateInput value={new Date('2023-11-20')} format="dd MMM yyyy" />
      </CustomProvider>
    );

    expect(screen.getByRole('textbox')).to.have.value('20 11月 2023');
  });

  it('Should not replace format tokens inside the localized month name', () => {
    render(
      <CustomProvider locale={esES}>
        <DateInput defaultValue={new Date(2023, 11, 25)} format="MMMM d, yyyy" />
      </CustomProvider>
    );

    expect(screen.getByRole('textbox')).to.have.value('diciembre 25, 2023');
  });

  // fix: #3715
  it('Should return invalid value in `onChange` callback', () => {
    const onChange = vi.fn();

    render(<DateInput onChange={onChange} format="dd" />);

    const input = screen.getByRole('textbox');

    userEvent.click(input);
    userEvent.keyboard('0');

    expect(isValid(onChange.mock.lastCall?.[0])).toBe(false);

    userEvent.keyboard('05');

    expect(isValid(onChange.mock.lastCall?.[0])).toBe(true);
  });

  describe('DateInput - KeyPress', () => {
    const functionKeys = [
      'F1',
      'F2',
      'F3',
      'F4',
      'F5',
      'F6',
      'F7',
      'F8',
      'F9',
      'F10',
      'F11',
      'F12'
    ];

    it('Should increase year when pressing ArrowUp ', () => {
      testKeyPress({
        key: '{arrowup}',
        defaultValue: new Date('2023-10-01'),
        expectedValue: '2024-10-01'
      });
    });

    it('Should decrement year when pressing ArrowDown ', () => {
      testKeyPress({
        key: '{arrowdown}',
        defaultValue: new Date('2023-10-01'),
        expectedValue: '2022-10-01'
      });
    });

    it('Should increase month when pressing ArrowUp ', () => {
      testKeyPress({
        key: '{arrowright}{arrowup}',
        defaultValue: new Date('2023-10-01'),
        expectedValue: '2023-11-01'
      });
    });

    it('Should go back to January when it exceeds December', () => {
      testKeyPress({
        key: '{arrowright}{arrowup}',
        defaultValue: new Date('2023-12-01'),
        expectedValue: '2023-01-01'
      });
    });

    it('Should go back to December when it exceeds January', () => {
      testKeyPress({
        key: '{arrowright}{arrowdown}',
        defaultValue: new Date('2023-01-01'),
        expectedValue: '2023-12-01'
      });
    });

    it('Should decrement month when pressing ArrowDown ', () => {
      testKeyPress({
        key: '{arrowright}{arrowdown}',
        defaultValue: new Date('2023-10-01'),
        expectedValue: '2023-09-01'
      });
    });

    it('Should be returned to January when the maximum month is exceeded', () => {
      testKeyPress({
        key: '{arrowright}{arrowup}',
        defaultValue: new Date('2023-12-01'),
        expectedValue: '2023-01-01'
      });
    });

    it('Should be returned to December when the minimum month is exceeded', () => {
      testKeyPress({
        key: '{arrowright}{arrowdown}',
        defaultValue: new Date('2023-01-01'),
        expectedValue: '2023-12-01'
      });
    });

    it('Should increase day when pressing ArrowUp ', () => {
      testKeyPress({
        key: '{arrowright}{arrowright}{arrowup}',
        defaultValue: new Date('2023-10-01'),
        expectedValue: '2023-10-02'
      });
    });

    it('Should be updated for full month', () => {
      testKeyPress({
        defaultValue: new Date('2023-01-01'),
        format: 'dd MMMM yyyy',
        key: '{arrowright}{arrowup}',
        expectedValue: '01 February 2023'
      });
    });

    it('Should decrement day when pressing ArrowDown ', () => {
      testKeyPress({
        key: '{arrowright}{arrowright}{arrowdown}',
        defaultValue: new Date('2023-10-02'),
        expectedValue: '2023-10-01'
      });
    });

    it('Should return to the first day of this month when the maximum number of days is exceeded', () => {
      testKeyPress({
        key: '{arrowright}{arrowright}{arrowup}',
        defaultValue: new Date('2023-02-28'),
        expectedValue: '2023-02-01'
      });
    });

    it('Should return to the last day of the month when the minimum number of days is exceeded', () => {
      testKeyPress({
        key: '{arrowright}{arrowright}{arrowdown}',
        defaultValue: new Date('2023-02-01'),
        expectedValue: '2023-02-28'
      });
    });

    it('Should remove the year when delete key is pressed', () => {
      testKeyPress({
        key: '{backspace}',
        defaultValue: new Date('2023-10-01'),
        expectedValue: 'yyyy-10-01'
      });
    });

    it('Should remove the month when delete key is pressed', () => {
      testKeyPress({
        key: '{arrowright}{backspace}',
        defaultValue: new Date('2023-10-01'),
        expectedValue: '2023-MM-01'
      });
    });

    it('Should remove the day when delete key is pressed', () => {
      testKeyPress({
        key: '{arrowright}{arrowright}{backspace}',
        defaultValue: new Date('2023-10-01'),
        expectedValue: '2023-10-dd'
      });
    });

    functionKeys
      .flatMap<TestKeyPressProps>(fnKey => [
        {
          key: fnKey,
          defaultValue: new Date(2023, 9, 1),
          expectedValue: '2023-10-01'
        }
      ])
      .forEach(({ key, defaultValue, expectedValue }) => {
        it(`Should not modify the input when function key (${key}) is pressed`, () => {
          testKeyPress({ key, defaultValue, expectedValue });
        });
      });

    it('Should support the hour format', () => {
      testContinuousKeyPress({
        format: 'HH',
        defaultValue: new Date('2023-10-01 10:20:30'),
        keySequences: [
          { key: '{arrowup}', expected: '11' },
          { key: '{arrowdown}', expected: '10' }
        ]
      });
    });

    it('Should support the hour format', () => {
      testContinuousKeyPress({
        format: 'HH',
        defaultValue: new Date('2024-01-01 01:00:00'),
        keySequences: [
          { key: '{arrowdown}', expected: '00' },
          { key: '{arrowdown}', expected: '23' }
        ]
      });
    });

    it('Should support 12 hour format', () => {
      testContinuousKeyPress({
        format: 'hh',
        defaultValue: new Date('2023-10-01 12:00:00'),
        keySequences: [
          { key: '{arrowup}', expected: '01' },
          { key: '{arrowdown}', expected: '12' }
        ]
      });
    });

    it('Should support the minute format', () => {
      testContinuousKeyPress({
        format: 'mm',
        defaultValue: new Date('2023-10-01 10:20:30'),
        keySequences: [
          { key: '{arrowup}', expected: '21' },
          { key: '{arrowdown}', expected: '20' }
        ]
      });
    });

    it('Should support the second format', () => {
      testContinuousKeyPress({
        format: 'ss',
        defaultValue: new Date('2023-10-01 10:20:30'),
        keySequences: [
          { key: '{arrowup}', expected: '31' },
          { key: '{arrowdown}', expected: '30' }
        ]
      });
    });

    it('Should support the AM/PM format', () => {
      testContinuousKeyPress({
        format: 'aa',
        defaultValue: new Date('2023-10-01 13:00:00'),
        keySequences: [
          { key: '{arrowup}', expected: 'AM' },
          { key: '{arrowdown}', expected: 'PM' }
        ]
      });
    });

    it('Should toggle AM/PM by typing "a" key', () => {
      testContinuousKeyPress({
        format: 'aa',
        defaultValue: new Date('2023-10-01 13:00:00'),
        keySequences: [
          { key: 'a', expected: 'AM' },
          { key: 'a', expected: 'AM' } // Should remain AM when already AM
        ]
      });
    });

    it('Should toggle AM/PM by typing "p" key', () => {
      testContinuousKeyPress({
        format: 'aa',
        defaultValue: new Date('2023-10-01 01:00:00'),
        keySequences: [
          { key: 'p', expected: 'PM' },
          { key: 'p', expected: 'PM' } // Should remain PM when already PM
        ]
      });
    });

    it('Should toggle AM/PM with "a" and "p" keys in full format', () => {
      testContinuousKeyPress({
        format: 'HH:mm aa',
        defaultValue: new Date('2023-10-01 13:30:00'),
        selectBeforeKey: input => {
          input.setSelectionRange(6, 8);
          fireEvent.click(input);
        },
        keySequences: [
          { key: 'a', expected: '01:30 AM' },
          { key: 'p', expected: '13:30 PM' }
        ]
      });
    });

    it('Should show correct AM/PM by changing the hour', () => {
      testContinuousKeyPress({
        format: 'HH aa',
        defaultValue: new Date('2023-10-01 13:00:00'),
        keySequences: [
          { key: '1', expected: '01 AM' },
          { key: '3', expected: '13 PM' }
        ]
      });
    });

    it('Should support the year format', () => {
      testContinuousKeyPress({
        format: 'yyyy',
        keySequences: [
          { key: '2', expected: '0002' },
          { key: '0', expected: '0020' },
          { key: '2', expected: '0202' },
          { key: '3', expected: '2023' },
          { key: '1', expected: '0001' },
          { key: '9', expected: '0019' },
          { key: '9', expected: '0199' },
          { key: '8', expected: '1998' }
        ]
      });
    });

    it('Should support the month format', () => {
      testContinuousKeyPress({
        format: 'MM',
        keySequences: [
          { key: '2', expected: '02' },
          { key: '1', expected: '01' },
          { key: '2', expected: '12' },
          { key: '9', expected: '09' },
          { key: '1', expected: '01' },
          { key: '1', expected: '11' }
        ]
      });
    });

    it('Should use numeric input to match to month', () => {
      testContinuousKeyPress({
        format: 'MMMM',
        keySequences: [
          { key: '2', expected: 'February' },
          { key: '1', expected: 'January' },
          { key: '2', expected: 'December' },
          { key: '9', expected: 'September' },
          { key: '1', expected: 'January' },
          { key: '1', expected: 'November' }
        ]
      });
    });

    it('Should use numeric input to match to abbreviated month', () => {
      testContinuousKeyPress({
        format: 'MMM',
        keySequences: [
          { key: '2', expected: 'Feb' },
          { key: '1', expected: 'Jan' },
          { key: '2', expected: 'Dec' },
          { key: '9', expected: 'Sep' },
          { key: '1', expected: 'Jan' },
          { key: '1', expected: 'Nov' }
        ]
      });
    });

    it('Should support the day format', () => {
      testContinuousKeyPress({
        format: 'dd',
        keySequences: [
          { key: '3', expected: '03' },
          { key: '1', expected: '31' },
          { key: '2', expected: '02' },
          { key: '9', expected: '29' },
          { key: '1', expected: '01' },
          { key: '1', expected: '11' }
        ]
      });
    });

    it('Should support the hour format', () => {
      testContinuousKeyPress({
        format: 'HH',
        keySequences: [
          { key: '2', expected: '02' },
          { key: '1', expected: '21' },
          { key: '5', expected: '05' },
          { key: '9', expected: '09' },
          { key: '1', expected: '01' },
          { key: '1', expected: '11' }
        ]
      });
    });

    it('Should support the minute format', () => {
      testContinuousKeyPress({
        format: 'mm',
        keySequences: [
          { key: '2', expected: '02' },
          { key: '1', expected: '21' },
          { key: '5', expected: '05' },
          { key: '9', expected: '59' },
          { key: '6', expected: '06' },
          { key: '1', expected: '01' }
        ]
      });
    });

    it('Should support the second format', () => {
      testContinuousKeyPress({
        format: 'ss',
        keySequences: [
          { key: '2', expected: '02' },
          { key: '1', expected: '21' },
          { key: '5', expected: '05' },
          { key: '9', expected: '59' },
          { key: '6', expected: '06' },
          { key: '1', expected: '01' }
        ]
      });
    });

    it('Should be able to enter key input continuously', async () => {
      await testKeyPressAsync({
        keys: '20240101',
        expectedValue: '2024-01-01'
      });
    });

    it('Should be able to enter key input continuously with 24 hour format', async () => {
      const keys = '01012024120130';
      const keyEvents: { key: string; trusted: boolean }[] = [];
      const onChange = vi.fn<(value: Date | null, event: React.SyntheticEvent) => void>();
      render(
        <DateInput
          format="MM/dd/yyyy HH:mm:ss"
          onChange={onChange}
          onKeyDown={event =>
            keyEvents.push({ key: event.key, trusted: event.nativeEvent.isTrusted })
          }
        />
      );
      const input = screen.getByRole('textbox') as HTMLInputElement;

      await browserUserEvent.click(input, { position: { x: 4, y: 10 } });
      await waitFor(() => {
        expect(document.activeElement).toBe(input);
        expect(input.placeholder).toBe('MM/dd/yyyy HH:mm:ss');
        expect(input.value).toBe('MM/dd/yyyy HH:mm:ss');
        expect([input.selectionStart, input.selectionEnd]).toEqual([0, 2]);
      });

      // One native keyboard command, with no delay or selection wait between digits.
      await browserUserEvent.keyboard(keys);
      await waitFor(() => {
        expect(document.activeElement).toBe(input);
        expect(input.value).toBe('01/01/2024 12:01:30');
        expect([input.selectionStart, input.selectionEnd]).toEqual([17, 19]);
      });
      expect(keyEvents).toEqual(Array.from(keys, key => ({ key, trusted: true })));
      expect(onChange).toHaveBeenCalledTimes(14);
      expect(onChange.mock.calls.map(([, event]) => event.nativeEvent.isTrusted)).toEqual(
        Array(14).fill(true)
      );
      const lastDate = onChange.mock.lastCall?.[0] as Date;
      expect(lastDate).toBeInstanceOf(Date);
      expect(isValid(lastDate)).toBe(true);
      expect([
        lastDate.getFullYear(),
        lastDate.getMonth() + 1,
        lastDate.getDate(),
        lastDate.getHours(),
        lastDate.getMinutes(),
        lastDate.getSeconds()
      ]).toEqual([2024, 1, 1, 12, 1, 30]);
    });

    it('Should be able to enter key input continuously with 12 hour format', async () => {
      await testKeyPressAsync({
        format: 'MM/dd/yyyy hh:mm:ss',
        keys: '01012024140130',
        expectedValue: '01/01/2024 02:01:30'
      });
    });

    it('Should be able to enter key input continuously with abbreviated month', async () => {
      await testKeyPressAsync({
        format: 'MMM dd,yyyy',
        keys: '01012024',
        expectedValue: 'Jan 01,2024'
      });
    });

    it('Should reset the value rather than concatenate the value', async () => {
      await testKeyPressAsync({
        format: 'MM/dd/yyyy',
        defaultValue: new Date('2024-01-01'),
        keys: '0401',

        // Fix #3828
        // Error value: 10/14/0001
        expectedValue: '04/01/2024'
      });
    });
  });

  describe('DateInput - Paste', () => {
    it('Should call `onChange` with pasted value', () => {
      const onChange = vi.fn();

      render(<DateInput onChange={onChange} format="yyyy-MM-dd" />);

      const input = screen.getByRole('textbox') as HTMLInputElement;
      const event = mockClipboardEvent('2024-07-21');

      fireEvent(input, event);

      expect(input).to.have.value('2024-07-21');
      expect(format(onChange.mock.lastCall?.[0], 'yyyy-MM-dd')).toBe('2024-07-21');
    });

    it('Should not call `onChange` with invalid pasted value', () => {
      const onChange = vi.fn();

      render(
        <DateInput onChange={onChange} format="yyyy-MM-dd" defaultValue={new Date('2023-10-01')} />
      );

      const input = screen.getByRole('textbox') as HTMLInputElement;

      // Invalid month
      const event = mockClipboardEvent('2024-07-dd');

      fireEvent(input, event);

      expect(onChange).not.toHaveBeenCalled();
      expect(input).to.have.value('2023-10-01');
    });

    it('Should not call `onChange` with invalid pasted value', () => {
      const onChange = vi.fn();

      render(
        <DateInput onChange={onChange} format="MM/dd/yyyy" defaultValue={new Date('2023-10-01')} />
      );

      const input = screen.getByRole('textbox') as HTMLInputElement;

      // Invalid date format
      const event = mockClipboardEvent('2024-07-21');

      fireEvent(input, event);

      expect(onChange).not.toHaveBeenCalled();
      expect(input).to.have.value('10/01/2023');
    });

    it('Should call `onPaste` callback', () => {
      const onPaste = vi.fn();

      render(<DateInput onPaste={onPaste} />);

      const input = screen.getByRole('textbox') as HTMLInputElement;
      const event = mockClipboardEvent('2024-07-21');

      fireEvent(input, event);

      expect(onPaste).toHaveBeenCalled();
    });
  });
});
