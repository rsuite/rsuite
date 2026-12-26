# 连接 AI

让编程助手查阅 React Suite 的组件 API、业务示例和设计规范。

## 选择接入方式

| 资源 | 适用场景 |
| --- | --- |
| [MCP 服务器](/zh/guide/mcp-server) | 在编辑器中查询组件属性、Hook 或业务流程。 |
| [Agent Skills](/zh/guide/skills) | 让助手掌握选型和常用组合。运行 `npx skills add rsuite/rsuite` 安装。 |
| [LLMs.txt](/zh/guide/llms) | 为能读取网址的助手提供文档索引。 |
| [业务模块](/zh/resources/blocks) | 先体验业务流程，再复制提示词或 TypeScript。 |

## 连接 MCP 客户端

先安装带有 npm 的 Node.js。以下示例通过 npx 启动本地服务。请保留配置中的其他服务，必要时重启客户端。

<!--{include:<ai-setup>}-->

## 添加项目规则

将 [DESIGN.md](/react/DESIGN.md) 保存到项目根目录，再把下面这行添加到已有的 `AGENTS.md` 或 `CLAUDE.md`，让助手在构建界面时读取设计规范。

<!--{include:<ai-rules>}-->

## 尝试实际任务

打开[成员管理](/zh/resources/blocks/?block=member-editor)，复制提示词并让助手接入项目的保存接口。模拟一次请求失败，检查草稿是否保留。
