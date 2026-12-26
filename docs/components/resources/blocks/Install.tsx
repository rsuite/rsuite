import { useEffect, useState } from 'react';
import { LuTerminal, LuExternalLink } from 'react-icons/lu';
import CopyButton from '../CopyButton';
import s from './Gallery.module.scss';

const clients = { npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx' };
const preference = 'rsuite.block-package-manager';

export default function Install({ id, zh, origin }: { id: string; zh: boolean; origin: string }) {
  const [manager, select] = useState('npm');
  useEffect(() => {
    try {
      const saved = localStorage.getItem(preference);
      if (saved && Object.hasOwn(clients, saved)) select(saved);
    } catch {
      /* Storage is optional. */
    }
  }, []);
  const url = origin + '/r/' + id + '.json';
  const command = clients[manager] + ' shadcn@latest add ' + url;
  return (
    <section className={s.install}>
      <div>
        <strong>
          <LuTerminal /> {zh ? '安装到项目' : 'Add to project'}
        </strong>
        <div role="group" aria-label={zh ? '包管理器' : 'Package manager'}>
          {Object.keys(clients).map(name => (
            <button
              key={name}
              type="button"
              aria-pressed={manager === name}
              onClick={() => {
                select(name);
                try {
                  localStorage.setItem(preference, name);
                } catch {
                  /* Session only. */
                }
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className={s.command} dir="ltr">
        <code>{command}</code>
        <CopyButton label={zh ? '复制安装命令' : 'Copy install command'} value={command}>
          {zh ? '复制' : 'Copy'}
        </CopyButton>
      </div>
      <small>
        {zh
          ? '适用于已配置 shadcn CLI 的 React 项目。可追加 '
          : 'For React projects configured for the shadcn CLI. Append '}
        <code>--dry-run</code>
        {zh ? ' 预览变更。' : ' to preview changes.'}{' '}
        <a href={url} target="_blank" rel="noreferrer">
          Registry JSON <LuExternalLink />
        </a>
      </small>
    </section>
  );
}
