import React from 'react';
import { vi, describe, expect, it } from 'vitest';
import Toolbar from '../Toolbar';
import rsEnUS from '@/locales/en_US';
import { render, screen, fireEvent } from '@testing-library/react';
import { testStandardProps } from '@test/cases';

describe('DatePicker - Toolbar', () => {
  testStandardProps(
    <Toolbar
      calendarDate={new Date(2021, 11, 24)}
      className="custom"
      classPrefix="custom-prefix"
      locale={{}}
    />
  );

  it('Should render a div with `rs-picker-toolbar` class', () => {
    const { container } = render(<Toolbar calendarDate={new Date(2021, 11, 24)} locale={{}} />);

    expect(container.firstChild).to.have.tagName('DIV');
    expect(container.firstChild).to.have.class('rs-picker-toolbar');
  });

  it('Should render a custom option', () => {
    render(
      <Toolbar
        calendarDate={new Date(2021, 11, 24)}
        ranges={[
          {
            label: (
              <div className="btn-today" data-testid="today">
                today
              </div>
            ),
            value: new Date(),
            closeOverlay: true
          }
        ]}
        locale={{}}
      />
    );
    expect(screen.getByTestId('today')).to.exist;
  });

  it('Should call `onOk` callback', () => {
    const onOk = vi.fn();
    render(<Toolbar calendarDate={new Date(2021, 11, 24)} onOk={onOk} locale={{ ok: 'OK' }} />);

    fireEvent.click(screen.getByRole('button', { name: /ok/i }));
    expect(onOk).toHaveBeenCalledTimes(1);
  });

  it('Should call `onShortcutClick` callback', () => {
    const onShortcutClick = vi.fn();
    render(
      <Toolbar
        calendarDate={new Date(2021, 11, 24)}
        onShortcutClick={onShortcutClick}
        locale={{
          today: 'Today'
        }}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(onShortcutClick).toHaveBeenCalledTimes(1);
  });

  it('Should not render the ok button', () => {
    render(<Toolbar calendarDate={new Date(2021, 11, 24)} hideOkBtn locale={{ ok: 'OK' }} />);

    expect(screen.queryByRole('button', { name: 'OK' })).to.not.exist;
  });

  it('Should not render any elements', () => {
    const { container } = render(
      <Toolbar calendarDate={new Date(2021, 11, 24)} hideOkBtn ranges={[]} locale={{}} />
    );

    expect(container.querySelector('button')).to.not.exist;
  });

  it('Should be wrap in ranges', () => {
    render(<Toolbar calendarDate={new Date()} locale={{}} />);

    expect(screen.getByTestId('daterange-predefined-bottom')).to.have.attr('data-wrap', 'true');
  });

  it('Should have a style "justify-content: flex-end" when ranges is empty', () => {
    const { container } = render(
      <Toolbar calendarDate={new Date(2021, 11, 24)} ranges={[]} locale={{}} />
    );

    expect(container.firstChild).to.have.style('justify-content', 'flex-end');
  });

  it('Should keep default range shortcuts when calendarDate is an empty array', () => {
    render(<Toolbar calendarDate={[]} locale={rsEnUS.DateRangePicker} />);

    expect(screen.getByRole('button', { name: 'Last 7 Days' })).to.exist;
  });

  it('Should normalize incomplete or invalid range arrays before calling dynamic shortcuts', () => {
    const onComputeRange = vi.fn(() => null);
    const start = new Date(2026, 0, 10);
    const end = new Date(2026, 0, 12);
    const sparse: [Date?, Date?] = [];
    sparse[1] = end;

    const { rerender } = render(
      <Toolbar calendarDate={[]} ranges={[{ label: 'Custom', value: onComputeRange }]} />
    );
    expect(onComputeRange).toHaveBeenCalled();
    expect(onComputeRange).toHaveBeenLastCalledWith(undefined);

    onComputeRange.mockClear();
    rerender(
      <Toolbar calendarDate={[start]} ranges={[{ label: 'Custom', value: onComputeRange }]} />
    );
    expect(onComputeRange).toHaveBeenCalled();
    expect(onComputeRange).toHaveBeenLastCalledWith(undefined);

    onComputeRange.mockClear();
    rerender(
      <Toolbar calendarDate={sparse} ranges={[{ label: 'Custom', value: onComputeRange }]} />
    );
    expect(onComputeRange).toHaveBeenCalled();
    expect(onComputeRange).toHaveBeenLastCalledWith(undefined);

    onComputeRange.mockClear();
    rerender(
      <Toolbar
        calendarDate={[start, undefined]}
        ranges={[{ label: 'Custom', value: onComputeRange }]}
      />
    );
    expect(onComputeRange).toHaveBeenCalled();
    expect(onComputeRange).toHaveBeenLastCalledWith(undefined);

    onComputeRange.mockClear();
    rerender(
      <Toolbar
        calendarDate={[new Date('invalid'), end]}
        ranges={[{ label: 'Custom', value: onComputeRange }]}
      />
    );
    expect(onComputeRange).toHaveBeenCalled();
    expect(onComputeRange).toHaveBeenLastCalledWith(undefined);

    onComputeRange.mockClear();
    rerender(
      <Toolbar
        calendarDate={[start, new Date('invalid')]}
        ranges={[{ label: 'Custom', value: onComputeRange }]}
      />
    );
    expect(onComputeRange).toHaveBeenCalled();
    expect(onComputeRange).toHaveBeenLastCalledWith(undefined);

    onComputeRange.mockClear();
    rerender(
      <Toolbar calendarDate={[start, end]} ranges={[{ label: 'Custom', value: onComputeRange }]} />
    );
    expect(onComputeRange).toHaveBeenCalled();
    expect(onComputeRange).toHaveBeenLastCalledWith([start, end]);

    onComputeRange.mockClear();
    rerender(
      <Toolbar calendarDate={start} ranges={[{ label: 'Custom', value: onComputeRange }]} />
    );
    expect(onComputeRange).toHaveBeenCalled();
    expect(onComputeRange).toHaveBeenLastCalledWith(start);
  });
});
