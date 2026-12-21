import { useState } from 'react';
import { LuArrowUpRight, LuTerminal } from 'react-icons/lu';
import { FaGithub, FaNpm } from 'react-icons/fa';
import Page from '@/components/layout/Page';
import { useApp } from '@/hooks/useApp';
import CopyButton from '@/components/resources/CopyButton';
import Puzzle from '@/components/resources/extensions/Puzzle';
import Preview from '@/components/resources/extensions/Preview';
import {
  extensions,
  groups,
  type Filter,
  type Package
} from '@/components/resources/extensions/catalog';
import styles from './index.module.scss';

const commands = { npm: 'npm i', pnpm: 'pnpm add', yarn: 'yarn add', bun: 'bun add' };
type Manager = keyof typeof commands;

function PackageCard({ item, manager }: { item: Package; manager: Manager }) {
  const { language, locales } = useApp();
  const zh = language === 'zh';
  const { name, title, docs, peer, author } = item;
  const project = author ? `${author}/${name}` : name.slice(1);
  const command = `${commands[manager]} ${name}`;

  return (
    <article className={styles.card}>
      <Preview name={name} zh={zh} />
      <div className={styles.details}>
        <div className={styles.heading}>
          <h3>
            <a href={docs} target="_blank" rel="noreferrer">
              {title[zh ? 1 : 0]} <LuArrowUpRight aria-hidden />
            </a>
          </h3>
          <a
            href={`https://github.com/${project}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`GitHub · ${name}`}
            title="GitHub"
          >
            <FaGithub aria-hidden />
          </a>
          <a
            href={`https://www.npmjs.com/package/${name}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`npm · ${name}`}
            title="npm"
          >
            <FaNpm aria-hidden />
          </a>
        </div>
        <p>
          {locales.extensions[name]}
          {peer && (
            <>
              {' '}
              {zh ? '需使用' : 'Requires'} <bdi dir="ltr">rsuite {peer}</bdi>
              {zh ? '。' : '.'}
            </>
          )}
          {author && (
            <>
              {' '}
              {zh ? '作者' : 'By'}{' '}
              <a href={`https://github.com/${author}`} target="_blank" rel="noreferrer">
                @{author}
              </a>
            </>
          )}
        </p>
        <CopyButton
          key={command}
          className={styles.command}
          value={command}
          label={`${zh ? '复制' : 'Copy'} ${command}`}
        >
          {command}
        </CopyButton>
      </div>
    </article>
  );
}

function ExtensionLibrary() {
  const { language } = useApp();
  const zh = language === 'zh';
  const [manager, setManager] = useState<Manager>('npm');
  const [filter, setFilter] = useState<Filter>('all');
  const items = extensions.filter(item => filter === 'all' || item.group === filter);

  return (
    <>
      <div
        className={styles.managers}
        role="group"
        aria-label={zh ? '包管理器' : 'Package manager'}
        dir="ltr"
      >
        {(Object.keys(commands) as Manager[]).map(name => (
          <button
            type="button"
            key={name}
            aria-pressed={manager === name}
            onClick={() => setManager(name)}
          >
            {manager === name && <LuTerminal aria-hidden />}
            {name}
          </button>
        ))}
      </div>
      <div className={styles.art}>
        <Puzzle
          active={filter}
          zh={zh}
          onSelect={group => setFilter(filter === group ? 'all' : group)}
        />
      </div>

      <section className={styles.library} aria-labelledby="packages">
        <div className={styles.toolbar}>
          <h2 id="packages">
            {zh ? '扩展包' : 'Packages'}{' '}
            <span role="status">{String(items.length).padStart(2, '0')}</span>
          </h2>
          <div
            role="group"
            className={styles.filters}
            aria-label={zh ? '按类别筛选' : 'Filter by category'}
          >
            {(Object.keys(groups) as Filter[]).map(group => (
              <button
                type="button"
                key={group}
                aria-pressed={filter === group}
                onClick={() => setFilter(group)}
              >
                {groups[group][zh ? 1 : 0]}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.grid}>
          {items.map(item => (
            <PackageCard key={item.name} item={item} manager={manager} />
          ))}
        </div>
      </section>
      <div id="ad-view" />
    </>
  );
}

const components = { 'extension-library': ExtensionLibrary };

export default function ExtensionsPage() {
  return <Page hidePageNav inDocsComponents={components} />;
}
