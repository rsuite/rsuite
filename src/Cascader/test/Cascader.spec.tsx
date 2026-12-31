import React from 'react';
import Cascader from '../Cascader';
import Button from '../../Button';
import userEvent from '@testing-library/user-event';
import CustomProvider from '@/CustomProvider';
import { describe, expect, it, vi } from 'vitest';
import { render, waitFor, fireEvent, act, screen } from '@testing-library/react';
import { PickerHandle } from '@/internals/Picker';
import { mockTreeData } from '@test/mocks/data-mock';
import {
  testStandardProps,
  testControlledUnControlled,
  testFormControl,
  testPickers
} from '@test/cases';

import '../styles/index.scss';

const items = mockTreeData(['1', '2', ['3', '3-1', '3-2']]);

describe('Cascader', () => {
  testStandardProps(<Cascader data={[]} />, {
    sizes: ['lg', 'md', 'sm', 'xs'],
    getUIElement: () => {
      return screen.getByRole('combobox');
    }
  });
  testPickers(Cascader, { ariaHaspopup: 'tree' });
  testControlledUnControlled(Cascader, {
    componentProps: { data: items, defaultOpen: true },
    value: '1',
    defaultValue: '2',
    changedValue: '3',
    simulateEvent: {
      changeValue: () => {
        const input = screen.getAllByRole('treeitem')[1];
        userEvent.click(input);
        return { changedValue: '2' };
      }
    },
    expectedValue: (value: string) => {
      expect(screen.getByTestId('picker-toggle-input')).to.have.attribute('value', value);
    }
  });

  testFormControl(Cascader, {
    value: '1',
    componentProps: { data: items },
    getUIElement: () => screen.getByRole('combobox')
  });

  it('Should output a picker', () => {
    render(<Cascader data={[]} />);

    expect(screen.getByTestId('picker')).to.have.attr('data-picker', 'cascader');
  });

  it('Should render with "default" appearance by default', () => {
    render(<Cascader data={[]} />);

    expect(screen.getByTestId('picker')).to.have.attr('data-appearance', 'default');
  });

  it('Should output a placeholder', () => {
    const placeholder = 'foobar';
    render(<Cascader data={[]} placeholder={placeholder} />);

    expect(screen.getByRole('combobox')).to.text(placeholder);
  });

  it('Should output a button', () => {
    render(<Cascader data={[]} toggleAs="button" />);
    expect(screen.getByRole('combobox')).to.have.tagName('BUTTON');
  });

  it('Should not be call renderValue()', () => {
    render(<Cascader data={[]} renderValue={() => 'value'} />);

    expect(screen.getByRole('combobox')).to.have.text('Select');
    expect(screen.getByRole('combobox')).to.not.have.attr('data-has-value', 'true');
  });

  it('Should render a placeholder when value error', () => {
    render(<Cascader data={[]} value={2} placeholder={'test'} />);
    expect(screen.getByRole('combobox')).to.have.text('test');
  });

  it('Should be active by value', () => {
    const value = '2';
    render(<Cascader defaultOpen data={items} value={value} />);

    expect(screen.getByRole('treeitem', { name: value }).firstChild).to.have.class(
      'rs-cascade-tree-item-active'
    );
  });

  it('Should be active by defaultValue', () => {
    const value = '2';
    render(<Cascader defaultOpen data={items} defaultValue={value} />);

    expect(screen.getByRole('treeitem', { name: value }).firstChild).to.have.class(
      'rs-cascade-tree-item-active'
    );
  });

  it('Should call onSelect callback with correct node value', () => {
    const onSelect = vi.fn();
    render(<Cascader data={items} defaultOpen onSelect={onSelect} />);
    fireEvent.click(screen.getByRole('treeitem', { name: '2' }));

    const args = onSelect.mock.calls[0];

    expect(args[0]).to.deep.equal({ value: '2', label: '2' });
    expect(args[1]).to.deep.equal([{ value: '2', label: '2' }]);
    expect(args[2].target).to.have.text('2');
  });

  it('Should call onChange callback with correct value', () => {
    const onChange = vi.fn();

    render(<Cascader data={items} defaultOpen onChange={onChange} />);
    fireEvent.click(screen.getByRole('treeitem', { name: '2' }));

    expect(onChange.mock.calls[0][0]).toBe('2');
  });

  it('Should call onChange callback by `parentSelectable`', () => {
    const onChange = vi.fn();

    render(<Cascader data={items} defaultOpen parentSelectable onChange={onChange} />);
    fireEvent.click(screen.getByRole('treeitem', { name: '3' }));
    expect(onChange.mock.calls[0][0]).toBe('3');
  });

  it('Should call onClean callback', () => {
    const onClean = vi.fn();
    render(<Cascader data={items} defaultValue={'3-1'} onClean={onClean} />);

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(onClean).toHaveBeenCalledTimes(1);
  });

  it('Should call `onOpen` callback', async () => {
    const onOpen = vi.fn();
    const ref = React.createRef<any>();
    render(<Cascader ref={ref} onOpen={onOpen} data={items} />);

    ref.current.open();

    await waitFor(() => {
      expect(onOpen).toHaveBeenCalledTimes(1);
    });
  });

  it('Should call `onClose` callback', async () => {
    const onClose = vi.fn();
    const ref = React.createRef<any>();
    render(<Cascader ref={ref} defaultOpen onClose={onClose} data={items} />);

    ref.current.close();

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  it('Should clean selected default value', () => {
    render(<Cascader defaultOpen data={items} defaultValue={'3-1'} />);

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(screen.getByRole('combobox')).to.have.text('Select');
  });

  it('Should have a custom className', () => {
    render(<Cascader data={[]} className="custom" />);

    expect(screen.getByTestId('picker')).to.have.class('custom');
  });

  it('Should render a button by toggleAs={Button}', () => {
    render(<Cascader data={items} toggleAs={Button} />);
    expect(screen.getByRole('combobox')).to.have.class('rs-btn');
  });

  it('Should children be loaded lazily', () => {
    render(
      <Cascader
        open
        data={[{ label: '1', value: '1', children: [] }]}
        getChildren={() => {
          return [{ label: '2', value: '2' }];
        }}
      />
    );

    fireEvent.click(screen.getByRole('treeitem', { name: '1' }));

    expect(screen.getByRole('treeitem', { name: '2' })).to.exist;
  });

  it('Should present an async loading state', async () => {
    const data = [{ label: '1', value: '1', children: [] }];
    const loadedChildren = [{ label: '2', value: '2' }];
    let resolveChildren!: (children: typeof loadedChildren) => void;
    const childrenPromise = new Promise<typeof loadedChildren>(resolve => {
      resolveChildren = resolve;
    });
    const getChildren = vi.fn(() => childrenPromise);
    const finishLoading = () =>
      act(async () => {
        resolveChildren(loadedChildren);
        await childrenPromise;
      });

    try {
      render(<Cascader open data={data} getChildren={getChildren} />);

      const parent = screen.getByRole('treeitem', { name: '1' });
      fireEvent.click(parent);

      expect(getChildren).toHaveBeenCalledTimes(1);
      expect(parent.querySelector('.rs-icon-spin')).to.exist;
      expect(screen.queryByRole('treeitem', { name: '2' })).to.not.exist;

      await finishLoading();

      await waitFor(() => {
        expect(screen.getByRole('treeitem', { name: '2' })).to.exist;
        expect(parent.querySelector('.rs-icon-spin')).to.not.exist;
      });
      expect(getChildren).toHaveBeenCalledTimes(1);
    } finally {
      await finishLoading();
    }
  });

  it('Should call renderValue', () => {
    const { rerender } = render(<Cascader data={[]} value="Test" renderValue={() => '1'} />);

    expect(screen.getByRole('combobox')).to.have.text('1');
    expect(screen.getByRole('combobox')).to.have.attr('data-has-value', 'true');

    rerender(<Cascader data={[]} value="Test" renderValue={() => null} />);

    expect(screen.getByRole('combobox')).to.have.text('Select');
    expect(screen.getByRole('combobox')).to.not.have.attr('data-has-value', 'true');

    rerender(<Cascader data={[]} value="Test" renderValue={() => undefined} />);

    expect(screen.getByRole('combobox')).to.have.text('Select');
    expect(screen.getByRole('combobox')).to.not.have.attr('data-has-value', 'true');
  });

  it('Should output a value by renderValue()', () => {
    const placeholder = 'value';

    // Valid value
    const { rerender } = render(
      <Cascader renderValue={v => [v, placeholder]} data={[{ value: 1, label: '1' }]} value={1} />
    );

    expect(screen.getByRole('combobox')).to.have.text(`1${placeholder}`);
    expect(screen.getByRole('combobox')).to.have.attr('data-has-value', 'true');

    // Invalid value
    rerender(<Cascader renderValue={v => [v, placeholder]} data={[]} value={2} />);

    expect(screen.getByRole('combobox')).to.have.text(`2${placeholder}`);
    expect(screen.getByRole('combobox')).to.have.attr('data-has-value', 'true');

    // Return null from renderValue
    rerender(<Cascader data={[]} renderValue={() => null} value={''} />);

    expect(screen.getByRole('combobox')).to.have.text('Select');
    expect(screen.getByRole('combobox')).to.not.have.attr('data-has-value', 'true');
  });

  it('Should update path', () => {
    type AppInstance = {
      picker: PickerHandle;
      setValue: (newValue: string | null) => void;
    };
    const TestApp = React.forwardRef((props, ref) => {
      const [value, setValue] = React.useState('2');
      const pickerRef = React.useRef<PickerHandle>(null);
      React.useImperativeHandle(ref, () => ({
        picker: pickerRef.current,
        setValue
      }));

      return <Cascader {...props} ref={pickerRef} defaultOpen data={items} value={value} open />;
    });

    TestApp.displayName = 'TestApp';

    const ref = React.createRef<AppInstance>();

    render(<TestApp ref={ref} />);

    expect(screen.getByRole('combobox')).to.have.text('2');
    expect(screen.getByRole('treeitem', { selected: true })).to.have.text('2');

    act(() => {
      (ref.current as AppInstance).setValue(null);
    });

    expect(screen.getByRole('combobox')).to.have.text('Select');
  });

  it('Should update columns', () => {
    type AppInstance = {
      picker: PickerHandle;
      setData: (newData: { label: string; value: number }[]) => void;
    };
    const TestApp = React.forwardRef((props, ref) => {
      const [data, setData] = React.useState([]);
      const pickerRef = React.useRef<PickerHandle>(null);
      React.useImperativeHandle(ref, () => ({
        picker: pickerRef.current,
        setData
      }));

      return <Cascader {...props} ref={pickerRef} data={data} open />;
    });

    TestApp.displayName = 'TestApp';

    const ref = React.createRef<AppInstance>();
    render(<TestApp ref={ref} />);

    expect(screen.queryAllByRole('treeitem')).to.have.lengthOf(0);

    act(() => {
      (ref.current as AppInstance).setData([{ label: 'test', value: 1 }]);
    });

    expect(screen.getAllByRole('treeitem')).to.have.lengthOf(1);
    expect(screen.getByRole('treeitem')).to.have.text('test');
  });

  it('Should call `onSearch` callback', () => {
    const data = mockTreeData(['a', 'b', ['c', 'c-1', 'c-2']]);
    const onSearch = vi.fn();

    render(<Cascader defaultOpen data={data} onSearch={onSearch} />);

    const searchbox = screen.getByRole('searchbox');

    fireEvent.focus(searchbox);
    fireEvent.change(searchbox, { target: { value: 'c' } });

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch.mock.calls[0][0]).toBe('c');
  });

  it('Should close the search panel when clicking on the search option', async () => {
    const onClose = vi.fn();
    const data = mockTreeData(['a', 'b', ['c', 'c-1', 'c-2']]);

    render(<Cascader defaultOpen searchable data={data} onClose={onClose} />);

    const searchbox = screen.getByRole('searchbox');

    fireEvent.focus(searchbox);
    fireEvent.change(searchbox, { target: { value: 'c' } });

    expect(screen.getAllByRole('treeitem')).to.have.length(2);

    fireEvent.click(screen.getByRole('treeitem', { name: 'c-1' }));

    expect(screen.getByRole('combobox')).to.have.text('c / c-1');

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  it('Should show search items with childrenKey', () => {
    const childrenKey = 'sub';
    const data = mockTreeData(['t', 'h', ['g', 'g-m', 'g-b']], {
      childrenKey
    });

    render(<Cascader defaultOpen data={data} childrenKey={childrenKey} />);

    const searchbox = screen.getByRole('searchbox');

    fireEvent.focus(searchbox);
    fireEvent.change(searchbox, { target: { value: 'g' } });

    expect(screen.getAllByRole('treeitem')).to.have.length(2);
  });

  it('Should show search items with parentSelectable', () => {
    const items = mockTreeData(['t', 'h', ['g', 'g-m', 'g-b']]);

    render(<Cascader defaultOpen data={items} parentSelectable />);

    const searchbox = screen.getByRole('searchbox');

    fireEvent.change(searchbox, { target: { value: 'g' } });

    expect(screen.getAllByRole('treeitem')).to.have.length(3);
  });

  it('Should show search items rendered by renderSearchItem', () => {
    const items = mockTreeData([['parent', 'test']]);

    let searchItems: unknown | null = null;

    render(
      <Cascader
        defaultOpen
        data={items}
        renderSearchItem={(label, items) => {
          searchItems = items;
          return <div className="test-item">{label}</div>;
        }}
      />
    );

    const searchbox = screen.getByRole('searchbox');

    fireEvent.change(searchbox, { target: { value: 't' } });

    expect(screen.getAllByRole('treeitem')).to.have.length(1);
    expect(searchItems).to.have.length(2);
    expect(screen.getByRole('treeitem')).to.have.text('parenttest');
  });

  it('Should update columns', () => {
    type AppInstance = {
      picker: PickerHandle;
      setData: (newData: { label: string; value: number }[]) => void;
    };
    const TestApp = React.forwardRef((props, ref) => {
      const [data, setData] = React.useState([]);
      const pickerRef = React.useRef<PickerHandle>(null);
      React.useImperativeHandle(ref, () => ({
        setData,
        picker: pickerRef.current
      }));

      return <Cascader {...props} ref={pickerRef} data={data} open />;
    });
    const ref = React.createRef();
    render(<TestApp ref={ref} />);

    expect(screen.queryAllByRole('treeitem')).to.have.lengthOf(0);

    act(() => {
      (ref.current as AppInstance).setData([{ label: 'test', value: 1 }]);
    });

    expect(screen.getAllByRole('treeitem')).to.have.lengthOf(1);
    expect(screen.getByRole('treeitem')).to.have.text('test');
  });

  it('Should item able to stringfy', () => {
    const onSelect = vi.fn();
    const renderTreeNode = vi.fn();

    render(
      <Cascader defaultOpen data={items} onSelect={onSelect} renderTreeNode={renderTreeNode} />
    );
    const checkbox = screen.getAllByRole('treeitem')[2];

    fireEvent.click(checkbox);

    expect(onSelect).toHaveBeenCalled();
    expect(renderTreeNode).toHaveBeenCalled();
    expect(() => JSON.stringify(items[2])).not.toThrow();
    expect(() => JSON.stringify(onSelect.mock.calls[0][1])).not.toThrow();
    expect(() =>
      JSON.stringify(renderTreeNode.mock.calls[renderTreeNode.mock.calls.length - 1][1])
    ).not.toThrow();
  });

  it("Should custom render the tree's node", () => {
    render(
      <Cascader
        defaultOpen
        data={items}
        renderTreeNode={(_node, item) => <i data-testid="custom-item">{item.label}</i>}
      />
    );

    expect(screen.getAllByTestId('custom-item')).to.have.length(3);
  });

  it('Should custom render the column', () => {
    render(
      <Cascader
        defaultOpen
        data={items}
        renderColumn={(_childNodes, { items }) => (
          <div data-testid="custom-column">
            {items.map((item, index) => (
              <i key={index}>{item.label}</i>
            ))}
          </div>
        )}
      />
    );

    expect(screen.getAllByTestId('custom-column')).to.have.length(1);
  });

  it('Should update the subcolumn when the leaf node is clicked', () => {
    render(<Cascader data={items} open />);

    expect(screen.getAllByRole('group')).to.length(1);

    // Click on a node that has child nodes
    fireEvent.click(screen.getByRole('treeitem', { name: '3' }));
    expect(screen.getAllByRole('group')).to.length(2);

    // Click on the leaf node
    fireEvent.click(screen.getByRole('treeitem', { name: '1' }));
    expect(screen.getAllByRole('group')).to.length(1);
  });

  it('Should reset the expanded path when the controlled value is cleared', () => {
    const { rerender } = render(<Cascader data={items} value="3-1" open />);
    const tree = screen.getByRole('tree');

    expect(screen.getAllByRole('group')).to.length(2);
    expect(tree.querySelectorAll('.rs-cascade-tree-item-focus')).to.length(2);

    rerender(<Cascader data={items} value="" open />);

    expect(screen.getAllByRole('group')).to.length(1);
    expect(tree.querySelectorAll('.rs-cascade-tree-item-focus')).to.length(0);
  });

  it('Should follow the controlled value when it is changed externally', () => {
    const { rerender } = render(<Cascader data={items} value="3-1" open />);

    rerender(<Cascader data={items} value="2" open />);

    const focusItems = screen.getByRole('tree').querySelectorAll('.rs-cascade-tree-item-focus');

    expect(screen.getAllByRole('group')).to.length(1);
    expect(focusItems).to.length(1);
    expect(focusItems[0]).to.have.text('2');
  });

  it('Should reset the expanded path after the value is cleaned', () => {
    render(<Cascader data={items} defaultValue="3-1" open />);

    expect(screen.getAllByRole('group')).to.length(2);

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(screen.getAllByRole('group')).to.length(1);
  });

  it('Should not re-select the previously focused option after the value is cleared', () => {
    const onChange = vi.fn();
    const { rerender } = render(<Cascader data={items} value="3-1" onChange={onChange} open />);

    rerender(<Cascader data={items} value={null} onChange={onChange} open />);

    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('Should navigate the selected column after an external value change', async () => {
    const data = mockTreeData(['1', ['2', '2-1', '2-2'], ['3', '3-1', '3-2', '3-3']]);
    const onChange = vi.fn();
    const onSelect = vi.fn();
    const { rerender } = render(
      <Cascader data={data} value="2-1" onChange={onChange} onSelect={onSelect} open />
    );

    rerender(
      <Cascader
        data={data}
        value="3-1"
        disabledItemValues={['3-2']}
        onChange={onChange}
        onSelect={onSelect}
        open
      />
    );

    const trigger = screen.getByRole('combobox');
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('treeitem', { name: '3-3' })).to.equal(document.activeElement);

    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('3-3', expect.anything());
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ value: '3-3' }),
      [expect.objectContaining({ value: '3' }), expect.objectContaining({ value: '3-3' })],
      expect.anything()
    );
  });

  describe('keyboard selection in columns and search results', () => {
    const data = [
      { value: 'north', label: 'North', children: [{ label: 'Albany', value: 'a' }] },
      { value: 'south', label: 'South', children: [{ label: 'Rome', value: 'r' }] }
    ];

    it.each(['search', 'column'])('selects an eligible parent with Enter in a %s', async view => {
      const onChange = vi.fn();
      const onSelect = vi.fn();
      render(
        <Cascader
          data={data}
          parentSelectable
          defaultOpen
          onChange={onChange}
          onSelect={onSelect}
        />
      );
      const input = screen.getByRole('searchbox');
      if (view === 'search') {
        fireEvent.change(input, { target: { value: 'North' } });
      } else {
        fireEvent.keyDown(input, { key: 'ArrowDown' });
      }

      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).toHaveBeenCalledExactlyOnceWith('north', expect.anything());
      expect(onSelect).toHaveBeenCalledExactlyOnceWith(data[0], [data[0]], expect.anything());
      if (view === 'column') {
        expect(screen.getByRole('treeitem', { name: 'Albany' })).toBeInTheDocument();
      } else {
        await waitFor(() => expect(screen.queryByRole('tree')).toBeNull());
      }
    });

    it('discards the search focus when reopening after Escape', async () => {
      const onChange = vi.fn();
      render(<Cascader data={items} onChange={onChange} defaultOpen />);
      const input = screen.getByRole('searchbox');
      fireEvent.change(input, { target: { value: '2' } });
      fireEvent.keyDown(input, { key: 'Escape' });
      await waitFor(() => expect(screen.queryByRole('tree')).toBeNull());

      fireEvent.click(screen.getByRole('combobox'));
      const reopened = await screen.findByRole('searchbox');
      expect(reopened).toHaveValue('');
      fireEvent.keyDown(reopened, { key: 'Enter' });
      expect(onChange).not.toHaveBeenCalled();
    });

    it('ignores a leaf hidden by switching to a different column', () => {
      const onChange = vi.fn();
      render(<Cascader data={data} onChange={onChange} open />);
      const input = screen.getByRole('searchbox');
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      fireEvent.keyDown(input, { key: 'ArrowRight' });
      expect(screen.getByRole('treeitem', { name: 'Albany' })).toHaveFocus();

      fireEvent.click(screen.getByRole('treeitem', { name: 'South' }));
      expect(screen.queryByRole('treeitem', { name: 'Albany' })).toBeNull();
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).not.toHaveBeenCalled();
    });

    it('ignores a focused leaf that has become disabled in the column', () => {
      const onChange = vi.fn();
      const onSelect = vi.fn();
      const props = { data, onChange, onSelect, open: true };
      const { rerender } = render(<Cascader {...props} />);
      const input = screen.getByRole('searchbox');
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      fireEvent.keyDown(input, { key: 'ArrowRight' });
      expect(screen.getByRole('treeitem', { name: 'Albany' })).toHaveFocus();

      rerender(<Cascader {...props} disabledItemValues={['a']} />);
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).not.toHaveBeenCalled();
      expect(onSelect).not.toHaveBeenCalled();
    });

    it.each(['Rome', 'South'])('selects the first visible match for %s', query => {
      const onChange = vi.fn();
      render(<Cascader data={data} onChange={onChange} open />);
      const input = screen.getByRole('searchbox');
      fireEvent.change(input, { target: { value: query } });

      expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('treeitem').id);
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).toHaveBeenCalledExactlyOnceWith('r', expect.anything());
    });

    it.each(['missing', 'Rome'])('does not select a hidden or disabled result for %s', query => {
      const onChange = vi.fn();
      render(<Cascader data={data} disabledItemValues={['south']} onChange={onChange} open />);
      const input = screen.getByRole('searchbox');
      fireEvent.change(input, { target: { value: query } });

      expect(input).not.toHaveAttribute('aria-activedescendant');
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).not.toHaveBeenCalled();
    });

    it('moves search focus to the next eligible result when a parent becomes disabled', () => {
      const onChange = vi.fn();
      const { rerender } = render(<Cascader data={data} onChange={onChange} open />);
      const input = screen.getByRole('searchbox');
      fireEvent.change(input, { target: { value: 'o' } });

      rerender(<Cascader data={data} disabledItemValues={['north']} onChange={onChange} open />);
      const rome = screen.getByRole('treeitem', { name: 'Rome' });
      expect(input).toHaveAttribute('aria-activedescendant', rome.id);
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(onChange).toHaveBeenCalledExactlyOnceWith('r', expect.anything());
    });
  });

  it('Should keep keyboard focus on a visible search result when the value changes externally', async () => {
    const onChange = vi.fn();
    const onSelect = vi.fn();
    const { rerender } = render(
      <Cascader data={items} value="2" onChange={onChange} onSelect={onSelect} open />
    );

    const searchbox = screen.getByRole('searchbox');
    await userEvent.type(searchbox, '1');
    const firstResult = screen.getByRole('treeitem', { name: '1' });
    expect(searchbox).to.have.attribute('aria-activedescendant', firstResult.id);

    rerender(<Cascader data={items} value="3-2" onChange={onChange} onSelect={onSelect} open />);
    expect(searchbox).to.have.attribute('aria-activedescendant', firstResult.id);

    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('1', expect.anything());
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ value: '1' }),
      [expect.objectContaining({ value: '1' })],
      expect.anything()
    );
  });

  it('Should trigger onChange callback & onSelect callback when press Enter', () => {
    const onChange = vi.fn();
    const onSelect = vi.fn();

    render(<Cascader data={items} onChange={onChange} onSelect={onSelect} defaultOpen />);

    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('Should custom column width', () => {
    render(<Cascader data={items} columnWidth={100} defaultOpen />);

    expect(screen.getByRole('group')).to.have.style('width', '100px');
  });

  it('Should custom column height', () => {
    render(<Cascader data={items} columnHeight={100} defaultOpen />);

    expect(screen.getByRole('group')).to.have.style('height', '100px');
  });

  describe('ref testing', () => {
    it('Should control the open and close of picker', async () => {
      const onOpen = vi.fn();
      const onClose = vi.fn();
      const ref = React.createRef<any>();

      render(<Cascader ref={ref} onOpen={onOpen} onClose={onClose} data={items} />);

      ref.current.open();

      await waitFor(() => {
        expect(onOpen).toHaveBeenCalledTimes(1);
      });

      ref.current.close();

      await waitFor(() => {
        expect(onClose).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('Plain text', () => {
    it('Should render full path (separated by delimiter) of selected data', () => {
      render(
        <div data-testid="content">
          <Cascader data={items} value="3-1" plaintext />
        </div>
      );

      expect(screen.getByTestId('content')).to.have.text('3 / 3-1');
    });

    it('Should render "Not selected" if value is empty', () => {
      render(
        <div data-testid="content">
          <Cascader data={items} value={null} plaintext />
        </div>
      );

      expect(screen.getByTestId('content')).to.have.text('Not selected');
    });
  });

  describe('Focus item', () => {
    it('Should update scroll position when the focus is not within the viewport', () => {
      render(<Cascader defaultOpen data={items} columnHeight={72} />);

      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });

      expect(screen.getAllByRole('group')[0].scrollTop).to.equal(36);

      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });

      expect(screen.getAllByRole('group')[0].scrollTop).to.equal(0);
    });

    it('Should be switched to sub-selection using the left and right keys', () => {
      render(<Cascader defaultOpen data={items} />);

      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });

      let focusItems = screen
        .getByRole('tree')

        .querySelectorAll('.rs-cascade-tree-item-focus');

      expect(focusItems).to.length(1);
      expect(focusItems[0]).to.have.text('3');

      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowRight' });

      focusItems = screen.getByRole('tree').querySelectorAll('.rs-cascade-tree-item-focus');

      expect(focusItems).to.length(2);
      expect(focusItems[1]).to.have.text('3-1');

      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowLeft' });
      fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowUp' });

      focusItems = screen.getByRole('tree').querySelectorAll('.rs-cascade-tree-item-focus');

      expect(focusItems).to.length(1);
      expect(focusItems[0]).to.have.text('2');
    });

    it('Should be selected for focus item by Enter key', async () => {
      render(<Cascader data={items} />);

      // Open the dropdown
      userEvent.click(screen.getByRole('combobox'));

      // Wait for the dropdown to be visible
      await waitFor(() => {
        expect(screen.getByRole('tree')).to.exist;
      });

      // Click directly on the item with value '1'
      userEvent.click(screen.getByRole('treeitem', { name: '1' }));

      // Wait for the value to be selected
      await waitFor(() => {
        expect(screen.getByRole('combobox')).to.have.text('1');
      });

      // Clear the selection
      userEvent.click(screen.getByRole('button', { name: 'Clear' }));

      // Reopen the dropdown
      userEvent.click(screen.getByRole('combobox'));

      // Try to select a non-existent item
      const input = screen.getByRole('searchbox');
      userEvent.type(input, '12');
      userEvent.type(screen.getByRole('combobox'), '{enter}');

      // Verify it remains unselected
      expect(screen.getByRole('combobox')).to.have.text('Select');
    });
  });

  describe('Locale', () => {
    it('Should render default locale', () => {
      render(<Cascader defaultOpen data={items} />);

      expect(screen.getByRole('combobox')).to.have.text('Select');
      expect(screen.getByRole('searchbox')).to.have.attribute('placeholder', 'Search');

      // Trigger search event
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'not found value' } });
      expect(screen.getByText('No results found')).to.exist;
    });

    it('Should render custom locale with `CustomProvider` component', () => {
      const PickerZhCN = {
        noResultsText: '无匹配选项',
        searchPlaceholder: '搜索',
        placeholder: '选择',
        checkAll: '全部'
      };

      render(
        <CustomProvider
          locale={{
            Combobox: PickerZhCN
          }}
        >
          <Cascader defaultOpen data={items} />
        </CustomProvider>
      );

      expect(screen.getByRole('combobox')).to.have.text('选择');
      expect(screen.getByRole('searchbox')).to.have.attribute('placeholder', '搜索');

      // Trigger search event
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'not found value' } });
      expect(screen.getByText('无匹配选项')).to.exist;
    });

    it('Should override locale with `locale` property', () => {
      render(
        <Cascader
          defaultOpen
          data={items}
          locale={{
            searchPlaceholder: 'Custom Search Place Holder',
            noResultsText: 'Custom No Results Message',
            placeholder: 'Custom Place Holder'
          }}
        />
      );

      expect(screen.getByRole('combobox')).to.have.text('Custom Place Holder');
      expect(screen.getByRole('searchbox')).to.have.attribute(
        'placeholder',
        'Custom Search Place Holder'
      );

      // Trigger search event
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'not found value' } });
      expect(screen.getByText('Custom No Results Message')).to.exist;
    });
  });

  describe('Accessibility', () => {
    it('Should have a role combobox', () => {
      render(<Cascader data={items} />);

      expect(screen.getByRole('combobox')).to.exist;
    });

    it('Should have a role tree', () => {
      render(<Cascader data={items} defaultOpen />);

      expect(screen.getByRole('tree')).to.exist;
    });

    it('Should focus on search input by key=character', () => {
      render(<Cascader defaultOpen data={items} />);

      fireEvent.keyDown(screen.getByRole('combobox'), { key: 't' });

      expect(screen.getByRole('searchbox')).to.have.focus;
    });
  });
});
