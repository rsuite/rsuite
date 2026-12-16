# useAsyncSearch 异步搜索

在关键词变化时执行搜索，只展示当前请求的结果。

## 引入 Hook

<!--{include:<import-guide>}-->

## 演示

### 取消进行中的请求

连续输入可以替换进行中的搜索。示例在本地模拟延迟。发起 HTTP 请求时，把收到的 `signal` 传给 `fetch`，并返回匹配记录的数组。

<!--{include:`basic.md`}-->

### 重新搜索

关键词或依赖项变化、调用 `reload()` 都会重新搜索。仅更换回调不会触发搜索。将 `search` 中影响结果的外部值加入 `dependencies`。禁用或卸载时会取消当前请求。本地文本匹配可使用 [useLocaleSearch](/zh/components/use-locale-search/)。

## API

```jsx
const { items, status, loading, error, reload } = useAsyncSearch(options);
```

### 参数

| 属性         | 类型 `(默认值)`                                                        | 说明                                  |
| ------------ | ---------------------------------------------------------------------- | ------------------------------------- |
| query \*     | string                                                                 | 受控搜索文本                          |
| search \*    | ({ query, signal }) => readonly T[] \| PromiseLike&lt;readonly T[]&gt; | 返回匹配项，使用 AbortSignal 取消任务 |
| dependencies | React.DependencyList                                                   | 触发重新搜索的其他依赖                |
| enabled      | boolean `(true)`                                                       | 禁用时取消搜索并清空结果              |

### 返回值

| 属性    | 类型                                        | 说明                                 |
| ------- | ------------------------------------------- | ------------------------------------ |
| items   | T[]                                         | 搜索结果，等待、禁用或失败时为空数组 |
| status  | 'idle' \| 'pending' \| 'success' \| 'error' | 当前请求状态                         |
| loading | boolean                                     | 是否正在搜索                         |
| error   | Error \| null                               | 当前搜索错误                         |
| reload  | () => void                                  | 重新搜索当前关键词                   |
