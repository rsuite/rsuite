import { addStep, getDecimals, precisionMath } from '@/internals/utils/number';

export { addStep, getDecimals, precisionMath };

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
