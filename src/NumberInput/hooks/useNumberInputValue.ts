import { useMemo } from 'react';
import isNil from 'lodash/isNil';
import { toDecimalString } from '../utils/number';

export interface UseNumberInputValueParams {
  value?: number | string | null;
  isFocused: boolean;
  formatter?: (value: number | string) => string;
  decimalSeparator?: string;
}

export function useNumberInputValue(params: UseNumberInputValueParams): string {
  const { value, isFocused, formatter, decimalSeparator } = params;

  return useMemo(() => {
    if (isNil(value)) {
      return '';
    }

    if (!isFocused && formatter) {
      return formatter(value);
    }

    const text = typeof value === 'number' ? toDecimalString(value) : value;
    return decimalSeparator ? text.replace('.', decimalSeparator) : text;
  }, [formatter, isFocused, decimalSeparator, value]);
}
