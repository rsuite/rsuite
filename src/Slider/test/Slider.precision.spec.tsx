import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import Slider from '../Slider';
import CustomProvider from '../../CustomProvider';
import RangeSlider from '../../RangeSlider';

describe.each(['Slider', 'RangeSlider'])('%s step precision', name => {
  it.each([
    { min: 0, max: 0.3, step: 0.1, count: 3, last: 0.3 },
    { min: -0.7, max: 0.3, step: 1 / 7, count: 7, last: 0.3 },
    { min: 0, max: 3.1, step: 3.1 / 3, count: 3, last: 3.1 },
    { min: -0.1, max: 0.2, step: 0.2 - -0.1, count: 1, last: 0.2 },
    { min: -0.9, max: 0.1, step: 1 / 7, count: 7, last: 0.1 },
    { min: 0, max: 0.9, step: 0.9 / 7, count: 7, last: 0.9 },
    { min: 1, max: 1.0000000000000018, step: 1e-15, count: 1, last: 1.000000000000001 },
    { min: 0, max: 2.9e-18, step: 1e-18, count: 2, last: 2e-18 },
    { min: -0.3, max: 0, step: 0.1, count: 3, last: 0 },
    { min: -0.6, max: -0.25, step: 0.1, count: 3, last: -0.3 },
    { min: 0, max: 0.299999999999, step: 0.1, count: 2, last: 0.2 },
    { min: 6e-11, max: 1.1, step: 0.125, count: 8, last: 1.00000000006 }
  ])('uses the last full step from $min to $max by $step', ({ min, max, step, count, last }) => {
    const onChange = vi.fn();
    const onChangeCommitted = vi.fn();
    const props = {
      min,
      max,
      step,
      graduated: true,
      renderMark: String,
      onChange,
      onChangeCommitted
    };
    const { container } = render(
      name === 'Slider' ? (
        <Slider {...props} defaultValue={min} />
      ) : (
        <RangeSlider {...props} defaultValue={[min, min]} />
      )
    );
    const inputs = screen.getAllByRole('slider');
    const input = inputs[inputs.length - 1];
    const expected = name === 'Slider' ? last : [min, last];
    expect(container.querySelectorAll('.rs-slider-tick')).toHaveLength(count);
    expect(container.querySelector('.rs-slider-mark-last')).to.have.text(String(last));
    inputs.forEach(input => {
      expect(input).to.have.attr('max', String(last));
      expect(input).to.have.attr('aria-valuemax', String(last));
    });

    fireEvent.keyDown(input, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith(expected, expect.anything());
    fireEvent.keyDown(input, { key: 'Home' });

    const bar = container.querySelector('.rs-slider-bar')!;
    vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 10));
    fireEvent.click(bar, { clientX: 100 });
    expect(onChange).toHaveBeenLastCalledWith(expected, expect.anything());
    expect(onChangeCommitted).toHaveBeenLastCalledWith(expected, expect.anything());

    for (let i = 0; i < count; i++) {
      fireEvent.keyDown(input, { key: 'ArrowLeft' });
    }
    expect(input).to.have.attr('aria-valuenow', String(min));

    for (let i = 0; i < count; i++) {
      fireEvent.keyDown(input, { key: 'ArrowRight' });
    }
    expect(input).to.have.attr('aria-valuenow', String(last));
    // Native range inputs can serialize to 15 significant digits.
    expect((input as HTMLInputElement).valueAsNumber.toPrecision(15)).toBe(last.toPrecision(15));
    expect(onChange).toHaveBeenLastCalledWith(expected, expect.anything());
  });

  it('snaps native input changes to computed steps', () => {
    const props = { min: 0, max: 3.1, step: 3.1 / 3 };
    render(
      name === 'Slider' ? (
        <Slider {...props} defaultValue={0} />
      ) : (
        <RangeSlider {...props} defaultValue={[0, 0]} />
      )
    );
    const inputs = screen.getAllByRole('slider');
    const input = inputs[inputs.length - 1];
    fireEvent.change(input, { target: { value: '2.9' } });
    expect(input).to.have.value('3.1');
    expect(input).to.have.attr('aria-valuenow', '3.1');
  });

  it('rounds a halfway click up and commits the exact endpoint on drag', () => {
    const onChangeCommitted = vi.fn();
    const props = { min: -0.9, max: 0.1, step: 1 / 7, onChangeCommitted };
    const { container } = render(
      name === 'Slider' ? (
        <Slider {...props} defaultValue={props.min} />
      ) : (
        <RangeSlider {...props} defaultValue={[props.min, props.min]} />
      )
    );
    const bar = container.querySelector('.rs-slider-bar')!;
    vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 144, 10));
    const inputs = screen.getAllByRole('slider');
    const input = inputs[inputs.length - 1];

    fireEvent.click(bar, { clientX: 72 });
    expect(input).to.have.attr('aria-valuenow', String(props.min + 4 * props.step));

    fireEvent.mouseDown(input.parentElement!, { clientX: 72 });
    fireEvent.mouseMove(document.body, { clientX: 144 });
    fireEvent.mouseUp(document.body, { clientX: 144 });
    expect(input).to.have.attr('aria-valuenow', '0.1');
    const expected = name === 'Slider' ? props.max : [props.min, props.max];
    expect(onChangeCommitted).toHaveBeenLastCalledWith(expected, expect.anything());
  });

  it('preserves an initial offset between ticks on keyboard steps', () => {
    render(
      name === 'Slider' ? (
        <Slider defaultValue={0.15} step={0.2} />
      ) : (
        <RangeSlider defaultValue={[0.15, 1]} step={0.2} />
      )
    );
    const input = screen.getAllByRole('slider')[0];
    fireEvent.keyDown(input, { key: 'ArrowRight' });
    expect(input).to.have.attr('aria-valuenow', '0.35');
    fireEvent.keyDown(input, { key: 'ArrowLeft' });
    expect(input).to.have.attr('aria-valuenow', '0.15');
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
    // A previous drag can scroll the viewport when the native input gains focus.
    window.scrollTo(0, 0);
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
