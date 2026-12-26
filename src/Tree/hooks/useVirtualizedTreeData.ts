import { useCallback } from 'react';
import isUndefined from 'lodash/isUndefined';
import { getNodeParentKeys } from '../utils/getNodeParentKeys';
import { isSearching } from '../utils/isSearching';
import { UNSAFE_flattenTree } from '../utils/flattenTree';
import { getTreeNodePositions, TREE_NODE_POSITION } from '../utils/getTreeNodePositions';
import { getNodeCheckState } from '../../CheckTree/utils';
import { useTreeContextProps } from '@/internals/Tree/TreeProvider';
import type { TreeNode, TreeNodeMap } from '@/internals/Tree/types';

/**
 * Determines whether a node should be shown based on the expanded state of its parent nodes.
 */
function shouldShowNodeByParentExpanded<T>(expandedValues: Set<T>, parentKeys: T[]) {
  return parentKeys.every(key => expandedValues.has(key));
}

function useVirtualizedTreeData(
  nodes: TreeNodeMap,
  data: TreeNode[],
  options: {
    expandItemValues: (string | number)[];
    cascade?: boolean;
    searchKeyword?: string;
    disabledItemValues?: (string | number)[];
  }
) {
  const { childrenKey, valueKey, expandControlled } = useTreeContextProps();

  /**
   * Formats the virtualized tree data.
   */
  return useCallback((): TreeNode[] => {
    const { cascade, searchKeyword, expandItemValues, disabledItemValues = [] } = options;
    const searching = isSearching(searchKeyword);
    const expandedValues = new Set(expandItemValues);
    const positions = getTreeNodePositions(data, childrenKey, searching);

    return UNSAFE_flattenTree(data, childrenKey, (node: any) => {
      let formatted = {};
      const curNode = nodes?.[node.refKey];
      const parentKeys = getNodeParentKeys<string | number>(nodes, curNode, valueKey);
      /**
       * When using virtualized,
       * if the parent node is collapsed, the child nodes should be hidden
       * avoid component height calculation errors
       */
      let visible = curNode?.parent
        ? shouldShowNodeByParentExpanded(expandedValues, parentKeys)
        : true;

      // Controlled searches also respect collapsed ancestors.
      if (searching) {
        visible = node.visible && (!expandControlled || visible);
      }
      if (curNode) {
        const checkState = !isUndefined(cascade)
          ? getNodeCheckState(curNode, {
              cascade,
              nodes,
              childrenKey,
              disabledItemValues,
              valueKey
            })
          : undefined;
        formatted = {
          ...node,
          check: curNode.check,
          uncheckable: curNode.uncheckable,
          hasChildren: !!node[childrenKey],
          layer: curNode.layer,
          parent: curNode.parent,
          checkState,
          visible,
          [TREE_NODE_POSITION]: positions.get(node)
        };
      }
      return formatted;
    });
  }, [childrenKey, data, nodes, options, valueKey]);
}

export default useVirtualizedTreeData;
