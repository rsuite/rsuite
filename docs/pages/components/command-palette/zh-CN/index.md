# CommandPalette 命令面板

在对话框中搜索并执行应用命令。

## 获取组件

<!--{include:<import-guide>}-->

## 演示

### 命令分组

通过 `open` 和 `onClose` 控制对话框。每条命令需要字符串 `label` 和字符串或数字 `value`。可添加 `group`、`keywords`、`description`、`icon`、`disabled` 或快捷键提示 `shortcut`。快捷键由应用自行注册。

<!--{include:`basic.md`}-->

### 搜索与选择

用上下方向键移动到可用选项，回车执行当前命令，Esc 关闭对话框。请将按钮和链接放在 `footer` 中。远程搜索时，将关键词传给 [useAsyncSearch](/zh/components/use-async-search/)，使用它返回的 `items` 和 `loading`，并设置 `filter={false}` 避免重复过滤。

## Props

### `<CommandPalette>`

| 属性               | 类型 `(默认值)`                    | 说明                                 |
| ------------------ | ---------------------------------- | ------------------------------------ |
| title \*           | ReactNode                          | 对话框标题和无障碍名称               |
| data \*            | readonly CommandDataItem[]         | 不可变的命令数组                     |
| open               | boolean                            | 控制对话框是否显示                   |
| onClose            | () => void                         | 更新打开状态                         |
| onSelect           | (value, item, event) => void       | 接收原始记录，阻止默认行为可保持打开 |
| closeOnSelect      | boolean `(true)`                   | 选择后请求关闭                       |
| searchValue        | string                             | 受控关键词                           |
| defaultSearchValue | string                             | 初始关键词                           |
| onSearch           | (query: string, event) => void     | 关键词变化时调用                     |
| filter             | boolean `(true)`                   | 在本地匹配标题、分组和关键词         |
| loading            | boolean                            | 加载时禁止选择                       |
| searchLocale       | string \| readonly string[]        | 覆盖搜索匹配使用的语言环境           |
| collatorOptions    | Intl.CollatorOptions               | 配置语言相关的比较规则               |
| inputProps         | CommandPaletteInputProps           | 搜索框原生属性                       |
| inputRef           | React.Ref&lt;HTMLInputElement&gt;  | 搜索框引用                           |
| renderItem         | (item) => ReactNode                | 自定义选项的非交互内容               |
| renderEmpty        | (query: string) => ReactNode       | 自定义无结果提示                     |
| renderError        | (error: Error, retry) => ReactNode | 显示搜索错误和重试操作               |
| footer             | ReactNode                          | 在选项下方显示其他操作               |
