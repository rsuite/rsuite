import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import Slider from '../Slider';
import CustomProvider from '../../CustomProvider';
import RangeSlider from '../../RangeSlider';

describe.each(['Slider', 'RangeSlider'])('%s step precision', name => {
  it.each([
    { min: 0, max: 0.3, step: 0.1, count: 3, last: 0.3 },
    { min: -0.3, max: 0, step: 0.1, count: 3, last: 0 },
    { min: -0.6, max: -0.25, step: 0.1, count: 3, last: -0.3 },
    { min: 0, max: 0.299999999999, step: 0.1, count: 2, last: 0.2 },
    { min: 6e-11, max: 1.1, step: 0.125, count: 8, last: 1.00000000006 }
  ])('uses the last full step from $min to $max by $step', ({ min, max, step, count, last }) => {
    const onChange = vi.fn();
    const props = { min, max, step, graduated: true, onChange };
    const { container } = render(
      name === 'Slider' ? (
        <Slider {...props} defaultValue={min} />
      ) : (
        <RangeSlider {...props} defaultValue={[min, min]} />
      )
    );
    const inputs = screen.getAllByRole('slider');
    const expected = name === 'Slider' ? last : [min, last];
    expect(container.querySelectorAll('.rs-slider-tick')).toHaveLength(count);
    inputs.forEach(input => {
      expect(input).to.have.attr('max', String(last));
      expect(input).to.have.attr('aria-valuemax', String(last));
    });

    fireEvent.keyDown(inputs[inputs.length - 1], { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith(expected, expect.anything());
    fireEvent.keyDown(inputs[inputs.length - 1], { key: 'Home' });

    const bar = container.querySelector('.rs-slider-bar')!;
    vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 10));
    fireEvent.click(bar, { clientX: 100 });
    expect(onChange).toHaveBeenLastCalledWith(expected, expect.anything());
  });

  it('keeps tiny steps in the graduated labels', () => {
    const props = { min: 1e-11, max: 4e-11, step: 1e-11, graduated: true, renderMark: String };
    const { container } = render(
      name === 'Slider' ? <Slider {...props} /> : <RangeSlider {...props} />
    );
    const marks = container.querySelectorAll('.rs-slider-mark-content');
    expect(Array.from(marks, mark => mark.textContent)).toEqual([
      '1e-11',
      '2e-11',
      '3e-11',
      '4e-11'
    ]);
  });

  it.each([false, true])('selects the first tick in RTL (vertical=%s)', vertical => {
    const props = { min: 1, max: 1.00000000003, step: 1e-11, vertical, graduated: true };
    const { container } = render(
      <CustomProvider rtl>
        {name === 'Slider' ? (
          <Slider {...props} />
        ) : (
          <RangeSlider {...props} defaultValue={[props.min, props.max]} />
        )}
      </CustomProvider>
    );
    const bar = container.querySelector('.rs-slider-bar')!;
    vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 20, 300, 300));
    fireEvent.click(bar, vertical ? { clientY: 220 } : { clientX: 210 });

    expect(screen.getAllByRole('slider')[0]).to.have.attr('aria-valuenow', '1.00000000001');
    expect(bar.querySelectorAll('.rs-slider-tick')[1]).to.have.attr('data-active', 'true');
  });

  it('matches keyboard steps on click and drag with a tiny step', () => {
    const onChange = vi.fn();
    const onChangeCommitted = vi.fn();
    const props = { min: 0, max: 1e-8, step: 1e-11, onChange, onChangeCommitted };
    const { container } = render(
      name === 'Slider' ? (
        <Slider {...props} />
      ) : (
        <RangeSlider {...props} defaultValue={[0, 1e-8]} />
      )
    );
    const bar = container.querySelector('.rs-slider-bar')!;
    vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1000, 10));
    const input = screen.getAllByRole('slider')[0];
    const first = name === 'Slider' ? 1e-11 : [1e-11, 1e-8];
    const second = name === 'Slider' ? 2e-11 : [2e-11, 1e-8];

    fireEvent.keyDown(input, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(first, expect.anything());
    fireEvent.keyDown(input, { key: 'Home' });
    fireEvent.click(bar, { clientX: 1 });
    expect(onChange).toHaveBeenLastCalledWith(first, expect.anything());
    expect(onChangeCommitted).toHaveBeenLastCalledWith(first, expect.anything());
    expect(input).to.have.attr('aria-valuenow', '1e-11');

    fireEvent.mouseDown(screen.getAllByTestId('slider-handle')[0], { clientX: 1 });
    fireEvent.mouseMove(document.body, { clientX: 2 });
    fireEvent.mouseUp(document.body, { clientX: 2 });
    expect(onChange).toHaveBeenLastCalledWith(second, expect.anything());
    expect(onChangeCommitted).toHaveBeenLastCalledWith(second, expect.anything());
  });
});
