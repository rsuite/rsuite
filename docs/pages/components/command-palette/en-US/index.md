# CommandPalette

Find and run an application command from a searchable dialog.

## Import

<!--{include:<import-guide>}-->

## Examples

### Grouped commands

Control the dialog with `open` and `onClose`. Each item needs a string `label` and a string or numeric `value`. Add `group`, `keywords`, `description`, `icon`, `disabled` or a visual `shortcut` hint. Register keyboard shortcuts in your application.

<!--{include:`basic.md`}-->

### Search and selection

Arrow keys move between enabled options. Enter runs the active command and Escape closes the dialog. Keep buttons and links in `footer`. For remote results, pass the query to [useAsyncSearch](/components/use-async-search/), provide its `items` and `loading`, and set `filter={false}`. This avoids filtering the results twice.

## Props

### `<CommandPalette>`

| Property           | Type `(Default)`                   | Description                                                          |
| ------------------ | ---------------------------------- | -------------------------------------------------------------------- |
| title \*           | ReactNode                          | Visible dialog title and accessible name                             |
| data \*            | readonly CommandDataItem[]         | Immutable command records                                            |
| open               | boolean                            | Control whether the dialog is visible                                |
| onClose            | () => void                         | Update the controlled open state                                     |
| onSelect           | (value, item, event) => void       | Receive the original record. Prevent the default action to stay open |
| closeOnSelect      | boolean `(true)`                   | Request closing after selection                                      |
| searchValue        | string                             | Controlled query                                                     |
| defaultSearchValue | string                             | Initial query                                                        |
| onSearch           | (query: string, event) => void     | Handle query edits                                                   |
| filter             | boolean `(true)`                   | Match labels, groups and keywords locally                            |
| loading            | boolean                            | Block selection while results load                                   |
| searchLocale       | string \| readonly string[]        | Override the provider locale for matching                            |
| collatorOptions    | Intl.CollatorOptions               | Configure locale-aware comparison                                    |
| inputProps         | CommandPaletteInputProps           | Native search input attributes                                       |
| inputRef           | React.Ref&lt;HTMLInputElement&gt;  | Reference to the search input                                        |
| renderItem         | (item) => ReactNode                | Customize noninteractive option content                              |
| renderEmpty        | (query: string) => ReactNode       | Show an empty result message                                         |
| renderError        | (error: Error, retry) => ReactNode | Show a search error and a retry action                               |
| footer             | ReactNode                          | Place additional actions below the options                           |
