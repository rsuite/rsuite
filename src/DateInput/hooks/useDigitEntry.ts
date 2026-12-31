import { useEffect, useRef } from 'react';
import { isValid } from '@/internals/utils/date';
import { validateDateTime } from '../utils';
import useFieldCursor from './useFieldCursor';

interface DigitEntryOptions {
  pattern: string;
  field: { name: string; value: number | null };
  digit: number;
}

function appendDigit(fieldName: string, value: number | null, digit: number) {
  const nextValue = (value ?? 0) * 10 + digit;

  return validateDateTime(fieldName, nextValue) ? nextValue : digit;
}

/**
 * Resolves a typed digit to the number entered in the field and the value to store for it.
 * They differ only for a 12-hour field displayed together with AM/PM.
 */
export default function useDigitEntry(
  formatStr: string,
  value: Date | null | undefined,
  focused: boolean
) {
  const { isMoveCursor, isResetValue, increment, reset } = useFieldCursor(formatStr, value);
  const pendingHour = useRef<{ digit: number; stored: number; initial: number | null } | null>(
    null
  );

  useEffect(() => {
    pendingHour.current = null;
  }, [formatStr, focused]);

  // Rejecting a digit leaves the controlled hour unchanged. Once the parent
  // accepts it, restoring the previous hour or clearing it starts a new entry.
  const controlledHour = value && isValid(value) ? value.getHours() : null;
  useEffect(() => {
    if (pendingHour.current?.stored !== controlledHour) {
      pendingHour.current = null;
    }
  }, [controlledHour]);

  const resolveDigit = ({ pattern, field, digit }: DigitEntryOptions) => {
    if (pattern !== 'h' || !formatStr.includes('a')) {
      const typedValue = isResetValue() ? digit : appendDigit(field.name, field.value, digit);

      return { typedValue, storedValue: typedValue };
    }

    // The first digit may be visible or a controlled parent may have rejected it.
    // A different hour starts a new entry, including the cursor's digit count.
    const pending = pendingHour.current;
    const previous =
      !isResetValue() && (pending?.stored === field.value || pending?.initial === field.value)
        ? pending
        : null;
    if (!previous) reset();

    // An initially empty hour has no AM/PM to preserve, even on the second digit.
    const hour = previous ? previous.initial : field.value;
    const typedValue = previous ? appendDigit(field.name, previous.digit, digit) : digit;
    // `00` and hours above 12 are 24-hour entries that already imply AM or PM.
    const is24Hour = typedValue > 12 || (typedValue === 0 && previous?.digit === 0);

    const storedValue =
      hour !== null && !is24Hour ? (typedValue % 12) + (hour >= 12 ? 12 : 0) : typedValue;

    pendingHour.current = previous ? null : { digit, stored: storedValue, initial: hour };

    return { typedValue, storedValue };
  };

  return { resolveDigit, isMoveCursor, increment, reset };
}
