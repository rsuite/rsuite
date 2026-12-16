# ColorPicker

Choose an sRGB color with a swatch, channel controls or a text value.

## Import

<!--{include:<import-guide>}-->

## Examples

### Presets and opacity

Use a string or a labeled swatch in `presets`. Values accept hex, `rgb()`, `hsl()` and `transparent`, including alpha where supported. Changing the output format affects the next edit and preserves the current value. Clearing emits `null`.

<!--{include:`basic.md`}-->

### Keyboard and forms

Give the trigger a label. Enter, Space or Arrow Down opens the editor. Use the arrow keys to adjust a channel. In the format control, choose HEX, RGB, or HSL with a click or the arrow keys. Text commits on Enter or blur. Invalid text leaves the last valid selection intact. A named picker submits the color string or an empty string when cleared.

## Props

### `<ColorPicker>`

| Property       | Type `(Default)`                       | Description                                        |
| -------------- | -------------------------------------- | -------------------------------------------------- |
| value          | string \| null                         | Controlled color                                   |
| defaultValue   | string \| null                         | Initial color                                      |
| label          | ReactNode                              | Label before the current color                     |
| presets        | (string \| ColorPickerPreset)[]        | Swatches as strings or `{ value, label }` objects  |
| format         | 'hex' \| 'rgb' \| 'hsl'                | Controlled output format                           |
| defaultFormat  | 'hex' \| 'rgb' \| 'hsl' `('hex')`      | Initial output format                              |
| disableAlpha   | boolean `(false)`                      | Hide opacity controls and make edits opaque        |
| name           | string                                 | Native form field name                             |
| form           | string                                 | ID of the owning form                              |
| readOnly       | boolean                                | Keep the value and prevent editing                 |
| disabled       | boolean                                | Disable editing and omit the field from submission |
| onChange       | (value: string \| null, event) => void | Called when the color changes                      |
| onFormatChange | (format: ColorFormat, event) => void   | Called when the user switches format               |
| onClean        | (event) => void                        | Called when the selection is cleared               |
