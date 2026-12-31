import React, { useCallback, useMemo, useState } from 'react';
import pick from 'lodash/pick';
import isNil from 'lodash/isNil';
import isFunction from 'lodash/isFunction';
import TreeView from '../CascadeTree/TreeView';
import SearchView from '../CascadeTree/SearchView';
import { usePaths, useSelect, useSearch } from '../CascadeTree/hooks';
import { flattenTree } from '../Tree/utils';
import { getParentMap, getPathTowardsItem } from '@/internals/Tree/utils';
import { PickerLocale } from '../locales';
import { useControlled, useStyles, useCustom, useEventCallback, useMap } from '@/internals/hooks';
import { forwardRef, createChainedFunction, mergeRefs, shallowEqual } from '@/internals/utils';
import {
  PickerToggle,
  PickerPopup,
  PickerToggleTrigger,
  usePickerRef,
  useToggleKeyDownEvent,
  useFocusItemValue,
  triggerPropKeys,
  PositionChildProps,
  PickerToggleProps
} from '@/internals/Picker';
import {
  Option,
  OptionValue,
  FormControlPickerProps,
  DeprecatedMenuProps
} from '@/internals/types';
import findItemByKey from '@/internals/Picker/findItemByKey';
import useActive from './useActive';
import type { SelectNode, CascadeTreeProps } from '../CascadeTree/types';

interface DeprecatedProps extends DeprecatedMenuProps {
  /**
   * The panel is displayed directly when the component is initialized
   * @deprecated Use CascadeTree instead
   * @see CascadeTree https://rsuitejs.com/components/cascade-tree
   */
  inline?: boolean;
}

export interface CascaderProps<T = OptionValue>
  extends FormControlPickerProps<T, PickerLocale, Option<T>>,
    CascadeTreeProps<T, T, PickerLocale>,
    DeprecatedProps,
    Pick<PickerToggleProps, 'label' | 'caretAs' | 'loading'> {
  /**
   * When true, make the parent node selectable
   */
  parentSelectable?: boolean;

  /**
   * Custom render selected items
   */
  renderValue?: (
    value: T,
    selectedPaths: Option<T>[],
    selectedElement: React.ReactNode
  ) => React.ReactNode;

  /**
   * Called when clean
   */
  onClean?: (event: React.SyntheticEvent) => void;
}

const emptyArray = [];

export interface CascaderComponent {
  <T>(props: CascaderProps<T>): React.ReactElement | null;
  displayName?: string;
}

/**
 * The `Cascader` component displays a hierarchical list of options.
 * @see https://rsuitejs.com/components/cascader
 */
const Cascader = forwardRef<'div', CascaderProps>(
  <T extends OptionValue>(props: CascaderProps<T>, ref) => {
    const { rtl, propsWithDefaults } = useCustom('Cascader', props);
    const {
      appearance = 'default',
      as,
      block,
      className,
      cleanable = true,
      classPrefix = 'picker',
      columnHeight,
      columnWidth,
      data = emptyArray,
      defaultValue,
      disabled,
      disabledItemValues = emptyArray,
      childrenKey = 'children',
      id,
      labelKey = 'label',
      locale,
      parentSelectable,
      placeholder,
      placement = 'bottomStart',
      popupClassName,
      popupStyle,
      responsive,
      renderColumn,
      renderExtraFooter,
      renderSearchItem,
      renderTreeNode,
      renderValue,
      searchable = true,
      style,
      toggleAs,
      value: valueProp,
      valueKey = 'value',
      onClean,
      onChange,
      onEnter,
      onExit,
      onSearch,
      onSelect,
      getChildren,
      ...rest
    } = propsWithDefaults;

    const { trigger, root, target, overlay, searchInput } = usePickerRef(ref);
    const [value, setValue] = useControlled(valueProp, defaultValue) as [
      T | null | undefined,
      (value: React.SetStateAction<T | null>) => void,
      boolean
    ];

    // Store the children of each node
    const childrenMap = useMap<Option<T>, readonly Option<T>[]>();

    // Store the parent of each node
    const parentMap = useMemo(
      () => getParentMap(data, item => childrenMap.get(item) ?? item[childrenKey]),
      [childrenMap, childrenKey, data]
    );

    // Flatten the tree data
    const flattenedData = useMemo(
      () => flattenTree(data, item => childrenMap.get(item) ?? item[childrenKey]),
      [childrenMap, childrenKey, data]
    );

    // The selected item
    const selectedItem = flattenedData.find(item => item[valueKey] === value);

    // Callback function after selecting the node
    const onSelectCallback = (node: SelectNode<T>, event: React.SyntheticEvent) => {
      const { isLeafNode, cascadePaths, itemData } = node;

      onSelect?.(itemData, cascadePaths, event);

      const nextValue = itemData[valueKey];

      if (isLeafNode) {
        // Determines whether the option is a leaf node, and if so, closes the picker.
        handleClose();
        setValue(nextValue);
        return;
      }

      //  When the parent is optional, the value and the displayed path are updated.
      if (parentSelectable && !shallowEqual(value, nextValue)) {
        setValue(nextValue);
        onChange?.(nextValue, event);
      }

      // Update menu position
      trigger.current?.updatePosition();
    };

    const { activeItem, setActiveItem, loadingItemsSet, handleSelect } = useSelect<T>({
      value,
      valueKey,
      childrenKey,
      childrenMap,
      selectedItem,
      getChildren,
      onChange,
      onSelect: onSelectCallback
    });

    const { columns, pathTowardsActiveItem, pathTowardsSelectedItem } = usePaths({
      data,
      activeItem,
      selectedItem,
      getParent: item => parentMap.get(item),
      getChildren: item =>
        childrenMap.get(item) ?? (item[childrenKey] as readonly Option<T>[] | undefined)
    });

    /**
     * 1.Have a value and the value is valid.
     * 2.Regardless of whether the value is valid, as long as renderValue is set, it is judged to have a value.
     */
    let hasValue = pathTowardsSelectedItem.length > 0 || (!isNil(value) && isFunction(renderValue));

    const { prefix, merge } = useStyles(classPrefix);

    const onFocusItemCallback = useCallback(
      value => {
        setActiveItem(flattenedData.find(item => item[valueKey] === value));
      },
      [flattenedData, setActiveItem, valueKey]
    );

    const onSearchCallback = (value: string, items: Option<T>[], event: React.SyntheticEvent) => {
      onSearch?.(value, event);

      setFocusItemValue(value ? items[0]?.[valueKey] : undefined);
      if (value) setLayer(0);
    };

    const { items, searchKeyword, setSearchKeyword, handleSearch } = useSearch({
      labelKey,
      childrenKey,
      parentMap,
      flattenedData,
      parentSelectable,
      onSearch: onSearchCallback
    });

    const selectedLayer = Math.max(0, pathTowardsSelectedItem.length - 1);
    const {
      focusItemValue,
      setFocusItemValue,
      setLayer,
      onKeyDown: onFocusItem
    } = useFocusItemValue(value, {
      rtl,
      data: flattenedData,
      reconcileFocus: !!searchKeyword && !disabled && !rest.readOnly && !rest.loading,
      focusFirst: !!searchKeyword,
      valueKey,
      defaultLayer: selectedLayer,
      target: () => overlay.current,
      getParent: item => parentMap.get(item),
      callback: onFocusItemCallback
    });

    const [prevValue, setPrevValue] = useState(value);

    if (!Object.is(prevValue, value)) {
      setPrevValue(value);

      // A search has its own focus, which must stay in the visible results.
      if (!searchKeyword) {
        setFocusItemValue(selectedItem?.[valueKey]);
        setLayer(selectedLayer);
      }
    }

    const { active, events } = useActive({
      onEnter,
      onExit: node => {
        if (searchKeyword) {
          setActiveItem(selectedItem);
          setFocusItemValue(selectedItem?.[valueKey]);
          setLayer(selectedLayer);
        }
        onExit?.(node);
      },
      target,
      setSearchKeyword
    });

    const handleClose = useEventCallback(() => {
      trigger.current?.close();

      // The focus is on the trigger button after closing
      target.current?.focus?.();
    });

    const handleClean = useEventCallback((event: React.SyntheticEvent) => {
      if (disabled || !target.current) {
        return;
      }

      setValue(null);
      onChange?.(null as T, event);
    });

    const handleMenuPressEnter = useEventCallback((event: React.SyntheticEvent) => {
      if (isNil(focusItemValue)) return;

      // A column change or a disabled item can invalidate the last keyboard focus.
      const row = findItemByKey(overlay.current, focusItemValue);
      if (!row?.matches('[role="treeitem"][aria-disabled="false"]')) return;

      const focusItem = flattenedData.find(item => item[valueKey] === focusItemValue);
      if (!focusItem) return;

      const isLeafNode = isNil(focusItem[childrenKey]);
      if (!isLeafNode && !parentSelectable) return;

      const path = getPathTowardsItem(focusItem, item => parentMap.get(item));
      if (!isLeafNode && !searchKeyword) {
        // Selecting a parent in a column leaves its children open for navigation.
        handleSelect({ itemData: focusItem, cascadePaths: path, isLeafNode }, event);
        return;
      }

      setValue(focusItemValue);
      setLayer(Math.max(0, path.length - 1));

      if (!shallowEqual(value, focusItemValue)) {
        onSelect?.(focusItem, path, event);
        onChange?.(focusItemValue, event);
      }
      handleClose();
    });

    const onPickerKeyDown = useToggleKeyDownEvent({
      toggle: isNil(focusItemValue) || !active,
      disabled,
      trigger,
      target,
      overlay,
      searchInput,
      active,
      onExit: handleClean,
      onMenuKeyDown: onFocusItem,
      onMenuPressEnter: handleMenuPressEnter,
      ...rest
    });

    /**
     * The search structure option is processed after being selected.
     */
    const handleSearchRowSelect = useEventCallback(
      (itemData: Option<T>, nodes: Option<T>[], event: React.SyntheticEvent) => {
        const nextValue = itemData[valueKey];

        handleClose();
        setSearchKeyword('');
        setValue(nextValue);

        onSelect?.(itemData, nodes, event);
        onChange?.(nextValue, event);
      }
    );

    const renderCascadeColumn = (
      childNodes: React.ReactNode,
      column: {
        items: readonly Option<T>[];
        parentItem?: Option<T>;
        layer?: number;
      }
    ) => {
      if (typeof renderColumn === 'function') {
        return renderColumn(childNodes, column);
      }
      return childNodes;
    };

    const renderCascadeTreeNode = (node: React.ReactNode, itemData: Option<T>) => {
      if (typeof renderTreeNode === 'function') {
        return renderTreeNode(node, itemData);
      }
      return node;
    };

    const renderTreeView = (positionProps?: PositionChildProps, speakerRef?) => {
      const { className } = positionProps || {};
      const classes = merge(className, popupClassName, prefix('popup-cascader'));

      return (
        <PickerPopup
          ref={mergeRefs(overlay, speakerRef)}
          className={classes}
          style={popupStyle}
          target={trigger}
          onKeyDown={onPickerKeyDown}
        >
          {searchable && (
            <SearchView<T>
              data={items}
              value={value}
              searchKeyword={searchKeyword}
              valueKey={valueKey}
              labelKey={labelKey}
              locale={locale}
              parentMap={parentMap}
              disabled={disabled || rest.readOnly || rest.loading}
              disabledItemValues={disabledItemValues}
              focusItemValue={focusItemValue}
              inputRef={searchInput}
              renderSearchItem={renderSearchItem}
              onSelect={handleSearchRowSelect}
              onSearch={handleSearch}
            />
          )}

          {searchKeyword === '' && (
            <TreeView
              columnWidth={columnWidth}
              columnHeight={columnHeight}
              disabled={disabled || rest.readOnly || rest.loading}
              disabledItemValues={disabledItemValues}
              loadingItemsSet={loadingItemsSet}
              valueKey={valueKey}
              labelKey={labelKey}
              childrenKey={childrenKey}
              classPrefix={'cascade-tree'}
              data={columns}
              cascadePaths={pathTowardsActiveItem}
              activeItemValue={value}
              onSelect={handleSelect}
              renderColumn={renderCascadeColumn}
              renderTreeNode={renderCascadeTreeNode}
            />
          )}
          {renderExtraFooter?.()}
        </PickerPopup>
      );
    };

    let selectedElement: any = placeholder;

    if (pathTowardsSelectedItem.length > 0) {
      selectedElement = [];

      pathTowardsSelectedItem.forEach((item, index) => {
        const key = item[valueKey] || item[labelKey];
        selectedElement.push(<span key={key}>{item[labelKey]}</span>);
        if (index < pathTowardsSelectedItem.length - 1) {
          selectedElement.push(
            <span className="separator" key={`${key}-separator`}>
              {' / '}
            </span>
          );
        }
      });
    }

    if (!isNil(value) && isFunction(renderValue)) {
      selectedElement = renderValue(value, pathTowardsSelectedItem, selectedElement);
      // If renderValue returns null or undefined, hasValue is false.
      if (isNil(selectedElement)) {
        hasValue = false;
      }
    }

    const triggerProps = {
      ...pick(props, triggerPropKeys),
      ...events
    };

    return (
      <PickerToggleTrigger
        as={as}
        id={id}
        pickerType="cascader"
        responsive={responsive}
        block={block}
        disabled={disabled}
        appearance={appearance}
        popupType="tree"
        triggerProps={triggerProps}
        ref={trigger}
        placement={placement}
        speaker={renderTreeView}
        rootRef={root}
        style={style}
        classPrefix={classPrefix}
        className={className}
      >
        <PickerToggle
          ref={target}
          as={toggleAs}
          appearance={appearance}
          disabled={disabled}
          onClean={createChainedFunction(handleClean, onClean)}
          cleanable={cleanable && !disabled}
          hasValue={hasValue}
          active={active}
          placement={placement}
          inputValue={value ?? ''}
          focusItemValue={focusItemValue}
          {...rest}
          onKeyDown={onPickerKeyDown}
        >
          {selectedElement || locale?.placeholder}
        </PickerToggle>
      </PickerToggleTrigger>
    );
  }
) as CascaderComponent;

Cascader.displayName = 'Cascader';

export default Cascader;
