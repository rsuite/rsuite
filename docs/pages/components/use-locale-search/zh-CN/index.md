# useLocaleSearch 本地化搜索

根据语言环境比较文本，搜索本地记录时保留完整的字素边界。

## 引入 Hook

<!--{include:<import-guide>}-->

## 演示

### 匹配带重音的文本

输入 `cafe` 可匹配 `Café`。保持 `items` 数组引用稳定，数据变化时再传入新的数组以触发搜索。

<!--{include:`basic.md`}-->

### 比较规则

默认使用 `CustomProvider` 的语言环境和基础敏感度。若要区分重音，将 `collatorOptions` 设为 `{ sensitivity: 'accent' }`。如果 `getText` 读取的外部值变化时需要重新搜索，请将其加入 `dependencies`。

## API

```jsx
const { items, status, loading, error, reload } = useLocaleSearch(options);
```

### 参数

| 属性            | 类型 `(默认值)`                                         | 说明                     |
| --------------- | ------------------------------------------------------- | ------------------------ |
| items \*        | readonly T[]                                            | 待搜索的数据             |
| query \*        | string                                                  | 受控搜索文本             |
| getText \*      | (item: T) => string                                     | 从记录中提取文本         |
| match           | 'contains' \| 'startsWith' \| 'endsWith' `('contains')` | 匹配位置                 |
| locale          | string \| readonly string[]                             | 覆盖全局语言环境         |
| collatorOptions | Intl.CollatorOptions                                    | 配置语言相关的比较规则   |
| dependencies    | React.DependencyList                                    | 触发重新搜索的其他依赖   |
| enabled         | boolean `(true)`                                        | 禁用时取消搜索并清空结果 |

### 返回值

| 属性    | 类型                                        | 说明         |
| ------- | ------------------------------------------- | ------------ |
| items   | T[]                                         | 匹配的记录   |
| status  | 'idle' \| 'pending' \| 'success' \| 'error' | 当前搜索状态 |
| loading | boolean                                     | 是否正在搜索 |
| error   | Error \| null                               | 当前搜索错误 |
| reload  | () => void                                  | 重新执行搜索 |
