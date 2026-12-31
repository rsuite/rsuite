import { useCallback, useMemo, useRef } from 'react';
import getOffset from 'dom-lib/getOffset';
import { addStep, getPosition, getStepRange } from './utils';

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
      const index = size ? Math.round(distance / (size / count)) : 0;

      return addStep(min, step, index);
    },
    [count, min, rtl, step, vertical]
  );

  return { barRef, count, max, getValueByPosition };
}
