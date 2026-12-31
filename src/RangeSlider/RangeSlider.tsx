import React, { useMemo, useCallback } from 'react';
import useSlider from '../Slider/useSlider';
import ProgressBar from '../Slider/ProgressBar';
import useRangeHandleOrder from './useRangeHandleOrder';
import Handle, { HandleProps } from '../Slider/Handle';
import Graduated from '../Slider/Graduated';
import Plaintext from '@/internals/Plaintext';
import Box from '@/internals/Box';
import { forwardRef } from '@/internals/utils';
import { useStyles, useCustom, useControlled, useEventCallback } from '@/internals/hooks';
import { checkValue } from '../Slider/utils';
import type { SliderProps } from '../Slider';

export type Range = [number, number];
export type RangeSliderProps = SliderProps<Range> & {
  /**
   * Add constraint to validate before onChange is dispatched
   */
  constraint?: (range: Range) => boolean;
};

type HandleKey = 'start' | 'end';

interface HandleDataset extends DOMStringMap {
  key: HandleKey;
  range: string;
}

const defaultDefaultValue: Range = [0, 0];

/**
 * The `RangeSlider` component is used to select a range from a given numerical range.
 * @see https://rsuitejs.com/components/slider/
 */
const RangeSlider = forwardRef<'div', RangeSliderProps>((props, ref) => {
  const { propsWithDefaults } = useCustom('RangeSlider', props);
  const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-valuetext': ariaValuetext,
    as,
    barClassName,
    className,
    classPrefix = 'slider',
    constraint,
    defaultValue = defaultDefaultValue,
    disabled,
    graduated,
    progress = true,
    keepTooltipOpen = false,
    vertical,
    readOnly,
    min = 0,
    max: maxProp = 100,
    step = 1,
    size = 'sm',
    value: valueProp,
    handleClassName,
    handleStyle,
    handleTitle,
    tooltip = true,
    marks,
    plaintext,
    placeholder,
    getAriaValueText,
    renderTooltip,
    renderMark,
    onChange,
    onChangeCommitted,
    ...rest
  } = propsWithDefaults;

  const { merge, withPrefix, prefix } = useStyles(classPrefix);
  const { rtl } = useCustom('RangeSlider');
  const classes = merge(className, withPrefix());

  const { barRef, count, max, nativeStep, getValueByInput, getValueByPosition, getValueByStep } =
    useSlider({
      min,
      max: maxProp,
      step,
      vertical,
      rtl
    });

  /**
   * Returns a valid value that does not exceed the specified range of values.
   */
  const getValidValue = useCallback<
    <T extends Range | undefined>(value: T) => T extends undefined ? undefined : Range
  >(
    (value): any => {
      if (typeof value === 'undefined') {
        return;
      }

      return [checkValue(value[0], min, max), checkValue(value[1], min, max)];
    },
    [max, min]
  );

  const [value, setValue] = useControlled(getValidValue(valueProp), getValidValue(defaultValue));
  const { handleOrder, prepareChange } = useRangeHandleOrder(value);

  const getRangeValue = useCallback(
    (value: Range, key: string, event: React.MouseEvent | React.TouchEvent): Range => {
      // Get the corresponding value according to the cursor position
      const v = getValueByPosition(event);

      // Judge the handle key and put the corresponding value at the start or end.
      if (key === 'start') {
        return [v, value[1]];
      } else if (key === 'end') {
        return [value[0], v];
      }
      return value;
    },
    [getValueByPosition]
  );

  const getNextValue = useCallback(
    (event: React.MouseEvent | React.TouchEvent, dataset: HandleDataset) => {
      const { key: eventKey, range } = dataset;
      const value = range.split(',').map(i => +i) as Range;
      const nextValue = getValidValue(getRangeValue(value, eventKey, event));

      return nextValue.sort((a, b) => a - b) as Range;
    },
    [getRangeValue, getValidValue]
  );

  /**
   * Whether a range is valid against given constraint (if any)
   * Should check before every `setValue` calls
   */
  const isRangeMatchingConstraint = useCallback(
    (range: Range) => {
      // If no constraint is defined, any range is valid
      if (!constraint) return true;

      return constraint(range);
    },
    [constraint]
  );

  const setRangeValue = useEventCallback((nextValue: Range, valueIndex?: 0 | 1) => {
    if (!isRangeMatchingConstraint(nextValue)) {
      return false;
    }

    prepareChange(nextValue, valueIndex);
    setValue(nextValue);
    return true;
  });

  /**
   * Callback function that is fired when the mousemove is triggered
   */
  const handleDragMove = useEventCallback(
    (event: React.MouseEvent | React.TouchEvent, dataset: HandleDataset) => {
      if (disabled || readOnly) {
        return;
      }

      const nextValue = getNextValue(event, dataset);

      if (setRangeValue(nextValue, dataset.key === 'start' ? 0 : 1)) {
        onChange?.(nextValue, event);
      }
    }
  );

  /**
   * Callback function that is fired when the mouseup is triggered
   */
  const handleChangeCommitted = useEventCallback(
    (event: React.MouseEvent, dataset?: DOMStringMap) => {
      if (disabled || readOnly) {
        return;
      }

      const nextValue = getNextValue(event, dataset as HandleDataset);

      if (setRangeValue(nextValue, dataset?.key === 'start' ? 0 : 1)) {
        onChangeCommitted?.(nextValue, event);
      }
    }
  );

  const handleKeyDown = useEventCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || readOnly) {
      return;
    }

    const { key } = event.currentTarget.dataset;
    const nextValue: Range = [...value];
    const increaseKey = rtl ? 'ArrowLeft' : 'ArrowRight';
    const decreaseKey = rtl ? 'ArrowRight' : 'ArrowLeft';
    const valueIndex = key === 'start' ? 0 : 1;

    switch (event.key) {
      case 'Home':
        nextValue[valueIndex] = min;

        break;
      case 'End':
        nextValue[valueIndex] = max;
        break;
      case increaseKey:
      case 'ArrowUp':
        nextValue[valueIndex] = getValueByStep(value[valueIndex], 1);
        break;

      case decreaseKey:
      case 'ArrowDown':
        nextValue[valueIndex] = getValueByStep(value[valueIndex], -1);
        break;
      default:
        return;
    }

    // When the start value is greater than the end value, let the handle and value switch positions.
    nextValue.sort((a, b) => a - b);

    // Prevent scroll of the page
    event.preventDefault();

    if (setRangeValue(nextValue, valueIndex)) {
      onChange?.(nextValue, event);
    }
  });

  const handleInputChange = useEventCallback(
    (event: React.ChangeEvent<HTMLInputElement>, key: HandleKey) => {
      if (disabled || readOnly) {
        return;
      }

      const nextValue: Range = [...value];
      const valueIndex = key === 'start' ? 0 : 1;
      nextValue[valueIndex] = getValueByInput(event.currentTarget.valueAsNumber);
      nextValue.sort((a, b) => a - b);

      if (setRangeValue(nextValue, valueIndex)) {
        onChange?.(nextValue, event);
      }
    }
  );

  const handleBarClick = useEventCallback((event: React.MouseEvent) => {
    if (disabled || readOnly) {
      return;
    }

    let [start, end] = value;
    const v = getValueByPosition(event);

    // Judging that the current click value is closer to the values of `start` and `end`.
    if (Math.abs(start - v) < Math.abs(end - v)) {
      start = v;
    } else {
      end = v;
    }

    const nextValue = getValidValue([start, end].sort((a, b) => a - b) as Range);

    if (setRangeValue(nextValue)) {
      onChange?.(nextValue, event);
      onChangeCommitted?.(nextValue, event);
    }
  });

  const handleProps = useMemo(
    () => [
      {
        value: value[0],
        'data-key': 'start',
        onInputChange: (event: React.ChangeEvent<HTMLInputElement>) =>
          handleInputChange(event, 'start'),
        'aria-valuenow': value[0],
        'aria-valuetext': getAriaValueText ? getAriaValueText(value[0], 'start') : ariaValuetext,
        position: ((value[0] - min) / (max - min)) * 100
      },
      {
        value: value[1],
        'data-key': 'end',
        onInputChange: (event: React.ChangeEvent<HTMLInputElement>) =>
          handleInputChange(event, 'end'),
        'aria-valuenow': value[1],
        'aria-valuetext': getAriaValueText ? getAriaValueText(value[1], 'end') : ariaValuetext,
        position: ((value[1] - min) / (max - min)) * 100
      }
    ],
    [ariaValuetext, getAriaValueText, handleInputChange, max, min, value]
  );

  const handleCommonProps: HandleProps = {
    disabled,
    readOnly,
    min,
    max,
    step: nativeStep,
    vertical,
    tooltip,
    className: handleClassName,
    style: handleStyle,
    renderTooltip,
    onDragMove: handleDragMove,
    onDragEnd: handleChangeCommitted,
    onKeyDown: handleKeyDown,
    tabIndex: disabled ? undefined : 0,
    'aria-orientation': vertical ? 'vertical' : 'horizontal',
    'aria-disabled': disabled,
    'aria-readonly': readOnly,
    'aria-valuemax': max,
    'aria-valuemin': min,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    keepTooltipOpen
  };

  if (plaintext) {
    return (
      <Plaintext localeKey="notSelected" ref={ref} placeholder={placeholder}>
        {value && (value[0] || value[1]) ? value.join('~') : null}
      </Plaintext>
    );
  }

  return (
    <Box
      as={as}
      ref={ref}
      className={classes}
      data-size={size}
      data-disabled={disabled}
      data-readonly={readOnly}
      data-graduated={graduated}
      data-direction={vertical ? 'vertical' : 'horizontal'}
      data-with-mark={renderMark ? 'true' : undefined}
      {...rest}
    >
      <div className={merge(barClassName, prefix('bar'))} ref={barRef} onClick={handleBarClick}>
        {progress && (
          <ProgressBar
            vertical={vertical}
            start={((value[0] - min) / (max - min)) * 100}
            end={((value[1] - min) / (max - min)) * 100}
          />
        )}
        {graduated && (
          <Graduated
            step={step}
            min={min}
            max={max}
            count={count}
            value={value}
            marks={marks}
            renderMark={renderMark}
          />
        )}
      </div>
      <Handle data-range={value} {...handleCommonProps} {...handleProps[handleOrder[0]]}>
        {handleTitle}
      </Handle>

      <Handle data-range={value} {...handleCommonProps} {...handleProps[handleOrder[1]]}>
        {handleTitle}
      </Handle>
    </Box>
  );
});

RangeSlider.displayName = 'RangeSlider';

export default RangeSlider;
