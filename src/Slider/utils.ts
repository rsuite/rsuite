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
  const steps = (max - min) / step;
  const count = Math.round(steps);
  if (!Number.isFinite(count) || count <= 0) {
    return { count: 0, max: min };
  }

  // Compare in step units so a large min cannot hide a partial tiny step.
  // Reconstructing an integral endpoint can round to either side of max.
  if (Math.abs(steps - count) <= Number.EPSILON * count) {
    return { count, max };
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
