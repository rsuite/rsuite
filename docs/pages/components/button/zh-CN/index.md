# Button 按钮

常用的操作按钮。

## 获取组件

<!--{include:<import-guide>}-->

- `Button` 是组件中最基础的元素，可以快速创建一个带样式的按钮。

## 演示

### 默认

<!--{include:`basic.md`}-->

在浅色和深色主题下，主按钮的默认蓝色和七种预设色都使用白字。在支持的浏览器中，如果白字与背景的对比度低于 4.5:1，按钮会改用黑字。使用渐变或半透明背景时，可通过 `--rs-btn-primary-text` 显式指定文字颜色。

### 外观

`appearance` 属性设置按钮样式，选项包括: `default`, `primary`, `link`, `subtle`, `ghost`。

<!--{include:`appearance.md`}-->

### 按钮尺寸

`size` 属性设置按钮尺寸, 选项包括: `lg`, `md`, `sm`, `xs`。

<!--{include:`size.md`}-->

### 彩色按钮

`color` 属性设置按钮样式，选项包括: `red`, `orange`, `yellow`, `green`, `cyan`, `blue`, `violet`。

<!--{include:`color.md`}-->

### 图标在文字之前

<!--{include:`with-icon-before.md`}-->

### 图标在文字之后

<!--{include:`with-icon-after.md`}-->

### 适应容器宽度

<!--{include:`block.md`}-->

### 禁用

<!--{include:`disabled.md`}-->

### 激活

<!--{include:`active.md`}-->

### 可切换

按钮可以在激活和非激活状态之间切换。

<!--{include:`toggleable.md`}-->

### 加载中状态

<!--{include:`loading.md`}-->

### 自动加载

让 `onClick` 返回 Promise，`autoLoading` 会在等待期间显示加载状态并阻止重复点击。在表单中自行处理提交时，请使用 `type="button"`。如果显式设置了 `loading={true}`，Promise 完成后按钮仍会保持加载状态。

<!--{include:`auto-loading.md`}-->

## 可访问性

### ARIA 属性

- Button 具有 `button` 的角色。

### 键盘交互

- 当 Button 获得焦点时，<kbd>Space</kbd> 或 <kbd>Enter</kbd> 可以激活它。

## Props

### `<Button>`

| 属性名称    | 类型 `(默认值)`                                      | 描述                       | 版本       |
| ----------- | ---------------------------------------------------- | -------------------------- | ---------- |
| active      | boolean                                              | 激活状态                   |            |
| appearance  | [Appearance](#code-ts-appearance-code) `('default')` | 设置外观                   |            |
| as          | ElementType `('button')`                             | 为组件自定义元素类型       |            |
| block       | boolean                                              | 显示为块级元素             |            |
| children    | ReactNode                                            | 组件的内容                 |            |
| classPrefix | string `('btn')`                                     | 组件 CSS 类的前缀          |            |
| color       | [Color](#code-ts-color-code)                         | 设置颜色                   |            |
| disabled    | boolean                                              | 禁用                       |            |
| endIcon     | ReactNode                                            | 在按钮文字之后显示一个图标 |            |
| href        | string                                               | 按钮跳转链接               |            |
| autoLoading | boolean `(false)`                                    | 在 onClick 返回的 Promise 完成前显示加载状态 | ![][6.3.0] |
| onClickError | (error: unknown, event) => void                      | 处理自动加载期间抛出的错误或被拒绝的 Promise | ![][6.3.0] |
| loading     | boolean                                              | 按钮可以显示加载指示器     |            |
| onToggle    | (active: boolean, event: React.MouseEvent) => void   | 切换状态时的回调           | ![][6.0.0] |
| size        | 'lg' \| 'md' \| 'sm' \| 'xs' `('md')`                | 设置按钮尺寸               |            |
| startIcon   | ReactNode                                            | 在按钮文字之前显示一个图标 |            |
| toggleable  | boolean                                              | 可切换状态                 | ![][6.0.0] |

<!--{include:(_common/types/appearance.md)}-->
<!--{include:(_common/types/color.md)}-->
