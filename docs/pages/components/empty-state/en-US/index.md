# EmptyState

Explain why a view is empty and offer an action that helps the user continue.

## Import

<!--{include:<import-guide>}-->

## Examples

### Clear a filter

A search with no matches and an empty collection need different actions. Let users clear a filter or create their first item. Pass buttons and links as children so that they remain interactive.

<!--{include:`basic.md`}-->

### Accessibility

Match `headingLevel` to the page outline. The icon is decorative and hidden from screen readers. For changing search results, announce the result count in a separate live region.

## Props

### `<EmptyState>`

| Property     | Type `(Default)`                 | Description                            |
| ------------ | -------------------------------- | -------------------------------------- |
| title        | ReactNode                        | Heading that describes the empty state |
| description  | ReactNode                        | Additional guidance                    |
| icon         | ReactNode                        | Decorative icon or illustration        |
| children     | ReactNode                        | Actions such as a reset button         |
| size         | 'sm' \| 'md' \| 'lg' `('md')`    | Size of the empty state                |
| align        | 'start' \| 'center' `('center')` | Align to the logical start or center   |
| headingLevel | 1 \| 2 \| 3 \| 4 \| 5 \| 6 `(3)` | HTML heading level                     |
