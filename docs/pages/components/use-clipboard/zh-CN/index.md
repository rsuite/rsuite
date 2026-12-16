# useClipboard 剪贴板

在用户操作时复制文本，显示成功或失败反馈，无需手动管理计时器。

## 引入 Hook

<!--{include:<import-guide>}-->

## 演示

### 复制链接

在点击事件中调用 `copy(text)`。浏览器需要安全上下文和剪贴板权限。无法访问时，保留可选中的文本，方便用户手动复制。

<!--{include:`basic.md`}-->

### 操作反馈

`copied` 默认在两秒后重置。设置 `timeout` 为 0 可保留反馈。`reset()` 清除成功和错误状态，并忽略尚未完成的结果。只有最后一次操作会更新反馈。

## API

```jsx
const { copy, copied, error, reset } = useClipboard(options);
```

### 参数

| 属性    | 类型 `(默认值)` | 说明                   |
| ------- | --------------- | ---------------------- |
| timeout | number `(2000)` | 清除成功反馈前的毫秒数 |

### 返回值

| 属性   | 类型                                     | 说明                 |
| ------ | ---------------------------------------- | -------------------- |
| copy   | (text: string) => Promise&lt;boolean&gt; | 返回写入是否成功     |
| copied | boolean                                  | 最近一次写入是否成功 |
| error  | Error \| null                            | 最近一次写入错误     |
| reset  | () => void                               | 清除反馈             |
