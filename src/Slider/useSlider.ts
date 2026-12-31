import { useCallback, useMemo, useRef } from 'react';
import getOffset from 'dom-lib/getOffset';
import { addStep, checkValue, getPosition, getStepRange } from './utils';

interface SliderOptions {
  min: number;
  max: number;
  step: number;
  vertical?: boolean;
  rtl?: boolean;
}

export default function useSlider({ min, max: maxProp, step, vertical, rtl }: SliderOptions) {
  const barRef = useRef<HTMLDivElement>(null);
  const { count, max } = useMemo(() => getStepRange(min, maxProp, step), [min, maxProp, step]);

  const getValueByIndex = useCallback(
    (index: number) => {
      if (index <= 0) return min;
      if (index >= count) return max;

      return addStep(min, step, index);
    },
    [count, max, min, step]
  );

  // A native range can round a computed step differently and drop the last
  // tick. Let the slider apply such steps to native input changes itself.
  const nativeStep = Number(step.toPrecision(15)) === step ? step : 'any';
  const getValueByInput = (value: number) =>
    nativeStep === 'any'
      ? getValueByIndex(Math.round((value - min) / step))
      : checkValue(value, min, max);

  const getValueByStep = useCallback(
    (value: number, direction: 1 | -1) => {
      const { count: index, max: tick } = getStepRange(min, value, step);

      // Step from the original min to avoid accumulating rounding errors.
      // Preserve the offset of values supplied between ticks.
      return tick === value
        ? getValueByIndex(index + direction)
        : checkValue(addStep(value, direction * step), min, max);
    },
    [getValueByIndex, max, min, step]
  );

  const getValueByPosition = useCallback(
    (event: React.MouseEvent | React.TouchEvent) => {
      const bar = getOffset(barRef.current);
      if (!bar || !count) {
        return min;
      }

      const { pageX, pageY } = getPosition(event);
      const size = vertical ? bar.height : bar.width;
      const offset = vertical ? bar.top + bar.height - pageY : pageX - bar.left;
      const distance = rtl && !vertical ? bar.width - offset : offset;
      const index = size ? Math.round((distance * count) / size) : 0;

      return getValueByIndex(index);
    },
    [count, getValueByIndex, min, rtl, vertical]
  );

  return {
    barRef,
    count,
    max,
    nativeStep,
    getValueByInput,
    getValueByPosition,
    getValueByStep
  } as const;
}
