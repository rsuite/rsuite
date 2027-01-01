import isNil from 'lodash/isNil';

/**
 * Expand negative exponents using the number's own digits. The input rejects
 * exponents and toFixed cannot represent more than 100 decimal places.
 */
export function toDecimalString(value: number): string {
  const text = String(value);
  const [mantissa, exponent] = text.split('e-');

  if (!exponent) {
    return text;
  }

  const sign = value < 0 ? '-' : '';
  const digits = mantissa.slice(sign.length).replace('.', '');
  return `${sign}0.${'0'.repeat(Number(exponent) - 1)}${digits}`;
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
