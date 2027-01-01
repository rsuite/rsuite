export function precisionMath(value: number, decimals = 10) {
  if (decimals <= 100) {
    return parseFloat(value.toFixed(decimals));
  }

  // Beyond toFixed's limit, round by significant digits instead.
  // For example, 101 decimal places at 2e-101 means one significant digit.
  const exponent = Number(value.toExponential().split('e')[1]);
  // Subtraction can leave a result just below a power of ten.
  const digits = Math.max(1, decimals + exponent + 1);
  return digits <= 100 ? Number(value.toPrecision(digits)) : value;
}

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
 * Add whole steps without letting the multiplication introduce extra decimal places.
 */
export function addStep(value: number, step: number, count = 1) {
  const decimals = getDecimals(step);
  const delta = count === 1 ? step : precisionMath(step * count, decimals);

  return precisionMath(value + delta, Math.max(getDecimals(value), decimals));
}
