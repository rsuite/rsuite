import { LuTerminal } from 'react-icons/lu';
import { FaGithub } from 'react-icons/fa';
import CopyButton from '@/components/resources/CopyButton';
import { useApp } from '@/hooks/useApp';
import type { Example } from './catalog';
import styles from './Setup.module.scss';

function projectCommands({ setup, script = 'dev' }: Example) {
  switch (setup) {
    case 'pnpm':
      return ['npx pnpm@8 install --frozen-lockfile', `npx pnpm@8 run ${script}`];
    case 'yarn':
      return ['yarn install', `yarn ${script}`];
    case 'static':
      return ['npx serve .'];
    default:
      return [setup === 'npm' ? 'npm ci' : 'npm install', `npm run ${script}`];
  }
}

export function source(item: Example) {
  return `https://github.com/rsuite/rsuite/tree/main/examples/${item.folder}`;
}

export default function Setup({ item }: { item: Example }) {
  const zh = useApp().language === 'zh';
  const target = 'rsuite-' + item.folder.replace(/^with-/, '');
  const path = `examples/${item.folder}`;
  const commands = [
    `git clone --depth 1 --sparse --filter=blob:none \\\nhttps://github.com/rsuite/rsuite.git ${target}`,
    `cd ${target}`,
    `git sparse-checkout set ${path}`,
    `cd ${path}`,
    ...projectCommands(item)
  ];
  const copy = zh ? '复制命令' : 'Copy commands';
  return (
    <div className={styles.terminal} role="region" aria-label={item.name}>
      <div className={styles.bar}>
        <span dir="ltr">
          <LuTerminal aria-hidden />
          {item.name}
        </span>
        <CopyButton label={copy} value={commands.join(' &&\n')}>
          {copy}
        </CopyButton>
      </div>
      <code dir="ltr">
        {commands.map((line, index) => {
          const [command, ...args] = line.split(' ');
          return (
            <span key={line}>
              <b>{command}</b> {args.join(' ')}
              {index < commands.length - 1 && <i> &amp;&amp;</i>}
              {'\n'}
            </span>
          );
        })}
      </code>
      <div className={styles.meta}>
        <span>
          Bash ·{' '}
          {item.version === 6 || item.node
            ? `Git · Node.js ${item.node || '22.13+'}`
            : item.setup === 'yarn'
              ? 'Git · Node.js · Yarn 1'
              : 'Git · Node.js'}
        </span>
        <a href={source(item)} target="_blank" rel="noreferrer">
          <FaGithub aria-hidden /> GitHub
        </a>
      </div>
    </div>
  );
}
