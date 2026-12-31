import { useRef } from 'react';
import { isValid } from '@/internals/utils/date';
import { validateDateTime } from '../utils';

interface DigitEntryOptions {
  pattern: string;
  field: { name: string; value: number | null };
  digit: number;
  /** Whether the digit starts a new entry instead of extending the digits typed before it. */
  isFirstDigit: boolean;
  /** The date displayed in the input. */
  date?: Date | null;
}

/**
 * Resolves a typed digit to the number entered in the field and the value to store for it.
 * They differ only for a 12-hour field displayed together with AM/PM.
 */
export function useDigitEntry(formatStr: string) {
  // The last hour typed next to AM/PM. It is outdated once the stored hour changes in another way.
  const lastEntry = useRef<{ typed: number; stored: number; keepsMeridiem: boolean } | null>(null);

  const appendDigit = (fieldName: string, value: number | null, digit: number) => {
    const padValue = parseInt(`${value || ''}${digit}`, 10);

    return validateDateTime(fieldName, padValue) ? padValue : digit;
  };

  return ({ pattern, field, digit, isFirstDigit, date }: DigitEntryOptions) => {
    if (pattern !== 'h' || !formatStr.includes('a')) {
      const typedValue = isFirstDigit ? digit : appendDigit(field.name, field.value, digit);

      return { typedValue, storedValue: typedValue };
    }

    // A controlled input may have rejected the last stored hour, so start from the displayed one.
    const hour = isFirstDigit && date && isValid(date) ? date.getHours() : field.value;
    const previous = !isFirstDigit && lastEntry.current?.stored === hour ? lastEntry.current : null;
    const typedValue = isFirstDigit
      ? digit
      : appendDigit(field.name, previous ? previous.typed : hour, digit);

    // An empty field has no AM/PM to keep.
    const keepsMeridiem = previous ? previous.keepsMeridiem : hour !== null;
    // `00` and hours above 12 are 24-hour entries that already imply AM or PM.
    const is24Hour = typedValue > 12 || (typedValue === 0 && previous?.typed === 0);

    const storedValue =
      keepsMeridiem && hour !== null && !is24Hour
        ? (typedValue % 12) + (hour >= 12 ? 12 : 0)
        : typedValue;

    lastEntry.current = { typed: typedValue, stored: storedValue, keepsMeridiem };

    return { typedValue, storedValue };
  };
}

export default useDigitEntry;
