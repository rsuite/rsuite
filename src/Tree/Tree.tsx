import React, { useMemo } from 'react';
import useFlattenTree from './hooks/useFlattenTree';
import useTreeWithChildren from './hooks/useTreeWithChildren';
import useExpandTree from './hooks/useExpandTree';
import TreeView, { TreeViewProps } from './TreeView';
import { forwardRef } from '@/internals/utils';
import { useControlled, useEventCallback, useCustom } from '@/internals/hooks';
import { TreeProvider } from '@/internals/Tree/TreeProvider';
import type { TreeExtraProps, WithTreeDragProps } from './types';

export interface TreeProps<T = string | number | null>
  extends WithTreeDragProps<TreeViewProps<T>>,
    TreeExtraProps {
  /**
   * Default selected Value
   */
  defaultValue?: T;

  /**
   * The shadow of the content when scrolling
   */
  scrollShadow?: boolean;

  /**
   * Callback function called after the value has been changed.
   * @param value - The new value.
   * @param event - The event object.
   */
  onChange?: (value: T, event: React.SyntheticEvent) => void;
}

/**
 * The `Tree` component is used to display hierarchical data.
 *
 * @see https://rsuitejs.com/components/tree
 */
const Tree = forwardRef<'div', TreeProps>((props, ref) => {
  const { propsWithDefaults } = useCustom('Tree', props);
  const {
    value: controlledValue,
    defaultValue,
    childrenKey = 'children',
    labelKey = 'label',
    valueKey = 'value',
    data,
    defaultExpandAll = false,
    defaultExpandItemValues = [],
    expandItemValues: controlledExpandItemValues,
    virtualized,
    scrollShadow,
    renderTreeIcon,
    renderTreeNode,
    getChildren,
    onChange,
    onExpand,
    onSelect,
    ...rest
  } = propsWithDefaults;

  const [value, setValue] = useControlled(controlledValue, defaultValue);
  const itemDataKeys = { childrenKey, labelKey, valueKey };

  const { treeData, loadingNodeValues, appendChild } = useTreeWithChildren(data, itemDataKeys);
  const flattenedNodes = useFlattenTree(treeData, {
    ...itemDataKeys
  });

  const { expandItemValues, handleExpandTreeNode } = useExpandTree(data, {
    ...itemDataKeys,
    defaultExpandAll,
    defaultExpandItemValues,
    controlledExpandItemValues,
    onExpand,
    getChildren,
    appendChild
  });

  const handleSelect = useEventCallback(
    (nodeData: any, nextValue: string | number, event: React.SyntheticEvent) => {
      setValue(nextValue);
      onSelect?.(nodeData, nextValue, event);
      onChange?.(nextValue, event);
    }
  );

  const expandControlled = controlledExpandItemValues !== undefined;
  const treeContext = useMemo(
    () => ({
      props: {
        childrenKey,
        labelKey,
        valueKey,
        virtualized,
        expandControlled,
        scrollShadow,
        renderTreeIcon,
        renderTreeNode
      }
    }),
    [
      childrenKey,
      labelKey,
      valueKey,
      scrollShadow,
      virtualized,
      expandControlled,
      renderTreeIcon,
      renderTreeNode
    ]
  );

  return (
    <TreeProvider value={treeContext}>
      <TreeView
        ref={ref}
        {...rest}
        value={value}
        data={treeData}
        sourceData={data}
        loadingNodeValues={loadingNodeValues}
        flattenedNodes={flattenedNodes}
        expandItemValues={expandItemValues}
        onSelect={handleSelect}
        onExpand={handleExpandTreeNode}
      />
    </TreeProvider>
  );
});

Tree.displayName = 'Tree';

export default Tree;
