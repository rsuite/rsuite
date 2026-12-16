# TreePicker 树形选择器

`<TreePicker>` 选择器组件，树形单项选择器。

## 获取组件

<!--{include:<import-guide>}-->

## 演示

### 默认

<!--{include:`basic.md`}-->

### 外观

提供 `default` 和 `subtle` 两种外观。

<!--{include:`appearance.md`}-->

### 尺寸

支持 `lg`、`md`、`sm` 和 `xs` 四种尺寸。

<!--{include:`size.md`}-->

### 显示缩进线

使用 `showIndentLine` 显示树形缩进线。

<!--{include:`show-indent-line.md`}-->

### 位置与防止溢出

通过 `placement` 设置位置，`preventOverflow` 防止溢出。

<!--{include:`placement.md`}-->

### 禁用与只读

支持 `disabled` 禁用整个选择器，`disabledItemValues` 禁用特定选项，`readOnly` 只读状态，以及 `plaintext` 纯文本模式。

<!--{include:`disabled.md`}-->

### 禁用搜索框

使用 `searchable` 控制搜索功能。

<!--{include:`searchable.md`}-->

### 自定义选项

通过 `renderTreeNode` 自定义节点渲染。

<!--{include:`custom.md`}-->

### 异步加载

使用 `getChildren` 实现子节点异步加载。

<!--{include:`async.md`}-->

### 自定义页脚

通过 `renderExtraFooter` 添加底部内容。

<!--{include:`extra-footer.md`}-->

### 只能选择叶子节点

使用 `onlyLeafSelectable` 只能选择叶子节点。

<!--{include:`only-leaf-selectable.md`}-->

## 响应式

在超小屏幕上，弹出层默认显示为全宽 Drawer。当选择器已经位于 Modal 或 Drawer 中时，可设置 `responsive={false}` 保持定位浮层，避免嵌套遮罩。

可通过 `responsive="mdDown"` 或 `responsive="(max-width: 1279px)"` 指定何时切换为抽屉。媒体查询匹配状态变化时，已打开的浮层也会随之调整。

<!--{include:<example-responsive>}-->

## 可访问性

### ARIA 属性

**combobox**

- TreePicker 组件的 `role` 属性为 `combobox`。
- 有 `aria-haspopup="tree"` 属性来指示 combobox 有一个弹出的树形列表框。
- 有 `aria-activedescendant` 属性来指示焦点选项的 ID。
- 有 `aria-controls` 属性来指示树形列表框元素的 ID。
- 当设置了 `label`, `aria-labelledby` 属性被添加到 combobox 元素和 tree 元素上，并将值设置为 `label` 的 `id` 属性值。

**tree**

- Tree 组件的 `role` 属性为 `tree`。

**treeitem**

- Tree 节点的 `role` 属性为 `treeitem`。
- 有 `aria-expanded` 属性来指示树形列表框是否打开。
- 有 `aria-selected` 属性来指示树节点是否被选中。
- 有 `aria-level` 属性来指示树节点的层级。
- 有 `aria-disabled` 属性来指示树节点是否被禁用。

### 键盘交互

- <kbd>↓</kbd> - 移动焦点到下一个树节点。
- <kbd>↑</kbd> - 移动焦点到上一个树节点。
- <kbd>→</kbd> - 展开当前树节点。
- <kbd>←</kbd> - 收起当前树节点。
- <kbd>Home</kbd> - 移动焦点到第一个树节点。
- <kbd>End</kbd> - 移动焦点到最后一个树节点。
- <kbd>Enter</kbd> - 选择聚焦的树节点。
- <kbd>Esc</kbd> - 关闭树形列表框。

## Props

### `<TreePicker>`

| 属性名称                | 类型 `(默认值)`                                                                               | 描述                                   | 版本       |
| ----------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------- | ---------- |
| appearance              | 'default' \| 'subtle' `('default')`                                                           | 设置外观                               |            |
| block                   | boolean                                                                                       | 是否以块级元素显示                     |            |
| caretAs                 | ElementType                                                                                   | 自定义右侧箭头图标的组件               |            |
| childrenKey             | string `('children')`                                                                         | 设置树节点的子节点在 `data` 中的 `key` |            |
| classPrefix             | string`('picker')`                                                                            | 组件 CSS 类的前缀                      |
| cleanable               | boolean `(true)`                                                                              | 设置是否可以清除值                     |            |
| container               | HTMLElement \| (() => HTMLElement)                                                            | 设置渲染的容器                         |            |
| data \*                 | [TreeNode][node][]                                                                            | 渲染树的数据                           |            |
| defaultExpandAll        | boolean                                                                                       | 默认展开所有节点                       |            |
| defaultExpandItemValues | string[]                                                                                      | 设置默认展开节点的值                   |
| defaultOpen             | boolean                                                                                       | 默认打开                               |            |
| defaultValue            | string                                                                                        | 默认选中的值                           |            |
| form                    | string                                                                                        | 接收选中值的原生表单 ID                    | ![][6.3.0] |
| name                    | string                                                                                        | 原生表单提交时使用的字段名                    | ![][6.3.0] |
| disabled                | boolean                                                                                       | 是否禁用组件                           |            |
| disabledItemValues      | string[]                                                                                      | 设置禁用树节点的值                     |            |
| expandItemValues        | string[]                                                                                      | 设置展开节点的值（受控）               |            |
| getChildren             | (node: [TreeNode][node]) => Promise&lt;[TreeNode][node]&gt;                                   | 异步加载节点的子节点数据               |            |
| labelKey                | string `('label')`                                                                            | 设置树节点显示内容在 `data` 中的 `key` |            |
| listProps               | [ListProps][listprops]                                                                        | 虚拟化长列表的相关属性                 |            |
| loading                 | boolean `(false)`                                                                             | 是否显示一个加载中状态指示器           |            |
| locale                  | [PickerLocaleType](/zh/guide/i18n/#pickers)                                                   | 本地化配置                             |            |
| onChange                | (value:string) => void                                                                        | 值改变时触发回调                       |            |
| onClean                 | (event) => void                                                                               | 清空值时触发回调                       |            |
| onClose                 | () => void                                                                                    | 关闭选择器的回调函数                   |            |
| onEnter                 | () => void                                                                                    | 显示前动画过渡的回调                   |            |
| onEntered               | () => void                                                                                    | 显示后动画过渡的回调                   |            |
| onEntering              | () => void                                                                                    | 显示中动画过渡的回调                   |            |
| onExit                  | () => void                                                                                    | 退出前动画过渡的回调                   |            |
| onExited                | () => void                                                                                    | 退出后动画过渡的回调                   |            |
| onExiting               | () => void                                                                                    | 退出中动画过渡的回调                   |            |
| onExpand                | (expandItemValues: string[], node:[TreeNode][node], concat:(data, children) => Array) => void | 树节点展示时的回调                     |            |
| onlyLeafSelectable      | boolean                                                                                       | 是否只允许选择叶子节点                 | ![][6.0.0] |
| onOpen                  | () => void                                                                                    | 打开弹出层的回调                       |            |
| onSearch                | (search:string, event) => void                                                                | 搜索回调函数                           |            |
| onSelect                | (node:[TreeNode][node], value: string, event) => void                                         | 选择树节点后的回调函数                 |            |
| open                    | boolean                                                                                       | 打开弹出层（受控）                     |            |
| placeholder             | ReactNode `('Select')`                                                                        | 没有值时的占位内容                     |            |
| placement               | [Placement](#code-ts-placement-code)`('bottomStart')`                                         | 弹出层打开位置                         |            |
| popupClassName          | string                                                                                        | 设置弹出层的 CSS 类名                  |            |
| popupStyle              | CSSProperties                                                                                 | 设置弹出层的样式                       |            |
| renderExtraFooter       | () => ReactNode                                                                               | 自定义页脚内容                         |            |
| renderTree              | (tree: ReactNode) => ReactNode                                                                | 自定义渲染树                           |            |
| renderTreeIcon          | (node: [TreeNode][node], expanded: boolean) => ReactNode                                      | 自定义渲染图标                         |            |
| renderTreeNode          | (node: [TreeNode][node]) => ReactNode                                                         | 自定义渲染树节点                       |            |
| renderValue             | (value:string, node:[TreeNode][node], selected:ReactNode) => ReactNode                        | 自定义渲染选中的值                     |            |
| responsive              | boolean \| string `(true)`                                                                    | 在小屏幕、指定断点或媒体查询匹配时使用抽屉    |            |
| searchable              | boolean `(true)`                                                                              | 是否可以搜索                           |            |
| searchBy                | (keyword: string, label: ReactNode, node: [TreeNode][node]) => boolean                        | 自定义搜索方法                         |            |
| showIndentLine          | boolean                                                                                       | 是否显示缩进线                         |            |
| size                    | 'lg' \| 'md' \| 'sm' \| 'xs' `('md')`                                                         | 设置组件尺寸                           |            |
| toggleAs                | ElementType `('a')`                                                                           | 为组件自定义元素类型                   |            |
| treeHeight              | number `(320)`                                                                                | 设置树的高度                           |            |
| value                   | string                                                                                        | 设置选中节点的值                       |            |
| valueKey                | string `('value')`                                                                            | 设置树节点值在 `data` 中的 `key`       |            |
| virtualized             | boolean                                                                                       | 是否开启虚拟列表                       |            |

<!--{include:(_common/types/tree-node.md)}-->
<!--{include:(_common/types/placement.md)}-->
<!--{include:(_common/types/list-props.md)}-->

## 相关组件

- [`<CheckTreePicker>`](/zh/components/check-tree-picker) 选择器组件，在 TreePicker 节点上支持 Checkbox，用于多选 。
- [`<Tree>`](/zh/components/tree) 用于展示一个树结构数据。
- [`<CheckTree>`](/zh/components/check-tree) 用于展示一个树结构数据，同时支持 Checkbox 选择。

[listprops]: #code-ts-list-props-code
[node]: #code-ts-tree-node-code
