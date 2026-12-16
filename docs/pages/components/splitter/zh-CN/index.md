# Splitter 分割面板

把工作区分成可调整大小的面板。用户可以拖动分隔条，也可以用键盘精确调整宽度或高度。

## 获取组件

<!--{include:<import-guide>}-->

## 演示

### 面板尺寸

把 `Splitter.Panel` 作为 `Splitter` 的直接子元素。每个面板对应一个百分比，总和为 100。使用受控的 `sizes` 时，在 `onResize` 中及时更新尺寸，在 `onResizeEnd` 中保存布局。

<!--{include:`basic.md`}-->

### 键盘操作

为每个面板设置无障碍名称。用 Tab 聚焦分隔条，按布局方向的方向键调整尺寸，按住 Shift 可将步长放大十倍。总和或上下限无效时无法调整尺寸。垂直布局需要为容器指定高度。

## Props

### `<Splitter>`

| 属性          | 类型 `(默认值)`                             | 说明                             |
| ------------- | ------------------------------------------- | -------------------------------- |
| orientation   | 'horizontal' \| 'vertical' `('horizontal')` | 水平并排或垂直排列               |
| defaultSizes  | number[]                                    | 初始百分比，默认等分             |
| sizes         | number[]                                    | 按面板顺序指定受控百分比         |
| keyboardStep  | number `(1)`                                | 方向键每次调整的百分点           |
| disabled      | boolean `(false)`                           | 禁用全部分隔条                   |
| dir           | 'ltr' \| 'rtl'                              | 覆盖全局布局方向                 |
| onResizeStart | (sizes: number[], event) => void            | 开始调整时调用                   |
| onResize      | (sizes: number[], event) => void            | 调整时返回新的百分比             |
| onResizeEnd   | (sizes: number[], event) => void            | 拖动结束或完成一次键盘调整时调用 |

### `<Splitter.Panel>`

| 属性      | 类型             | 说明                     |
| --------- | ---------------- | ------------------------ |
| minSize   | number `(0)`     | 最小占比                 |
| maxSize   | number `(100)`   | 最大占比                 |
| resizable | boolean `(true)` | 允许相邻分隔条调整此面板 |
| id        | string           | 关联面板与分隔条的标识   |
