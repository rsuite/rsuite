# InputPicker 输入选择器

带文本框输入的单项选择器

## 获取组件

<!--{include:<import-guide>}-->

## 演示

### 默认

<!--{include:`basic.md`}-->

### 尺寸

<!--{include:`size.md`}-->

### 撑满

<!--{include:`block.md`}-->

### 分组

<!--{include:`group.md`}-->

### 可新建

<!--{include:`creatable.md`}-->

### 自定义选项

<!--{include:`custom.md`}-->

### 禁用与只读

<!--{include:`disabled.md`}-->

### 异步

<!--{include:`async.md`}-->

### 受控

<!--{include:`controlled.md`}-->

## 响应式

默认仅在 `searchable={false}` 时，弹出层会在超小屏幕上转换为全宽 Drawer。设置 `responsive` 可强制启用支持搜索的 Drawer；设置 `responsive={false}` 则始终保持定位浮层。

可通过 `responsive="mdDown"` 或 `responsive="(max-width: 1279px)"` 指定何时切换为抽屉。媒体查询匹配状态变化时，已打开的浮层也会随之调整。

<!--{include:<example-responsive>}-->

## 可访问性

### ARIA 属性

- 当 Picker 渲染可编辑输入框时，该输入框的 `role` 为 `combobox`，`id`、`tabIndex` 和 ARIA 属性应用于输入框；Picker handle 仍指向切换区域。设置 `searchable={false}` 时，切换区域为 combobox。
- 使用方向键切换选项时，DOM 焦点保留在输入框，允许继续输入；`aria-activedescendant` 指向当前已渲染的高亮选项。
- 使用响应式弹窗时，外部触发器的 `aria-haspopup` 为 `dialog`，弹窗内的搜索输入框控制列表框。
- 有 `aria-haspopup="listbox"` 属性来指示 combobox 有一个弹出的列表框。
- 有 `aria-expanded` 属性来指示列表框是否打开。
- 有 `aria-controls` 属性来指示列表框元素的 ID。
- 有 `aria-activedescendant` 属性来指示焦点选项的 ID。
- 当设置了 `label`, `aria-labelledby` 属性被添加到 combobox 元素和 listbox 元素上，并将值设置为 `label` 的 `id` 属性值。

### 键盘交互

- <kbd>↓</kbd> - 高亮下一个选项。
- <kbd>↑</kbd> - 高亮上一个选项。
- <kbd>Enter</kbd> - 选择焦点选项。
- <kbd>Esc</kbd> - 关闭列表框。
- <kbd>Tab</kbd> - 关闭列表框并移动到下一个控件。输入框中的 Home、End 和左右方向键保留文本编辑行为。

## Props

<!--{include:(_common/types/item-data-type.md)}-->
<!--{include:(_common/types/placement.md)}-->

### `<InputPicker>`

| 属性名称                  | 类型`(默认值)`                                                        | 描述                                               |
| ------------------------- | --------------------------------------------------------------------- | -------------------------------------------------- |
| block                     | boolean                                                               | 堵塞整行                                           |
| caretAs                   | ElementType                                                           | 自定义右侧箭头图标的组件                           |
| classPrefix               | string `('picker')`                                                   | 组件 CSS 类的前缀                                  |
| cleanable                 | boolean `(true)`                                                      | 可以清除                                           |
| container                 | HTMLElement \|(() => HTMLElement)                                     | 设置渲染的容器                                     |
| creatable                 | boolean                                                               | 设置可以新建选项                                   |
| data \*                   | [Option][item][]                                                      | 组件数据                                           |
| defaultValue              | string                                                                | 默认值（非受控）                                   |
| form                      | string                                                                | 接收选中值的原生表单 ID                                  |
| name                      | string                                                                | 原生表单提交时使用的字段名                                  |
| disabled                  | boolean                                                               | 禁用组件                                           |
| disabledItemValues        | string[]                                                              | 禁用选项                                           |
| groupBy                   | string                                                                | 设置分组条件在 `data` 中的 `key`                   |
| labelKey                  | string `('label')`                                                    | 设置选项显示内容在 `data` 中的 `key`               |
| listboxMaxHeight          | number `(320)`                                                        | 设置 Listbox 的最大高度                            |
| listProps                 | [ListProps][listprops]                                                | 虚拟化长列表的相关属性                             |
| loading                   | boolean `(false)`                                                     | 是否显示一个加载中状态指示器                       |
| locale                    | [PickerLocaleType](/zh/guide/i18n/#pickers)                           | 定义本地化设置，使组件文本根据用户地区显示相应语言 |
| onChange                  | (value:string, event) => void                                         | `value` 发生改变时的回调函数                       |
| onClean                   | (event) => void                                                       | 清空值时触发回调                                   |
| onClose                   | () => void                                                            | 关闭回调函数                                       |
| onCreate                  | (value: string, item: [Option][item], event) => void                  | 在设置 `creatable`，创建新选项后的回调函数         |
| onEnter                   | () => void                                                            | 显示前动画过渡的回调函数                           |
| onEntered                 | () => void                                                            | 显示后动画过渡的回调函数                           |
| onEntering                | () => void                                                            | 显示中动画过渡的回调函数                           |
| onExit                    | () => void                                                            | 退出前动画过渡的回调函数                           |
| onExited                  | () => void                                                            | 退出后动画过渡的回调函数                           |
| onExiting                 | () => void                                                            | 退出中动画过渡的回调函数                           |
| onGroupTitleClick         | (event) => void                                                       | 点击分组标题的回调函数                             |
| onOpen                    | () => void                                                            | 打开回调函数                                       |
| onSearch                  | (search:string, event) => void                                        | 搜索的回调函数                                     |
| onSelect                  | (value:string, item: [Option][item] , event) => void                  | 选项被点击选择后的回调函数                         |
| open                      | boolean                                                               | 是否打开                                           |
| placeholder               | ReactNode `('Select')`                                                | 占位符                                             |
| placement                 | [Placement](#code-ts-placement-code)`('bottomStart')`                 | 位置                                               |
| popupClassName            | string                                                                | 自定义弹出框的 className                           |
| popupStyle                | CSSProperties                                                         | 自定义弹出框的样式                                 |
| preventOverflow           | boolean                                                               | 防止浮动元素溢出                                   |
| renderExtraFooter         | () => ReactNode                                                       | 自定义页脚内容                                     |
| renderListbox             | (listbox: ReactNode) => ReactNode                                     | 自定义渲染 Listbox                                 |
| renderOption              | (label: ReactNode, item: [Option][item]) => ReactNode                 | 自定义选项                                         |
| renderOptionGroup         | (title: ReactNode, item: [Option][item]) => ReactNode                 | 自定义选项组                                       |
| renderValue               | (value: string, item: [Option][item],selected:ReactNode) => ReactNode | 自定义渲染被选中的选项                             |
| responsive                | boolean \| string                                                     | 在小屏幕、指定断点或媒体查询匹配时使用抽屉                  |
| searchable                | boolean `(true)`                                                      | 可以搜索                                           |
| searchBy                  | (keyword: string, label: ReactNode, item: [Option][item]) => boolean  | 自定义搜索规则                                     |
| shouldDisplayCreateOption | (searchKeyword: string, filteredData: InputOption[]) => boolean       | 自定义何时显示/隐藏"新建选项"操作                  |
| size                      | 'lg' \| 'md' \| 'sm' \| 'xs' `('md')`                                 | 设置组件尺寸                                       |
| sort                      | (isGroup: boolean) => (a: any, b: any) => number                      | 对选项排序                                         |
| toggleAs                  | ElementType `('a')`                                                   | 为组件自定义元素类型                               |
| value                     | string                                                                | 当前值（受控）,                                    |
| valueKey                  | string `('value')`                                                    | 设置选项值在 `data` 中的 `key`                     |
| virtualized               | boolean                                                               | 是否开启虚拟列表                                   |

<!--{include:(_common/types/item-data-type.md)}-->
<!--{include:(_common/types/placement.md)}-->
<!--{include:(_common/types/list-props.md)}-->

[item]: #code-ts-option-code
[listprops]: #code-ts-list-props-code
