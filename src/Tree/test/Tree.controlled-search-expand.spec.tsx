import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Tree from '../Tree';
import CheckTree from '../../CheckTree';
import TreePicker from '../../TreePicker';
import CheckTreePicker from '../../CheckTreePicker';

const data = [
  {
    label: 'Root',
    value: 'root',
    children: [{ label: 'Car', value: 'car' }]
  }
];

interface ControlledTreeProps {
  Component: React.ComponentType<any>;
  virtualized: boolean;
  picker?: boolean;
  onSelect: (node: unknown) => void;
  expandItemValues?: string[];
}

function ControlledTree({
  Component,
  virtualized,
  picker,
  onSelect,
  expandItemValues: controlledExpandItemValues
}: ControlledTreeProps) {
  const [expandItemValues, setExpandItemValues] = React.useState(['root']);

  return (
    <Component
      data={data}
      searchKeyword="car"
      expandItemValues={controlledExpandItemValues ?? expandItemValues}
      onExpand={setExpandItemValues}
      onSelect={onSelect}
      virtualized={virtualized}
      {...(picker ? { open: true } : {})}
    />
  );
}

describe.each([
  { name: 'Tree', Component: Tree },
  { name: 'CheckTree', Component: CheckTree },
  { name: 'TreePicker', Component: TreePicker, picker: true },
  { name: 'CheckTreePicker', Component: CheckTreePicker, picker: true }
])('$name controlled search expansion', ({ Component, picker }) => {
  it.each([false, true])('collapses a searched parent (virtualized=%s)', async virtualized => {
    const onSelect = vi.fn();
    render(
      <ControlledTree
        Component={Component}
        virtualized={virtualized}
        picker={picker}
        onSelect={onSelect}
      />
    );

    await waitFor(() => expect(screen.getByRole('treeitem', { name: 'Car' })).to.exist);
    fireEvent.click(screen.getByRole('button', { name: 'Collapse Root' }));

    await waitFor(() => {
      const car = screen.queryByRole('treeitem', { name: 'Car', hidden: true });
      expect(car?.closest('[class*="node-children"]')?.className ?? '').not.toContain(
        'node-expanded'
      );
      expect(screen.getByRole('treeitem', { name: 'Root' })).to.have.attribute(
        'aria-expanded',
        'false'
      );
    });

    fireEvent.keyDown(screen.getByRole('tree'), { key: 'End' });
    fireEvent.keyDown(screen.getByRole('tree'), { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0]).toMatchObject({ value: 'root' });
  });

  it.each([false, true])(
    'does not select a focused child hidden by a controlled collapse (virtualized=%s)',
    async virtualized => {
      const onSelect = vi.fn();
      const view = render(
        <ControlledTree
          Component={Component}
          virtualized={virtualized}
          picker={picker}
          onSelect={onSelect}
        />
      );

      await waitFor(() => expect(screen.getByRole('treeitem', { name: 'Car' })).to.exist);
      fireEvent.keyDown(screen.getByRole('tree'), { key: 'End' });

      view.rerender(
        <ControlledTree
          Component={Component}
          virtualized={virtualized}
          picker={picker}
          onSelect={onSelect}
          expandItemValues={[]}
        />
      );

      await waitFor(() =>
        expect(screen.getByRole('treeitem', { name: 'Root' })).to.have.attribute(
          'aria-expanded',
          'false'
        )
      );
      if (Component === TreePicker) {
        fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Enter' });
        expect(onSelect).not.toHaveBeenCalled();
      }
      fireEvent.keyDown(screen.getByRole('tree'), { key: 'Enter' });
      expect(onSelect).not.toHaveBeenCalled();
    }
  );
});
