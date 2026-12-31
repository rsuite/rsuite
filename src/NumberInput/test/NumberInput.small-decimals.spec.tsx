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

  it('steps by a value that JavaScript writes with an exponent', () => {
    const onChange = vi.fn();
    render(<NumberInput defaultValue={0} step={0.0000001} onChange={onChange} />);
    const input = screen.getByRole('textbox');

    for (const expected of ['0.0000001', '0.0000002', '0.0000003']) {
      fireEvent.keyDown(input, { key: 'ArrowUp' });
      expect(onChange).toHaveBeenLastCalledWith(expected, expect.any(Object));
      expect(input).to.have.value(expected);
    }

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).to.have.value('0.0000002');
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
});
