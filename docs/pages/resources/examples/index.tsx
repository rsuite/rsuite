import { useState } from 'react';
import { FaGithub } from 'react-icons/fa';
import {
  LuArrowDown,
  LuArrowRight,
  LuArrowUpRight,
  LuChevronDown,
  LuChevronRight,
  LuMessagesSquare,
  LuSearch,
  LuX
} from 'react-icons/lu';
import { Vite } from '@/components/icons';
import Link from '@/components/Link';
import Page from '@/components/layout/Page';
import { useApp } from '@/hooks/useApp';
import CodeWindow from '@/components/resources/examples/CodeWindow';
import Setup, { source } from '@/components/resources/examples/Setup';
import {
  categories,
  examples,
  featured,
  type Example,
  type Filter
} from '@/components/resources/examples/catalog';
import styles from './index.module.scss';

function Logo({ item, large = false }: { item: Example; large?: boolean }) {
  const Icon = large && item.folder === 'with-vite' ? Vite : item.icon;
  return (
    <span className={styles.logo} style={{ color: item.color }} aria-hidden>
      <Icon />
    </span>
  );
}

function QuickStart() {
  const zh = useApp().language === 'zh';
  const [current, select] = useState(featured[0]);
  const subtitles = zh
    ? ['开发时热更新', '在根布局中配置主题', '搭配 Webpack 和 Babel']
    : ['React with hot reload', 'Theme a shared layout', 'Webpack and Babel'];
  return (
    <section className={styles.start} aria-labelledby="quick-start">
      <h2 id="quick-start">{zh ? '快速开始' : 'Quick start'}</h2>
      <div className={styles.setup}>
        <div role="group" aria-labelledby="quick-start" className={styles.choices}>
          {featured.map((item, index) => (
            <button
              key={item.folder}
              type="button"
              aria-pressed={current === item}
              onClick={() => select(item)}
            >
              <Logo item={item} large />
              <span>
                <strong>{item.name}</strong>
                {subtitles[index]}
              </span>
              <LuChevronRight aria-hidden />
            </button>
          ))}
        </div>
        <Setup item={current} />
      </div>
    </section>
  );
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[\s.+-]/g, '');
}

function matches(item: Example, filter: Filter, query: string) {
  if (filter === 'legacy' ? item.version === 6 : filter !== 'all' && item.topic !== filter)
    return false;
  if (!query) return true;
  const text = [
    item.name,
    item.folder,
    ...item.description,
    ...categories[item.topic],
    item.topic,
    ...(item.version === 6 ? [] : categories.legacy),
    item.version && `rsuite ${item.version}`
  ];
  return text.some(value => value && normalize(value).includes(query));
}

function Directory() {
  const zh = useApp().language === 'zh';
  const locale = zh ? 1 : 0;
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [expanded, expand] = useState('');
  const term = normalize(query);
  const results = examples.filter(item => matches(item, filter, term));
  const search = zh ? '搜索示例' : 'Search examples';
  return (
    <section className={styles.directory} id="examples" aria-labelledby="official-examples">
      <div className={styles.toolbar}>
        <h2 id="official-examples">
          {zh ? '示例目录' : 'Project directory'} <span aria-live="polite">{results.length}</span>
        </h2>
        <div className={styles.search}>
          <LuSearch aria-hidden />
          <input
            value={query}
            placeholder={search}
            aria-label={search}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape') setQuery('');
            }}
          />
          {query && (
            <button
              type="button"
              aria-label={zh ? '清除搜索' : 'Clear search'}
              onClick={() => setQuery('')}
            >
              <LuX aria-hidden />
            </button>
          )}
        </div>
      </div>
      <div
        className={styles.filters}
        role="group"
        aria-label={zh ? '按分类筛选' : 'Filter by category'}
      >
        {(Object.keys(categories) as Filter[]).map(key => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {categories[key][locale]}
          </button>
        ))}
      </div>
      {!results.length && (
        <div className={styles.empty} role="status">
          {zh ? '未找到匹配的示例。' : 'No matching examples.'}
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
          >
            {zh ? '重置筛选' : 'Reset filters'}
          </button>
        </div>
      )}
      {results.map(item => {
        const open = expanded === item.folder;
        const legacy = item.version !== 6;
        return (
          <div key={item.folder} className={styles.entry}>
            <div className={styles.row}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={open ? item.folder : undefined}
                onClick={() => expand(open ? '' : item.folder)}
              >
                <Logo item={item} />
                <span className={styles.details}>
                  <strong>{item.name}</strong>
                  <span>{item.description[locale]}</span>
                </span>
                <span className={styles.version} data-legacy={legacy}>
                  {legacy && (zh ? '旧版 · ' : 'Legacy · ')}
                  {item.version ? `RSuite ${item.version}` : 'Reason'}
                </span>
                <LuChevronDown aria-hidden />
              </button>
              <a
                href={source(item)}
                target="_blank"
                rel="noreferrer"
                aria-label={`${item.name} · GitHub`}
              >
                <FaGithub aria-hidden />
                <span>GitHub</span>
                <LuArrowUpRight aria-hidden />
              </a>
            </div>
            {open && (
              <div id={item.folder} className={styles.expanded}>
                {legacy && (
                  <p>
                    {zh
                      ? '此示例使用旧版依赖，运行时可能需要对应版本的工具链。'
                      : 'This example uses older dependencies and may need an earlier toolchain.'}{' '}
                    <Link href="/guide/migration-v6">
                      {zh ? '迁移到 v6' : 'Migrate to v6'} <LuArrowRight aria-hidden />
                    </Link>
                  </p>
                )}
                <Setup item={item} />
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

function ExampleProjects() {
  const zh = useApp().language === 'zh';
  return (
    <>
      <div className={styles.links}>
        <a href="#examples">
          {zh ? '浏览全部示例' : 'Browse examples'}
          <LuArrowDown aria-hidden />
        </a>
        <Link href="/resources/templates">
          {zh ? '项目模板' : 'Templates'} <LuArrowRight aria-hidden />
        </Link>
      </div>
      <div className={styles.art}>
        <CodeWindow />
      </div>
      <QuickStart />
      <Directory />
      <section className={styles.community} id="community-applications">
        <LuMessagesSquare aria-hidden />
        <div>
          <h2>{zh ? '社区作品' : 'Community showcase'}</h2>
          <p>
            {zh
              ? '看看大家用 React Suite 做了什么，也欢迎分享你的项目。'
              : 'See what others have built with React Suite and share your own project.'}
          </p>
        </div>
        <a href="https://github.com/rsuite/rsuite-admin-template" target="_blank" rel="noreferrer">
          {zh ? '管理后台源码' : 'Admin dashboard'} <LuArrowUpRight aria-hidden />
        </a>
        <a href="https://github.com/rsuite/rsuite/discussions/11" target="_blank" rel="noreferrer">
          {zh ? '查看讨论' : 'View discussion'} <LuArrowUpRight aria-hidden />
        </a>
      </section>
      <div id="ad-view" />
    </>
  );
}

const components = { 'example-projects': ExampleProjects };

export default function ExamplesPage() {
  return <Page hidePageNav inDocsComponents={components} />;
}
