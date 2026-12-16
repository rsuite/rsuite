# ColorPicker 颜色选择器

通过预设色块、通道滑块或文本输入选择 sRGB 颜色。

## 获取组件

<!--{include:<import-guide>}-->

## 演示

### 预设色与透明度

`presets` 可以包含颜色字符串或带名称的色块。支持十六进制、`rgb()`、`hsl()` 和 `transparent`，也支持带透明度的颜色。切换输出格式会保留当前值，下次编辑时才按新格式输出。清空时返回 `null`。

<!--{include:`basic.md`}-->

### 键盘与表单

为触发按钮提供标签。按回车、空格或下方向键打开编辑器，用方向键调整通道。点击 HEX、RGB 或 HSL 可切换格式，聚焦格式选项后也可以用方向键切换。文本在按回车或失焦时提交，输入无效时保留上次有效的选择。设置 `name` 后，表单提交颜色字符串，清空后提交空字符串。

## Props

### `<ColorPicker>`

| 属性           | 类型 `(默认值)`                        | 说明                                     |
| -------------- | -------------------------------------- | ---------------------------------------- |
| value          | string \| null                         | 受控颜色                                 |
| defaultValue   | string \| null                         | 初始颜色                                 |
| label          | ReactNode                              | 在颜色前显示的标签                       |
| presets        | (string \| ColorPickerPreset)[]        | 颜色字符串或 `{ value, label }` 色块对象 |
| format         | 'hex' \| 'rgb' \| 'hsl'                | 受控输出格式                             |
| defaultFormat  | 'hex' \| 'rgb' \| 'hsl' `('hex')`      | 初始输出格式                             |
| disableAlpha   | boolean `(false)`                      | 隐藏透明度控件，编辑时输出不透明颜色     |
| name           | string                                 | 原生表单字段名                           |
| form           | string                                 | 所属表单的 ID                            |
| readOnly       | boolean                                | 保留值并禁止编辑                         |
| disabled       | boolean                                | 禁用并从提交数据中排除此字段             |
| onChange       | (value: string \| null, event) => void | 颜色改变时调用                           |
| onFormatChange | (format: ColorFormat, event) => void   | 切换格式时调用                           |
| onClean        | (event) => void                        | 清空时调用                               |
