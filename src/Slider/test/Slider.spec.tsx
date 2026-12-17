import React from 'react';
import Slider from '../Slider';
import CustomProvider from '../../CustomProvider';
import { describe, expect, it, vi } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import { testStandardProps } from '@test/cases';
import { getStyle } from '@test/utils';

describe('Slider', () => {
  testStandardProps(<Slider />);

  it('Should render a Slider', () => {
    const { container } = render(<Slider />);
    expect(container.firstChild).to.have.class('rs-slider');
  });

  it('Should have a progress ', () => {
    render(<Slider progress defaultValue={50} />);

    expect(getStyle(screen.getByTestId('slider-progress-bar'))).to.have.property('width', '50%');
  });

  it('Should output the scale', () => {
    const { rerender } = render(<Slider step={10} max={100} graduated />);

    expect(screen.getByTestId('slider-bar').querySelectorAll('li')).to.have.length(10);

    rerender(<Slider min={10} step={10} max={100} graduated />);

    expect(screen.getByTestId('slider-bar').querySelectorAll('li')).to.have.length(9);
  });

  it('Should be displayed vertically', () => {
    const { container } = render(<Slider vertical />);
    expect(container.firstChild).to.have.attr('data-direction', 'vertical');
    expect(screen.getByRole('slider')).to.have.attr('aria-orientation', 'vertical');
  });

  it('Should be disabled', () => {
    const onChange = vi.fn();
    const onChangeCommitted = vi.fn();
    const { container } = render(
      <Slider disabled onChange={onChange} onChangeCommitted={onChangeCommitted} />
    );

    expect(container.firstChild).to.have.attr('data-disabled', 'true');
    expect(screen.getByRole('slider')).to.have.attr('aria-disabled', 'true');

    fireEvent.click(screen.getByTestId('slider-bar'));

    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeCommitted).not.toHaveBeenCalled();
  });

  it('Should be readOnly', () => {
    const onChange = vi.fn();
    const onChangeCommitted = vi.fn();
    const { container } = render(
      <Slider readOnly onChange={onChange} onChangeCommitted={onChangeCommitted} />
    );

    expect(container.firstChild).to.have.attr('data-readonly', 'true');
    expect(screen.getByRole('slider')).to.have.attr('readonly');

    fireEvent.click(screen.getByTestId('slider-bar'));

    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeCommitted).not.toHaveBeenCalled();
  });

  it.each(['disabled', 'readOnly'] as const)(
    'Should ignore keyboard value changes while %s and allow changes when unlocked',
    lockedProp => {
      const onChange = vi.fn();
      const { rerender } = render(
        <Slider defaultValue={10} onChange={onChange} {...{ [lockedProp]: true }} />
      );
      const handle = screen.getByTestId('slider-handle');
      const input = screen.getByRole('slider');

      ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'Home', 'End'].forEach(key => {
        fireEvent.keyDown(handle, { key });

        expect(input).to.have.value('10');
        expect(input).to.have.attr('aria-valuenow', '10');
        expect(onChange).not.toHaveBeenCalled();
      });

      rerender(<Slider defaultValue={10} onChange={onChange} />);
      fireEvent.keyDown(handle, { key: 'ArrowRight' });

      expect(input).to.have.value('11');
      expect(onChange).toHaveBeenCalledWith(11, expect.any(Object));
    }
  );

  it('Should custom render mark', () => {
    render(
      <Slider
        progress
        min={0}
        max={2}
        graduated
        renderMark={mark => {
          return mark == 0 ? 'Single' : mark;
        }}
      />
    );

    const marks = screen.getByTestId('slider-bar').querySelectorAll('.rs-slider-mark-content');

    expect(marks[0]).to.have.text('Single');
    expect(marks[1]).to.have.text('1');
    expect(marks[2]).to.have.text('2');
  });

  it('Should render custom title', () => {
    render(<Slider tooltip={false} handleTitle={'test'} />);

    expect(screen.getByText('test')).to.have.class('rs-slider-handle');
  });

  it('Should apply the specified size', () => {
    const { container, rerender } = render(<Slider size="lg" />);

    expect(container.firstChild).to.have.attr('data-size', 'lg');

    rerender(<Slider size="md" />);
    expect(container.firstChild).to.have.attr('data-size', 'md');

    rerender(<Slider size="sm" />);
    expect(container.firstChild).to.have.attr('data-size', 'sm');

    rerender(<Slider size="xs" />);
    expect(container.firstChild).to.have.attr('data-size', 'xs');
  });

  it('Should render custom marks', () => {
    const marks = [
      { value: 0, label: 'Start' },
      { value: 50, label: 'Middle' },
      { value: 100, label: 'End' }
    ];

    render(<Slider marks={marks} graduated />);

    const markElements = screen
      .getByTestId('slider-bar')
      .querySelectorAll('.rs-slider-mark-content');

    expect(markElements).to.have.length(3);
    expect(markElements[0]).to.have.text('Start');
    expect(markElements[1]).to.have.text('Middle');
    expect(markElements[2]).to.have.text('End');
  });

  it('Should handle keyboard operations', () => {
    render(<Slider defaultValue={10} />);

    const handle = screen.getByTestId('slider-handle');
    const input = screen.getByRole('slider');

    expect(input).to.value('10');
    expect(input).to.have.attr('aria-valuenow', '10');

    fireEvent.keyDown(handle, { key: 'ArrowUp' });

    expect(input).to.value('11');
    expect(input).to.have.attr('aria-valuenow', '11');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(input).to.value('12');
    expect(input).to.have.attr('aria-valuenow', '12');

    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    expect(input).to.value('11');
    expect(input).to.have.attr('aria-valuenow', '11');

    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(input).to.value('10');
    expect(input).to.have.attr('aria-valuenow', '10');

    fireEvent.keyDown(handle, { key: 'Home' });
    expect(input).to.value('0');
    expect(input).to.have.attr('aria-valuenow', '0');

    fireEvent.keyDown(handle, { key: 'End' });
    expect(input).to.value('100');
    expect(input).to.have.attr('aria-valuenow', '100');
  });

  it('Should not add floating-point noise when stepping with the keyboard', () => {
    const onChange = vi.fn();
    render(<Slider defaultValue={0.2} max={1} step={0.1} onChange={onChange} />);
    const handle = screen.getByTestId('slider-handle');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(0.3, expect.any(Object));
    expect(screen.getByRole('slider')).to.have.attr('aria-valuenow', '0.3');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(0.4, expect.any(Object));

    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith(0.1, expect.any(Object));
  });

  it('Should keep the precision of a tiny step when stepping with the keyboard', () => {
    const onChange = vi.fn();
    render(<Slider defaultValue={1e-11} max={1e-8} step={1e-11} onChange={onChange} />);
    const handle = screen.getByTestId('slider-handle');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(2e-11, expect.any(Object));

    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith(1e-11, expect.any(Object));
  });

  it('Should not add floating-point noise when adding min to a clicked value', () => {
    const onChange = vi.fn();
    render(<Slider min={0.1} max={1.1} step={0.1} onChange={onChange} />);
    const bar = screen.getByTestId('slider-bar');
    vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      left: 0,
      width: 100,
      height: 10
    } as DOMRect);

    fireEvent.click(bar, { clientX: 20 });

    expect(onChange).toHaveBeenCalledWith(0.3, expect.any(Object));
  });

  it('Should keep the precision of min when adding it to a clicked value', () => {
    const onChange = vi.fn();
    render(<Slider min={6e-11} max={1.1} step={0.125} onChange={onChange} />);
    const bar = screen.getByTestId('slider-bar');
    vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      left: 0,
      width: 100,
      height: 10
    } as DOMRect);

    fireEvent.click(bar, { clientX: 0 });
    expect(onChange).toHaveBeenLastCalledWith(6e-11, expect.any(Object));

    fireEvent.click(bar, { clientX: 25 });
    expect(onChange).toHaveBeenLastCalledWith(0.25000000006, expect.any(Object));
  });

  it('Should reverse horizontal keyboard direction in RTL', () => {
    render(
      <CustomProvider rtl>
        <Slider defaultValue={10} />
      </CustomProvider>
    );
    const handle = screen.getByTestId('slider-handle');

    fireEvent.keyDown(handle, { key: 'ArrowLeft' });
    expect(screen.getByRole('slider')).to.have.value('11');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(screen.getByRole('slider')).to.have.value('10');
  });

  it('Should call `onChangeCommitted` callback', () => {
    const onChangeCommitted = vi.fn();
    const mousemoveEvent = new MouseEvent('mousemove', { bubbles: true });
    const mouseupEvent = new MouseEvent('mouseup', { bubbles: true });
    render(<Slider onChangeCommitted={onChangeCommitted} />);

    const handle = screen.getByTestId('slider-handle');
    fireEvent.mouseDown(handle);
    handle.dispatchEvent(mousemoveEvent);

    expect(handle).to.have.class('active');
    handle.dispatchEvent(mouseupEvent);

    expect(onChangeCommitted).toHaveBeenCalledTimes(1);
  });

  it('Should call `onChangeCommitted` callback when click bar', () => {
    const onChangeCommitted = vi.fn();
    render(<Slider onChangeCommitted={onChangeCommitted} />);

    fireEvent.click(screen.getByTestId('slider-bar'));

    expect(onChangeCommitted).toHaveBeenCalledTimes(1);
    expect(onChangeCommitted).toHaveBeenCalledWith(expect.any(Number), expect.any(Object));
  });

  it('Should call `onChange` callback', () => {
    const onChange = vi.fn();
    render(<Slider onChange={onChange} />);

    fireEvent.click(screen.getByTestId('slider-bar'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.any(Number), expect.any(Object));
  });

  it('Should output an `input` stored value', () => {
    render(<Slider min={10} max={100} value={20} />);

    const slider = screen.getByRole('slider');
    expect(slider).to.have.value('20');
    expect(slider).to.have.attr('aria-valuenow', '20');
    expect(slider).to.have.attr('aria-valuemax', '100');
    expect(slider).to.have.attr('aria-valuemin', '10');
    expect(slider).to.have.attr('aria-orientation', 'horizontal');
  });

  describe('Plain text', () => {
    it('Should render input value', () => {
      render(<Slider value={1} plaintext />);

      expect(screen.getByText('1')).to.have.class('rs-plaintext');
    });

    it('Should render "Not selected" if value is empty', () => {
      render(<Slider value={null as any} plaintext />);

      expect(screen.getByText('Not selected')).to.have.class('rs-plaintext');
    });
  });
});
