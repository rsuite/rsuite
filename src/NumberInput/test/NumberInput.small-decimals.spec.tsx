import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import NumberInput from '../NumberInput';

describe('NumberInput small decimals', () => {
  it('keeps a typed value in decimal notation on blur', () => {
    const onChange = vi.fn();
    render(<NumberInput onChange={onChange} />);
    const input = screen.getByRole('textbox');

    act(() => input.focus());
    fireEvent.change(input, { target: { value: '0.00000015' } });
    act(() => input.blur());

    expect(input).to.have.value('0.00000015');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('0.00000015', expect.any(Object));

    // The value can still be edited
    act(() => input.focus());
    fireEvent.change(input, { target: { value: '0.000000152' } });
    expect(input).to.have.value('0.000000152');
  });

  it.each([
    { step: 1e-7, prefix: '0.000000' },
    { step: 1e-101, prefix: `0.${'0'.repeat(100)}` }
  ])('steps repeatedly by $step without losing precision', ({ step, prefix }) => {
    const onChange = vi.fn();
    render(<NumberInput defaultValue={0} step={step} onChange={onChange} />);
    const input = screen.getByRole('textbox');

    for (const digit of [1, 2, 3]) {
      fireEvent.keyDown(input, { key: 'ArrowUp' });
      expect(onChange).toHaveBeenLastCalledWith(prefix + digit, expect.any(Object));
      expect(input).to.have.value(prefix + digit);
    }

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).to.have.value(prefix + '2');
  });

  it('rounds a tiny difference just below a power of ten', () => {
    render(<NumberInput defaultValue={4e-101} step={3e-101} />);

    fireEvent.click(screen.getByRole('button', { name: 'Decrement' }));
    expect(screen.getByRole('textbox')).to.have.value(`0.${'0'.repeat(100)}1`);
  });

  it('preserves more than 100 decimal places with a custom separator on blur', () => {
    render(<NumberInput defaultValue={-1.25e-100} decimalSeparator="," />);
    const input = screen.getByRole('textbox');
    const expected = `-0,${'0'.repeat(99)}125`;

    expect(input).to.have.value(expected);
    act(() => input.focus());
    act(() => input.blur());
    expect(input).to.have.value(expected);
  });

  it('keeps the decimals of a small value when the step is larger', () => {
    render(<NumberInput defaultValue={0.00000015} step={1} />);
    const input = screen.getByRole('textbox');

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input).to.have.value('1.00000015');
  });

  it('uses a small bound in decimal notation', () => {
    render(<NumberInput defaultValue={1} min={0.0000001} />);
    const input = screen.getByRole('textbox');

    fireEvent.keyDown(input, { key: 'Home' });
    expect(input).to.have.value('0.0000001');
  });

  it('renders a small number in decimal notation with the custom separator', () => {
    const { rerender } = render(<NumberInput value={0.0000001} />);
    expect(screen.getByRole('textbox')).to.have.value('0.0000001');

    rerender(<NumberInput value={-0.00000025} decimalSeparator="," />);
    expect(screen.getByRole('textbox')).to.have.value('-0,00000025');
  });

  it('passes the original number to the formatter and expands it only while editing', () => {
    const formatter = vi.fn(() => 'formatted');
    render(<NumberInput value={1e-7} formatter={formatter} />);
    const input = screen.getByRole('textbox');

    expect(formatter).toHaveBeenCalledWith(1e-7);
    expect(input).to.have.value('formatted');
    act(() => input.focus());
    expect(input).to.have.value('0.0000001');
    act(() => input.blur());
    expect(input).to.have.value('formatted');
  });

  it('preserves the original notation of string props', () => {
    const { rerender } = render(<NumberInput value="1e-7" />);
    expect(screen.getByRole('textbox')).to.have.value('1e-7');

    rerender(<NumberInput value="0.00000010" />);
    expect(screen.getByRole('textbox')).to.have.value('0.00000010');
  });
});
