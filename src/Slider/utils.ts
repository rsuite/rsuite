export const precisionMath = value => parseFloat(value.toFixed(10));

/**
 * Get the number of decimal places of a number as it is written,
 * including exponent forms such as `1e-11` (11) and `1.5e-7` (8).
 */
export function getDecimals(value: number) {
  const [mantissa, exponent = '0'] = String(value).toLowerCase().split('e');
  const decimals = (mantissa.split('.')[1] || '').length;

  return Math.max(0, decimals - Number(exponent));
}

/**
 * Add `step` to `value` without floating-point noise (0.2 + 0.1 is 0.30000000000000004),
 * keeping as many decimal places as `value` and `step` are written with.
 */
export function addStep(value: number, step: number) {
  const sum = value + step;
  const decimals = Math.max(getDecimals(value), getDecimals(step));

  // toFixed only takes up to 100 digits
  return decimals <= 100 ? parseFloat(sum.toFixed(decimals)) : sum;
}

export function checkValue<T extends number | undefined | null>(
  value: T,
  min: number,
  max: number
) {
  if (typeof value === 'undefined' || value === null) {
    return value;
  }

  if (typeof value === 'number' && value < min) {
    return min;
  }

  if (typeof value === 'number' && value > max) {
    return max;
  }

  return value;
}

export function getPosition(e: React.MouseEvent | React.TouchEvent) {
  let event = 'touches' in e ? e.touches[0] : e;

  // For touchend event, we need to use `changedTouches` instead of `touches`
  if (e.type === 'touchend' && 'changedTouches' in e) {
    event = e.changedTouches[0];
  }

  return { pageX: event?.pageX || 0, pageY: event?.pageY || 0 };
}
