import React from 'react';
import MultiCascader from '../MultiCascader';
import Button from '../../Button';
import CustomProvider from '@/CustomProvider';
import type { PickerHandle } from '@/internals/Picker';
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { mockTreeData } from '@test/mocks/data-mock';
import {
  testStandardProps,
  testFormControl,
  testControlledUnControlled,
  testPickers
} from '@test/cases';

const items = mockTreeData(['1', '2', ['3', '3-1', '3-2']]);

describe('MultiCascader', () => {
  testStandardProps(<MultiCascader data={[]} />, {
    sizes: ['lg', 'md', 'sm', 'xs'],
    getUIElement: () => {
      return screen.getByRole('combobox');
    }
  });
  testPickers(MultiCascader, { ariaHaspopup: 'tree' });
  testControlledUnControlled(MultiCascader, {
    componentProps: {
      data: items,
      defaultOpen: true
    },
    value: ['1'],
    defaultValue: ['2'],
    changedValue: ['3'],
    simulateEvent: {
      changeValue: (prevValue: any) => {
        fireEvent.click(screen.getByRole('checkbox', { name: '3' }));
        return { changedValue: [...prevValue, '3'] };
      }
    },
    expectedValue: (value: string[]) => {
      const input = screen.getByTestId('picker-toggle-input');

      expect(input).to.have.attribute('value', value.toString());
    }
  });

  testFormControl(MultiCascader, {
    value: ['1'],
    componentProps: { data: items },
    getUIElement: () => screen.getByRole('combobox')
  });

  it('Should output a picker', () => {
    render(<MultiCascader data={[]}>Title</MultiCascader>);

    expect(screen.getByTestId('picker')).to.have.class('rs-picker');
    expect(screen.getByTestId('picker')).to.have.attr('data-picker', 'multi-cascader');
  });

  it('Should have "default" appearance by default', () => {
    render(<MultiCascader data={[]} />);

    expect(screen.getByTestId('picker')).to.have.attr('data-appearance', 'default');
  });

  it('Should display number of selected values', () => {
    render(<MultiCascader data={items} value={['3-1', '3-2']} />);

    expect(screen.getByRole('combobox')).to.have.text('3 (All)1');
    expect(screen.getByRole('combobox')).to.have.attr('data-countable', 'true');
  });

  it('Should not display number of selected values when `countable=false`', () => {
    render(<MultiCascader data={items} value={['3-1', '3-2']} countable={false} />);

    expect(screen.getByRole('combobox')).to.have.text('3 (All)');
  });

  it('Should render the parent node by children value', () => {
    render(<MultiCascader data={items} value={['3-1', '3-2']} />);

    expect(screen.getByRole('combobox')).to.have.text('3 (All)1');
  });

  it('Should render the parent node by children defaultValue', () => {
    render(<MultiCascader data={items} defaultValue={['3-1', '3-2']} />);

    expect(screen.getByRole('combobox')).to.have.text('3 (All)1');
  });

  it('Should render the parent node by children value', () => {
    render(<MultiCascader data={items} value={['3-1']} uncheckableItemValues={['3-2']} />);

    expect(screen.getByRole('combobox')).to.have.text('3 (All)1');
  });

  it('Should render the children nodes', () => {
    render(<MultiCascader data={items} value={['3-1', '3-2']} uncheckableItemValues={['3']} />);

    expect(screen.getByRole('combobox')).to.have.text('3-1,3-22');
  });

  it('Should output a placeholder', () => {
    const placeholder = 'foobar';
    render(<MultiCascader data={[]} placeholder={placeholder} />);

    expect(screen.getByRole('combobox')).to.have.text(placeholder);
  });

  it('Should output a button', () => {
    render(<MultiCascader data={[]} toggleAs="button" />);

    expect(screen.getByRole('combobox')).to.have.tagName('BUTTON');
  });

  it('Should output a placeholder by renderValue()', () => {
    const placeholder = 'foobar';
    const { rerender } = render(
      <MultiCascader renderValue={() => placeholder} data={items} value={['1']} />
    );

    expect(screen.getByRole('combobox')).to.have.text(placeholder);

    rerender(<MultiCascader data={[]} renderValue={() => placeholder} />);

    expect(screen.getByRole('combobox')).to.have.text('Select');
  });

  it('Should output a value by renderValue()', () => {
    const placeholder = 'value';

    // Valid value
    const { rerender } = render(
      <MultiCascader
        renderValue={v => [v, placeholder]}
        data={[{ value: 1, label: '1' }]}
        value={[1]}
      />
    );

    expect(screen.getByRole('combobox')).to.have.text(`1${placeholder}`);

    // Invalid value
    rerender(<MultiCascader renderValue={v => [v, placeholder]} data={[]} value={[2]} />);

    expect(screen.getByRole('combobox')).to.have.text(`2${placeholder}`);
  });

  it('Should not be call renderValue()', () => {
    render(<MultiCascader data={[]} renderValue={() => 'value'} />);

    expect(screen.getByRole('combobox')).to.have.text('Select');
  });

  it('Should render a placeholder when value error', () => {
    render(
      <MultiCascader
        placeholder="test"
        data={[
          { label: '1', value: '1' },
          { label: '2', value: '2' }
        ]}
        value={['4']}
      />
    );

    expect(screen.getByRole('combobox')).to.have.text('test');
  });

  it('Should be active by value', () => {
    const value = ['2'];
    render(<MultiCascader defaultOpen data={items} value={value} />);

    expect(screen.getByRole('checkbox', { name: '2' })).to.be.checked;
  });

  it('Should be active by defaultValue', () => {
    const value = ['2'];
    render(<MultiCascader defaultOpen data={items} defaultValue={value} />);
    expect(screen.getByRole('checkbox', { name: '2' })).to.be.checked;
  });

  it('Should custom column width', () => {
    render(<MultiCascader data={items} columnWidth={100} defaultOpen />);

    expect(screen.getByRole('group')).to.have.style('width', '100px');
  });

  it('Should custom column height', () => {
    render(<MultiCascader data={items} columnHeight={100} defaultOpen />);

    expect(screen.getByRole('group')).to.have.style('height', '100px');
  });

  it('Should custom render the column', () => {
    render(
      <MultiCascader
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

  it('Should call `onSelect` callback', () => {
    const onSelect = vi.fn();
    render(<MultiCascader data={items} defaultOpen onSelect={onSelect} />);

    fireEvent.click(screen.getByRole('checkbox', { name: '2' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('Should call `onChange` callback', () => {
    const onChange = vi.fn();
    render(<MultiCascader data={items} defaultOpen onChange={onChange} />);

    fireEvent.click(screen.getByRole('checkbox', { name: '1' }));
    expect(onChange).toHaveBeenCalledWith(
      ['1'],
      expect.objectContaining({
        type: 'click',
        target: expect.any(HTMLInputElement)
      })
    );
  });

  it('Should call `onClean` callback', () => {
    const onClean = vi.fn();
    render(<MultiCascader data={items} defaultValue={['1']} onClean={onClean} />);

    fireEvent.click(screen.getByRole('button', { name: /clear/i }));
    expect(onClean).toHaveBeenCalledTimes(1);
  });

  it('Should call `onOpen` callback', () => {
    const onOpen = vi.fn();
    const ref = React.createRef<any>();
    render(<MultiCascader ref={ref} onOpen={onOpen} data={items} />);

    act(() => {
      ref.current.open();
    });

    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('Should call `onClose` callback', async () => {
    const onClose = vi.fn();
    const ref = React.createRef<any>();
    render(<MultiCascader ref={ref} defaultOpen onClose={onClose} data={items} />);

    act(() => {
      ref.current.close();
    });

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  it('Should clean selected default value', () => {
    const ref = React.createRef<PickerHandle>();
    render(<MultiCascader ref={ref} defaultOpen data={items} defaultValue={['3-1']} />);

    fireEvent.click(screen.getByRole('button', { name: /clear/i }));

    expect(screen.getByRole('combobox')).to.have.text('Select');
  });

  it('Should render a button by toggleAs={Button}', () => {
    render(<MultiCascader open data={items} toggleAs={Button} />);

    expect(screen.getByRole('combobox')).to.have.class('rs-btn');
  });

  it('Should call renderValue', () => {
    const { rerender } = render(
      <MultiCascader data={[]} value={['Test']} renderValue={() => '1'} />
    );
    expect(screen.getByRole('combobox')).to.have.text('1');
    expect(screen.getByRole('combobox')).to.have.attr('data-has-value', 'true');

    rerender(<MultiCascader data={[]} value={['Test']} renderValue={() => null} />);
    expect(screen.getByRole('combobox')).to.have.text('Select');
    expect(screen.getByRole('combobox')).to.have.attr('data-has-value', 'false');

    rerender(<MultiCascader data={[]} value={['Test']} renderValue={() => undefined} />);
    expect(screen.getByRole('combobox')).to.have.text('Select');
    expect(screen.getByRole('combobox')).to.have.attr('data-has-value', 'false');
  });

  it('Should update value', () => {
    const { rerender } = render(<MultiCascader defaultOpen data={items} value={['1']} open />);

    expect(screen.getByRole('combobox')).to.have.text('11');

    rerender(<MultiCascader defaultOpen data={items} value={[]} open />);

    expect(screen.getByRole('combobox')).to.have.text('Select');
  });

  it('Should call onSelect callback with 3 params', () => {
    const onSelect = vi.fn();

    render(<MultiCascader defaultOpen data={items} onSelect={onSelect} />);
    const checkbox = screen.getByText((_content, element) => element?.textContent === '2', {
      selector: '.rs-checkbox'
    });

    fireEvent.click(checkbox);

    expect(onSelect).toHaveBeenCalledWith(
      { label: '2', value: '2' },
      [{ label: '2', value: '2' }],
      expect.objectContaining({ target: expect.any(Element) })
    );
  });

  it('Should item able to stringfy', () => {
    const onSelect = vi.fn();
    const renderTreeNode = vi.fn();

    render(
      <MultiCascader defaultOpen data={items} onSelect={onSelect} renderTreeNode={renderTreeNode} />
    );

    const checkbox = screen.getByRole('tree').querySelectorAll('.rs-checkbox')[2];

    fireEvent.click(checkbox);

    expect(onSelect).toHaveBeenCalled();
    expect(renderTreeNode).toHaveBeenCalled();
    expect(() => JSON.stringify(items[2])).to.not.throw();
    expect(() => JSON.stringify(onSelect.mock.calls[0][1])).not.toThrow();
    expect(() => JSON.stringify(renderTreeNode.mock.lastCall?.[1])).not.toThrow();
  });

  it('Should call onCheck callback', () => {
    const onCheck = vi.fn();
    render(<MultiCascader data={items} defaultOpen onCheck={onCheck} />);

    fireEvent.click(screen.getByRole('checkbox', { name: '1' }));

    expect(onCheck).toHaveBeenCalledWith(
      ['1'],
      { label: '1', value: '1' },
      true,
      expect.objectContaining({
        type: 'click',
        target: expect.any(HTMLInputElement)
      })
    );
  });

  it('Should update columns', () => {
    const { rerender } = render(<MultiCascader data={[]} open />);

    expect(screen.queryAllByRole('treeitem')).to.have.length(0);

    rerender(<MultiCascader data={[{ label: 'test', value: 1 }]} open />);

    expect(screen.getAllByRole('treeitem')).to.have.length(1);
    expect(screen.getAllByRole('treeitem')[0]).to.have.text('test');
  });

  it('Should children be loaded lazily', () => {
    render(
      <MultiCascader
        open
        data={[{ label: '1', value: '1', children: [] }]}
        getChildren={() => {
          return [{ label: '2', value: '2' }];
        }}
      />
    );

    fireEvent.click(screen.getByRole('treeitem', { name: '1' }).firstChild as HTMLElement);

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
      render(<MultiCascader open data={data} getChildren={getChildren} />);

      const parent = screen.getByRole('treeitem', { name: '1' });
      fireEvent.click(parent.firstChild as HTMLElement);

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

  it('Should call `onSearch` callback ', () => {
    const onSearch = vi.fn();
    render(<MultiCascader data={items} defaultOpen onSearch={onSearch} />);

    const searchbox = screen.getByRole('searchbox');

    fireEvent.change(searchbox, { target: { value: '3' } });

    expect(screen.getAllByRole('treeitem')).to.have.length(3);
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it('Should cascade update the parent node when search', () => {
    render(<MultiCascader data={items} defaultOpen defaultValue={['3-1']} />);

    const searchbox = screen.getByRole('searchbox');

    fireEvent.change(searchbox, { target: { value: '3' } });

    expect(screen.getByRole('checkbox', { name: /3-1/ })).to.be.checked;
    expect(screen.getByRole('checkbox', { name: '3' })).to.have.attribute('aria-checked', 'mixed');
  });

  it('ignores Enter when the parent of the focused search result becomes disabled', () => {
    const data = mockTreeData([['South', 'Rome', 'Naples'], 'Romania']);
    const onChange = vi.fn();
    const onCheck = vi.fn();
    const props = { data, onChange, onCheck, open: true };
    const { rerender } = render(<MultiCascader {...props} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: 'Rom' } });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    const rome = screen.getByRole('treeitem', { name: /Rome/ });
    expect(input).to.have.attribute('aria-activedescendant', rome.id);

    rerender(<MultiCascader {...props} disabledItemValues={['South']} />);
    expect(rome).to.have.attribute('aria-disabled', 'true');
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).not.toHaveBeenCalled();
    expect(onCheck).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(['Romania'], expect.anything());
  });

  it('ignores Enter when the focused column item becomes disabled', () => {
    const onChange = vi.fn();
    const onCheck = vi.fn();
    const props = { data: items, onChange, onCheck, open: true };
    const { rerender } = render(<MultiCascader {...props} />);

    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
    const first = screen.getByRole('treeitem', { name: '1' });
    expect(first).to.have.focus;

    rerender(<MultiCascader {...props} disabledItemValues={['1']} />);
    expect(first).to.have.attribute('aria-disabled', 'true');
    fireEvent.keyDown(first, { key: 'Enter' });
    expect(onChange).not.toHaveBeenCalled();
    expect(onCheck).not.toHaveBeenCalled();

    fireEvent.keyDown(first, { key: 'ArrowDown' });
    const second = screen.getByRole('treeitem', { name: '2' });
    expect(second).to.have.focus;
    fireEvent.keyDown(second, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(['2'], expect.anything());
  });

  it('Should update the subcolumn when the leaf node is clicked', () => {
    render(<MultiCascader data={items} open />);

    expect(screen.queryByRole('tree')).to.be.exist;

    // Click on a node that has child nodes
    fireEvent.click(screen.getByRole('treeitem', { name: '3' }).firstChild as HTMLElement);

    expect(screen.queryAllByRole('group')).to.have.length(2);

    // Click on the leaf node
    fireEvent.click(screen.getByRole('treeitem', { name: '1' }).firstChild as HTMLElement);

    expect(screen.queryAllByRole('group')).to.have.length(1);
  });

  describe('Locale', () => {
    it('Should render default locale', () => {
      render(<MultiCascader defaultOpen data={items} />);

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
          <MultiCascader defaultOpen data={items} />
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
        <MultiCascader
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
      render(<MultiCascader data={items} />);

      expect(screen.getByRole('combobox')).to.exist;
    });

    it('Should have a role tree', () => {
      render(<MultiCascader data={items} defaultOpen />);

      expect(screen.getByRole('tree')).to.exist;
    });

    it('Should focus on search input by key=character', () => {
      render(<MultiCascader defaultOpen data={items} />);

      fireEvent.keyDown(screen.getByRole('combobox'), { key: 't' });

      expect(screen.getByRole('searchbox')).to.have.focus;
    });
  });
});
