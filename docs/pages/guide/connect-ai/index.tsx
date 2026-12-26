import { useState } from 'react';
import Page from '@/components/layout/Page';
import CopyButton from '@/components/resources/CopyButton';
import s from '@/components/resources/Tools.module.scss';
import { useApp } from '@/hooks/useApp';

import setup from '@/utils/agent-setup.json';

const stdio = [setup.stdio.command, ...setup.stdio.args].join(' ');
const config = JSON.stringify({ mcpServers: { rsuite: setup.stdio } }, null, 2);
const clients = [
  {
    name: 'Codex',
    code: setup.codex + stdio,
    guide: 'https://developers.openai.com/codex/mcp/',
    en: 'Run in a terminal, then use codex mcp list to check the server.',
    zh: '在终端运行下方命令，然后用 codex mcp list 检查服务。'
  },
  {
    name: 'Cursor',
    code: config,
    guide: 'https://cursor.com/docs/context/mcp',
    en: 'Merge the rsuite entry into .cursor/mcp.json in your project. Enable the server in MCP settings.',
    zh: '将 rsuite 配置合并到项目的 .cursor/mcp.json，在 MCP 设置中启用服务。'
  },
  {
    name: 'Claude Code',
    code: setup.claude + stdio,
    guide: 'https://code.claude.com/docs/en/mcp',
    en: 'Run from the project directory. In Claude Code, check /mcp.',
    zh: '在项目目录执行命令，然后在 Claude Code 中输入 /mcp 检查连接。'
  },
  {
    name: 'Windsurf',
    code: config,
    guide: 'https://docs.devin.ai/windsurf/plugins/cascade/mcp',
    en: 'In Cascade’s MCP menu, open the MCP config file. Merge the rsuite entry into mcp_config.json and refresh servers.',
    zh: '在 Cascade 的 MCP 菜单中打开配置文件。将 rsuite 配置合并到 mcp_config.json，保存并刷新服务。'
  }
];

function Snippet({ text, label }: { text: string; label: string }) {
  return (
    <>
      <div className={s.source}>
        <pre dir="ltr">
          <code>{text}</code>
        </pre>
      </div>
      <CopyButton className={s.action} label={label} value={text}>
        {label}
      </CopyButton>
    </>
  );
}
function Setup() {
  const [client, pick] = useState(clients[0]);
  const zh = useApp().language === 'zh';
  const prompt = zh
    ? '使用 rsuite MCP 的 find_recipe 查找“输入时防抖并取消旧请求”，返回示例 ID、组件和 Hook 名称。'
    : 'Use find_recipe on the rsuite MCP server to search for “Debounce the search and cancel stale requests”. Report the recipe ID, components and hooks.';
  return (
    <div className={s.tool}>
      <div className={s.segments}>
        {clients.map(c => (
          <button key={c.name} aria-pressed={client === c} onClick={() => pick(c)}>
            {c.name}
          </button>
        ))}
      </div>
      <p>
        {zh ? client.zh : client.en}{' '}
        <a target="_blank" rel="noreferrer" href={client.guide}>
          {zh ? '客户端文档' : 'Client docs'} ↗
        </a>
      </p>
      <Snippet text={client.code} label={zh ? '复制配置' : 'Copy setup'} />
      <div className={s.bar}>
        <h3>{zh ? '验证连接' : 'Test the connection'}</h3>
      </div>
      <Snippet text={prompt} label={zh ? '复制提示词' : 'Copy prompt'} />
      <p>
        {zh ? '预期结果包含' : 'Look for'} <code>remote-select</code>, <code>SelectPicker</code>,{' '}
        <code>useAsyncSearch</code>.
      </p>
    </div>
  );
}
function Rules() {
  const zh = useApp().language === 'zh';
  const text = zh
    ? '构建 React Suite 界面时请遵循 [DESIGN.md](./DESIGN.md)，并用项目当前版本的类型定义核对 API。'
    : setup.rule;
  return (
    <div className={s.tool}>
      <a href="/react/DESIGN.md" download="DESIGN.md">
        {zh ? '下载' : 'Download'} DESIGN.md ↓
      </a>
      <Snippet text={text} label={zh ? '复制项目规则' : 'Copy project rule'} />
    </div>
  );
}
export default function Connect() {
  return <Page inDocsComponents={{ 'ai-setup': Setup, 'ai-rules': Rules }} />;
}
