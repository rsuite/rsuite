# Splitter

Divide a workspace into panels that users can resize by dragging a separator or using the keyboard.

## Import

<!--{include:<import-guide>}-->

## Examples

### Panel sizes

Place `Splitter.Panel` elements directly inside `Splitter`. Supply one percentage per panel, adding up to 100. In controlled mode, pass the new `sizes` back from `onResize` while dragging. Use `onResizeEnd` to save the final layout.

<!--{include:`basic.md`}-->

### Keyboard controls

Give each panel an accessible name. Tab to a separator and use the arrow keys along the layout axis. Hold Shift for ten times the step. Invalid size totals or limits disable resizing. A vertical layout needs a container with a defined height.

## Props

### `<Splitter>`

| Property      | Type `(Default)`                            | Description                                     |
| ------------- | ------------------------------------------- | ----------------------------------------------- |
| orientation   | 'horizontal' \| 'vertical' `('horizontal')` | Arrange panels side by side or top to bottom    |
| defaultSizes  | number[]                                    | Initial percentages, equal by default           |
| sizes         | number[]                                    | Controlled percentages in panel order           |
| keyboardStep  | number `(1)`                                | Percentage points per arrow key press           |
| disabled      | boolean `(false)`                           | Disable all separators                          |
| dir           | 'ltr' \| 'rtl'                              | Override the provider’s layout direction        |
| onResizeStart | (sizes: number[], event) => void            | Called when resizing starts                     |
| onResize      | (sizes: number[], event) => void            | Called with the new percentages                 |
| onResizeEnd   | (sizes: number[], event) => void            | Called after a pointer gesture or keyboard step |

### `<Splitter.Panel>`

| Property  | Type             | Description                                    |
| --------- | ---------------- | ---------------------------------------------- |
| minSize   | number `(0)`     | Smallest allowed percentage                    |
| maxSize   | number `(100)`   | Largest allowed percentage                     |
| resizable | boolean `(true)` | Allow adjacent separators to resize this panel |
| id        | string           | Connect the panel and its separator            |
