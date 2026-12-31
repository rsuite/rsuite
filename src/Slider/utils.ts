export function precisionMath(value: number, decimals = 10) {
  // toFixed only takes up to 100 digits
  return decimals <= 100 ? parseFloat(value.toFixed(decimals)) : value;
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

export function getStepRange(min: number, max: number, step: number) {
  // A whole step can divide just below an integer (0.3 / 0.1). Check the
  // nearest step in value space so a genuinely partial step still rounds down.
  const count = Math.round((max - min) / step);
  if (!Number.isFinite(count) || count <= 0) {
    return { count: 0, max: min };
  }

  const last = addStep(min, step, count);
  return last > max
    ? { count: count - 1, max: addStep(min, step, count - 1) }
    : { count, max: last };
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
