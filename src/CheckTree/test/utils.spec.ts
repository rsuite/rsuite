import { getCheckTreeDefaultValue, getNodeCheckState, isAllSiblingNodeUncheckable } from '../utils';
import { CHECK_STATE } from '@/internals/constants';
import type { TreeNodeMap } from '@/internals/Tree/types';
import { describe, expect, it } from 'vitest';

describe('CheckTree utils', () => {
  describe('getCheckTreeDefaultValue', () => {
    it('Should return the original array reference when no values are filtered out', () => {
      const value = ['a', 'b', 'c'];
      const uncheckableItemValues: string[] = [];

      const result = getCheckTreeDefaultValue(value, uncheckableItemValues);

      expect(result).to.equal(value);
    });

    it('Should filter out uncheckable values and return a new reference', () => {
      const value = ['a', 'b', 'c'];
      const uncheckableItemValues = ['b'];

      const result = getCheckTreeDefaultValue(value, uncheckableItemValues);

      expect(result).to.not.equal(value);
      expect(result).to.deep.equal(['a', 'c']);
    });

    it('Should preserve empty array reference', () => {
      const value: string[] = [];
      const uncheckableItemValues: string[] = [];

      const result = getCheckTreeDefaultValue(value, uncheckableItemValues);

      expect(result).to.equal(value);
    });

    it('Should handle non-array value', () => {
      const result = getCheckTreeDefaultValue('single-value' as any, ['other'] as any);

      expect(result).to.equal('single-value');
    });
  });

  describe('flattened node lookups', () => {
    const createNodes = () => {
      const parent = { refKey: 'String_parent', value: 'parent' };
      const items = [
        { refKey: 'String_a', value: 'a' },
        { refKey: 'String_b', value: 'b' }
      ];
      const unrelated = { refKey: 'String_other', value: 'other' };
      const reads = { unrelated: 0 };
      const nodes: TreeNodeMap = {
        String_parent: { ...parent, items },
        String_a: { ...items[0], check: true, parent },
        String_b: { ...items[1], check: false, parent }
      };
      Object.defineProperty(nodes, 'String_other', {
        enumerable: true,
        get() {
          reads.unrelated += 1;
          return unrelated;
        }
      });

      return { nodes, reads };
    };

    it('Should calculate the check state without reading unrelated nodes', () => {
      const { nodes, reads } = createNodes();
      const options = { nodes, cascade: true, childrenKey: 'items' };

      expect(getNodeCheckState(nodes.String_parent, options)).to.equal(CHECK_STATE.INDETERMINATE);

      nodes.String_b.check = true;
      expect(getNodeCheckState(nodes.String_parent, options)).to.equal(CHECK_STATE.CHECK);
      expect(reads.unrelated).to.equal(0);
    });

    it('Should check sibling nodes without reading unrelated nodes', () => {
      const { nodes, reads } = createNodes();
      const isAllUncheckable = (values: string[]) =>
        isAllSiblingNodeUncheckable(nodes.String_a, nodes, values, 'value', 'items');

      expect(isAllUncheckable(['a'])).to.equal(false);
      expect(isAllUncheckable(['a', 'b'])).to.equal(true);
      expect(reads.unrelated).to.equal(0);
    });
  });
});
