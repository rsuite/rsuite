# Agent Skills

通过 [Agent Skills](https://agentskills.io/home) 让 AI 助手使用 React Suite 构建界面。

## 什么是 Skills？

Agent Skills 是一种可移植的格式，为 AI 助手提供对某个库的深入、结构化认知 —— 包括组件、模式、主题与最佳实践。启用 Skill 后，AI 助手会自动遵循 React Suite 的规范，而不是凭空猜测。

## 安装

使用 `skills` CLI 安装 React Suite Skill：

```bash
npx skills add rsuite/rsuite
```

支持的客户端包括 Claude Code、Cursor、Windsurf、OpenCode 以及任何兼容 Agent Skills 格式的工具。

## 使用

安装后 AI 助手会自动发现 Skill，您也可以显式调用：

```
/rsuite
```

然后让 AI 助手：

- 使用 React Suite 构建页面和组件
- 使用 `Form`、`Form.Control` 和 `Schema` 组合表单
- 通过 CSS 变量（`--rs-*`）定制主题
- 在亮色、暗色、高对比度模式之间切换
- 通过 `CustomProvider` 配置国际化与 RTL

对于更丰富的实时组件数据，推荐同时使用 [MCP Server](/guide/mcp-server)。

## 包含内容

- **组件指南** —— 何时使用 `Button`、`Form`、`Table`、`DatePicker`、`Dropdown`、`Message` 等 80+ 组件
- **组合模式** —— `as` 属性、`render*` 子部件覆盖、`CustomProvider` 全局配置
- **主题** —— CSS 变量、暗色模式、自定义颜色、`classPrefix`
- **表单处理** —— `Schema` 校验、`Form.Group`、`Form.Control`
- **图标** —— 集成 `@rsuite/icons`
- **Do / Don't** 规则，避免常见陷阱

## 结构

```
skills/rsuite/
├── SKILL.md                        # 主 Skill 定义
├── README.md
└── scripts/                        # 工具脚本（Node 18+）
    ├── list_components.mjs
    ├── compact.mjs
    ├── get_component_props.mjs
    ├── list_hooks.mjs
    ├── get_hook.mjs
    ├── list_recipes.mjs
    ├── find_recipe.mjs
    ├── get_recipe.mjs
    ├── recipe-search.mjs
    ├── recipe-search.d.mts
    ├── recipes.mjs
    └── search_components.mjs
```

在技能目录中运行 `node scripts/get_component_props.mjs Col --compact`，可精简查询组件属性。省略 `--compact` 可查看全部描述。脚本也支持 `Table.Cell` 等子组件名。

运行 `node scripts/get_hook.mjs useAsyncSearch`，可查看调用签名、相关类型和 TypeScript 示例。也可以使用 `list_hooks.mjs` 返回的 ID `use-async-search`。

## 查找业务示例

用中文或英文描述业务需求，即可搜索[示例目录](/react/recipes/index.json)。在技能目录中运行以下命令。

```bash
node scripts/find_recipe.mjs "在弹窗编辑成员邮箱，保存后保留当前页码"
```

只有一个匹配时，返回值包含摘要和 `code` 字段中的 TSX 源码。多个匹配时，`matches` 列出候选摘要。没有匹配时，`matches` 为空数组。加上 `--code` 可只输出源码，此时需要唯一匹配。

如果想先查看摘要，再按 ID 获取源码，也可以分两步查询。

```bash
node scripts/list_recipes.mjs --limit 1 "在弹窗编辑成员邮箱，保存后保留当前页码"
node scripts/get_recipe.mjs member-editor --code
```

第一条命令只返回排名第一的示例摘要和组件名。省略 `--limit` 可查看全部匹配结果。用 `"Table Modal"` 查询时，结果必须同时包含这两个组件。没有合适的示例时，可单独查询组件或 Hook。

每个示例都是独立的 TSX 文件。成员编辑示例需要传入成员列表和异步回调 `onSave(id, email)`。保存成功后更新列表，保存失败时让 Promise 拒绝，弹窗会保留草稿以便重试。省略 `--code` 可获得含说明和源码的 JSON。

## 相关文档

- [MCP Server](/guide/mcp-server) —— 为 AI 助手提供实时组件文档
- [LLMs.txt](/guide/llms) —— 面向 LLM 的完整文档
- [Agent Skills 规范](https://agentskills.io/home)
- [Claude Agent Skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- [Cursor Skills](https://cursor.com/docs/context/skills)
- [OpenCode Skills](https://opencode.ai/docs/skills)
