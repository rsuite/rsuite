import isNil from 'lodash/isNil';
import { getDecimals } from '../../Slider/utils';

// The most digits that `toFixed` accepts
const MAX_DECIMALS = 100;

/**
 * Write small numbers as `0.0000001` instead of `1e-7`, because the input does not accept exponents.
 */
export function toDecimalString(value: number): string {
  const text = value.toString();
  const length = getDecimals(value);
  return text.includes('e-') && length <= MAX_DECIMALS ? value.toFixed(length) : text;
}

/**
 * Clamp a value within min/max and handle NaN as empty string.
 */
export function clampValue(value: number | string, min?: number, max?: number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (Number.isNaN(num)) {
    return '';
  }
  let result = num;
  if (typeof max !== 'undefined' && result > max) {
    result = max;
  }
  if (typeof min !== 'undefined' && result < min) {
    result = min;
  }
  return toDecimalString(result);
}

export function decimals(...values: number[]): number {
  return Math.min(MAX_DECIMALS, Math.max(...values.map(getDecimals)));
}

export function restoreDecimalSeparator(value: string, decimalSeparator?: string): string {
  if (!decimalSeparator || !value || decimalSeparator === '.') {
    return value;
  }

  const separatorRegex = new RegExp(
    `[${decimalSeparator.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}.]`,
    'g'
  );
  return value.replace(separatorRegex, '.');
}

export function toNumber(value: number | string, decimalSeparator?: string): number {
  const number = Number(value);
  return Number.isNaN(number) && typeof value === 'string'
    ? Number(restoreDecimalSeparator(value, decimalSeparator))
    : number;
}

/**
 * Disable the upper limit of the number.
 * @param value
 * @param max
 */
export function valueReachesMax(
  value: number | string | null | undefined,
  max: number,
  decimalSeparator?: string
) {
  if (!isNil(value)) {
    return toNumber(value, decimalSeparator) >= max;
  }
  return false;
}

/**
 * Disable the lower limit of the number.
 * @param value
 * @param min
 */
export function valueReachesMin(
  value: number | string | null | undefined,
  min: number,
  decimalSeparator?: string
) {
  if (!isNil(value)) {
    return toNumber(value, decimalSeparator) <= min;
  }
  return false;
}
