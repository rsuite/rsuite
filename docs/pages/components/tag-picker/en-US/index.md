# TagPicker

Multi-select by tag and support new options

## Import

<!--{include:<import-guide>}-->

## Examples

### Basic

<!--{include:`basic.md`}-->

### Size

Supports four sizes: `lg`, `md`, `sm`, and `xs`.

<!--{include:`size.md`}-->

### Block

Set the `block` property to make the picker fill its parent container.

<!--{include:`block.md`}-->

### Group

Use the `groupBy` property to display options in groups.

<!--{include:`group.md`}-->

### Creatable

Enable the `creatable` property to allow creating new options.

<!--{include:`creatable.md`}-->

### Custom

Customize tag and option rendering using `renderValue`, `renderOption`, and other render props.

<!--{include:`custom.md`}-->

### Disabled and Read Only

Supports `disabled` to disable the entire picker, `readOnly` for read-only state, and `disabledItemValues` to disable specific options.

<!--{include:`disabled.md`}-->

### Async Loading

Implement async search and loading of options using the `onSearch` callback.

<!--{include:`async.md`}-->

## Responsive

By default, the popup becomes a full-width Drawer on extra-small screens only when `searchable={false}`. Set `responsive` to force a searchable Drawer, or `responsive={false}` to always keep a positioned popup.

Pass `responsive="mdDown"` or `responsive="(max-width: 1279px)"` to choose when the popup switches to a Drawer. An open popup follows changes to the query.

<!--{include:<example-responsive>}-->

## Accessibility

### ARIA properties

- When the picker has an editable input, it has role `combobox`. Its `id`, `tabIndex`, and ARIA properties belong to the input; the picker handle still targets the toggle frame. With `searchable={false}`, the toggle is the combobox.
- Arrow navigation keeps DOM focus on the editable input so that you can continue typing. `aria-activedescendant` references the highlighted option while it is mounted.
- In a responsive dialog, the external trigger has `aria-haspopup="dialog"`; the dialog search input controls the listbox.
- Has the `aria-haspopup="listbox"` attribute to indicate that the combobox has a popup listbox.
- Has the `aria-expanded` attribute to indicate whether the listbox is open or not.
- Has the `aria-controls` attribute to indicate the ID of the listbox element.
- Has the `aria-activedescendant` attribute to indicate the ID of the focused option.
- When `label` is set, the `aria-labelledby` attribute is added to the combobox element and the listbox element and is set to the value of the `id` attribute of `label`.
- listbox has the `aria-multiselectable=true` attribute to indicate that the listbox is multi-selectable.

### Keyboard interactions

- <kbd>↓</kbd> - Highlight the next option.
- <kbd>↑</kbd> - Highlight the previous option.
- <kbd>Enter</kbd> - Select the focused option.
- <kbd>Esc</kbd> - Close the listbox.
- <kbd>Tab</kbd> - Close the listbox and move to the next control. Home, End, and left/right arrows retain their text editing behavior in the editable input.

## Props

### `<TagPicker>`

| Property           | Type`(Default)`                                                          | Description                                             |
| ------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------- |
| cacheData          | [Option][item][]                                                         | Option to cache `value` when searching asynchronously   |
| classPrefix        | string `('picker')`                                                      | The prefix of the component CSS class                   |
| cleanable          | boolean `(true)`                                                         | Whether the selected value can be cleared               |
| container          | HTMLElement \| (() => HTMLElement)                                       | Sets the rendering container                            |
| creatable          | boolean                                                                  | Allow creating new options                              |
| data \*            | [Option][item][]                                                         | The data of component                                   |
| defaultValue       | string[]                                                                 | Default values of the selected items                    |
| form               | string                                                                   | ID of the native form that receives the selected value  |
| name               | string                                                                   | Field name used when submitting the native form         |
| disabled           | boolean                                                                  | Whether to disable the component                        |
| disabledItemValues | string[]                                                                 | Values of disabled items                                |
| groupBy            | string                                                                   | Key for grouping data items                             |
| labelKey           | string `('label')`                                                       | Key for the label in data items                         |
| listboxMaxHeight   | number `(320)`                                                           | Maximum height of the listbox                           |
| listProps          | [ListProps][listprops]                                                   | Properties of virtualized lists                         |
| loading            | boolean `(false)`                                                        | Whether to display a loading state indicator            |
| locale             | [PickerLocaleType](/guide/i18n/#pickers)                                 | Locale settings for component text                      |
| onChange           | (value:string[], event) => void                                          | Callback fired when value changes                       |
| onClean            | (event) => void                                                          | Callback fired when value is cleared                    |
| onClose            | () => void                                                               | Callback fired when component closes                    |
| onCreate           | (value: string[], item: [Option][item], event) => void                   | Callback fired when a new option is created             |
| onEnter            | () => void                                                               | Callback fired before overlay transitions in            |
| onEntered          | () => void                                                               | Callback fired after overlay finishes transitioning in  |
| onEntering         | () => void                                                               | Callback fired as overlay begins to transition in       |
| onExit             | () => void                                                               | Callback fired right before overlay transitions out     |
| onExited           | () => void                                                               | Callback fired after overlay finishes transitioning out |
| onExiting          | () => void                                                               | Callback fired as overlay begins to transition out      |
| onGroupTitleClick  | (event) => void                                                          | Callback fired when group title is clicked              |
| onOpen             | () => void                                                               | Callback fired when component opens                     |
| onSearch           | (search:string, event) => void                                           | Callback fired when search is performed                 |
| onSelect           | (value:string[], item: [Option][item] , event) => void                   | Callback fired when an item is selected                 |
| onTagRemove        | (value: string, event: MouseEvent) => void                               | Callback fired when a tag is removed                    |
| open               | boolean                                                                  | Whether the component is open                           |
| placeholder        | ReactNode `('Select')`                                                   | Placeholder text                                        |
| placement          | [Placement](#code-ts-placement-code)`('bottomStart')`                    | The placement of the component                          |
| popupClassName     | string                                                                   | Custom CSS class for the popup                          |
| popupStyle         | CSSProperties                                                            | Custom style for the popup                              |
| preventOverflow    | boolean                                                                  | Prevent floating element overflow                       |
| renderCheckbox     | (checkboxProps: CheckboxProps) => ReactNode                              | Custom render function for option checkboxes            |
| renderExtraFooter  | () => ReactNode                                                          | Custom render function for extra footer                 |
| renderListbox      | (listbox: ReactNode) => ReactNode                                        | Custom render function for listbox                      |
| renderOption       | (label:ReactNode, item: [Option][item]) => ReactNode                     | Custom render function for options                      |
| renderOptionGroup  | (groupTitle: ReactNode, item: [Option][item]) => ReactNode               | Custom render function for option groups                |
| renderValue        | (value: string[], items:[Option][item][], tags:ReactNode[]) => ReactNode | Custom render function for selected items               |
| responsive         | boolean \| string                                                        | Use a Drawer on small screens, at a breakpoint or for a matching media query |
| searchable         | boolean `(true)`                                                         | Whether the component is searchable                     |
| searchBy           | (keyword: string, label: ReactNode, item: [Option][item]) => boolean     | Custom search rules                                     |
| size               | 'lg' \| 'md' \| 'sm' \| 'xs' `('md')`                                    | The size of the component                               |
| sort               | (isGroup: boolean) => (a: any, b: any) => number                         | Sort function for options                               |
| tagProps           | [TagProps][tagprops]                                                     | Properties for the Tag component                        |
| toggleAs           | ElementType `('a')`                                                      | Custom component for the toggle                         |
| trigger            | 'Enter' \| 'Space' \| 'Comma' `('Enter')`                                | Trigger for creating tags                               |
| value              | string[]                                                                 | Current values of the selected items (controlled)       |
| valueKey           | string `('value')`                                                       | Key for the value in data items                         |
| virtualized        | boolean                                                                  | Whether to use virtualized list                         |

<!--{include:(_common/types/item-data-type.md)}-->
<!--{include:(_common/types/placement.md)}-->
<!--{include:(_common/types/list-props.md)}-->

[listprops]: #code-ts-list-props-code
[tagprops]: https://rsuitejs.com/components/tag#Props
[item]: #code-ts-option-code
