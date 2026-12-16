# Cascader 级联选择器

对有层级关系结构的数据进行单项选择。

## 获取组件

<!--{include:<import-guide>}-->

## 演示

### 默认

<!--{include:`basic.md`}-->

### 外观

<!--{include:`appearance.md`}-->

### 尺寸

<!--{include:`size.md`}-->

### 撑满

<!--{include:`block.md`}-->

### 位置与防止溢出

<!--{include:`placement.md`}-->

### 父节点可选

<!--{include:`parent-selectable.md`}-->

### 自定义选项

<!--{include:`custom.md`}-->

### 禁用与只读

<!--{include:`disabled.md`}-->

### 异步数据

可以通过 `getChildren` 属性和树节点上的 `children` 字段 `length` 为 `0` 以异步加载子级。

<!--{include:`async.md`}-->

### 受控的

<!--{include:`controlled.md`}-->

## 响应式

在超小屏幕上，弹出层默认显示为全宽 Drawer。当选择器已经位于 Modal 或 Drawer 中时，可设置 `responsive={false}` 保持定位浮层，避免嵌套遮罩。

可通过 `responsive="mdDown"` 或 `responsive="(max-width: 1279px)"` 指定何时切换为抽屉。媒体查询匹配状态变化时，已打开的浮层也会随之调整。

<!--{include:<example-responsive>}-->

## 可访问性

### ARIA 属性

- Cascader 组件的 `role` 属性为 `combobox`。
- 有 `aria-haspopup="tree"` 属性来指示 combobox 有一个弹出的树形列表框。
- 有 `aria-expanded` 属性来指示树形列表框是否打开。
- 有 `aria-controls` 属性来指示树形列表框元素的 ID。
- 有 `aria-activedescendant` 属性来指示焦点选项的 ID。
- 当设置了 `label`, `aria-labelledby` 属性被添加到 combobox 元素和 tree 元素上，并将值设置为 `label` 的 `id` 属性值。

### 键盘交互

- <kbd>↓</kbd> - 移动焦点到下一个树节点。
- <kbd>↑</kbd> - 移动焦点到上一个树节点。
- <kbd>→</kbd> - 展开当前树节点。
- <kbd>←</kbd> - 收起当前树节点。
- <kbd>Enter</kbd> - 选择聚焦的树节点。
- <kbd>Esc</kbd> - 关闭树形列表框。

## Props

### `<Cascader>`

| 属性名称           | 类型`(默认值)`                                                                   | 描述                                               |
| ------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------- |
| appearance         | 'default' \| 'subtle' `('default')`                                              | 设置外观                                           |
| block              | boolean                                                                          | 堵塞整行                                           |
| caretAs            | ElementType                                                                      | 自定义右侧箭头图标的组件                           |
| childrenKey        | string `('children')`                                                            | 设置选项子节点在 `data` 中的 `key`                 |
| classPrefix        | string `('picker')`                                                              | 组件 CSS 类的前缀                                  |
| cleanable          | boolean `(true)`                                                                 | 可以清除                                           |
| columnHeight       | number                                                                           | 设置选项列表的高度                                 |
| columnWidth        | number                                                                           | 设置选项列表的宽度                                 |
| container          | HTMLElement \| (() => HTMLElement)                                               | 设置渲染的容器                                     |
| data \*            | [Option][item][]                                                                 | 组件数据                                           |
| defaultValue       | string                                                                           | 默认值（非受控）                                   |
| form               | string                                                                           | 接收选中值的原生表单 ID                                  |
| name               | string                                                                           | 原生表单提交时使用的字段名                                  |
| disabled           | boolean                                                                          | 禁用组件                                           |
| disabledItemValues | string[]                                                                         | 禁用选项                                           |
| getChildren        | (item: [Option][item]) => Promise&lt;[Option][item][]&gt;                        | 异步加载树节点的子级                               |
| height             | number `(320)`                                                                   | 设置 Dropdown 的高度                               |
| labelKey           | string `('label')`                                                               | 设置选项显示内容在 `data` 中的 `key`               |
| loading            | boolean `(false)`                                                                | 是否显示一个加载中状态指示器                       |
| locale             | [PickerLocaleType](/zh/guide/i18n/#pickers)                                      | 定义本地化设置，使组件文本根据用户地区显示相应语言 |
| onChange           | (value:string, event) => void                                                    | `value` 发生改变时的回调函数                       |
| onClean            | (event) => void                                                                  | 清除值后的回调函数                                 |
| onClose            | () => void                                                                       | 关闭回调函数                                       |
| onEnter            | () => void                                                                       | 显示前动画过渡的回调函数                           |
| onEntered          | () => void                                                                       | 显示后动画过渡的回调函数                           |
| onEntering         | () => void                                                                       | 显示中动画过渡的回调函数                           |
| onExit             | () => void                                                                       | 退出前动画过渡的回调函数                           |
| onExited           | () => void                                                                       | 退出后动画过渡的回调函数                           |
| onExiting          | () => void                                                                       | 退出中动画过渡的回调函数                           |
| onOpen             | () => void                                                                       | 打开回调函数                                       |
| onSearch           | (search:string, event) => void                                                   | 搜索的回调函数                                     |
| onSelect           | (item: [Option][item], selectedPaths: [Option][item][], event) => void           | 选项被点击选择后的回调函数                         |
| open               | boolean                                                                          | 是否打开                                           |
| parentSelectable   | boolean                                                                          | 设置父节点为可选                                   |
| placeholder        | ReactNode `('Select')`                                                           | 占位符                                             |
| placement          | [Placement](#code-ts-placement-code) `('bottomStart')`                           | 打开位置                                           |
| popupClassName     | string                                                                           | 设置弹出层的 CSS 类名                              |
| popupStyle         | CSSProperties                                                                    | 设置弹出层的样式                                   |
| preventOverflow    | boolean                                                                          | 防止浮动元素溢出                                   |
| renderColumn       | (childNodes: ReactNode, column: { items, parentItem, layer}) => ReactNode        | 自定义渲染选项列表                                 |
| renderExtraFooter  | () => ReactNode                                                                  | 自定义页脚内容                                     |
| renderSearchItem   | (node: ReactNode, items: [Option][item][]) => ReactNode                          | 自定义渲染搜索结果选项                             |
| renderTreeNode     | (node: ReactNode, item: [Option][item]) => ReactNode                             | 自定义选项                                         |
| renderValue        | (value:string, selectedPaths: [Option][item][], selected:ReactNode) => ReactNode | 自定义被选中的选项                                 |
| responsive         | boolean \| string `(true)`                                                       | 在小屏幕、指定断点或媒体查询匹配时使用抽屉             |
| searchable         | boolean `(true)`                                                                 | 可以搜索                                           |
| size               | 'lg' \| 'md' \| 'sm' \| 'xs' `('md')`                                            | 设置组件尺寸                                       |
| toggleAs           | ElementType `('a')`                                                              | 为组件自定义元素类型                               |
| value              | string                                                                           | 当前值（受控）                                     |
| valueKey           | string `('value')`                                                               | 设置选项值在 `data` 中的 `key`                     |

<!--{include:(_common/types/item-data-type.md)}-->
<!--{include:(_common/types/placement-start.md)}-->

[item]: #code-ts-option-code
