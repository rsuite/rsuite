import { useState, useEffect, useRef, type CSSProperties } from 'react';
import { useRouter } from 'next/router';
import { LuBookmark, LuSearch, LuCode2, LuArrowUpRight } from 'react-icons/lu';
import Frame from '@/components/layout/Frame';
import Head from '@/components/layout/Head';
import { useApp } from '@/hooks/useApp';
import { blocks, groups, filterBlocks, type Group } from '@/components/resources/blocks/catalog';
import Detail from '@/components/resources/blocks/Detail';
import s from '@/components/resources/Tools.module.scss';
import g from '@/components/resources/blocks/Gallery.module.scss';

const colors = {
  analytics: '#7185f8',
  work: '#55b4ac',
  commerce: '#de9f60',
  team: '#ca78aa',
  finance: '#9876ea',
  settings: '#4a98e4'
};
const key = 'rsuite.saved-blocks';
export default function Blocks() {
  const router = useRouter();
  const { language, theme } = useApp();
  const zh = language === 'zh',
    l = zh ? 1 : 0;
  const [query, search] = useState('');
  const [category, filter] = useState<Group>('all');
  const [saved, store] = useState<string[]>([]);
  const [only, savedOnly] = useState(false);
  // Hydrate with the server's light thumbnails before applying the saved theme.
  const [mounted, setMounted] = useState(false);
  const previewMode = mounted && theme[0] !== 'light' ? 'dark' : 'light';
  const scroll = useRef(0);
  const current = blocks.find(b => b.id === router.query.block);
  useEffect(() => {
    setMounted(true);
    try {
      const ids = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(ids)) store(blocks.filter(b => ids.includes(b.id)).map(b => b.id));
    } catch {
      /* Browsers may disable storage. */
    }
  }, []);
  useEffect(() => {
    if (current) window.scrollTo(0, 0);
    else if (scroll.current) window.scrollTo(0, scroll.current);
  }, [current]);
  useEffect(() => {
    const name = router.query.component;
    if (typeof name === 'string' && blocks.some(b => b.components.includes(name))) search(name);
  }, [router.query.component]);
  function toggle(id: string) {
    const values = saved.includes(id) ? saved.filter(v => v !== id) : [...saved, id];
    store(values);
    try {
      localStorage.setItem(key, JSON.stringify(values));
    } catch {
      /* Keep session bookmarks in memory. */
    }
  }
  function select(id?: string, code = false) {
    if (!current) scroll.current = window.scrollY;
    const query = id ? { block: id, ...(code ? { view: 'code' } : {}) } : {};
    router.push({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false });
  }
  const items = filterBlocks(category, query).filter(b => !only || saved.includes(b.id));
  const title = zh ? '业务模块' : 'Blocks';
  const desc = zh
    ? '从数据看板到订单结算，体验完整交互并复制 TypeScript 源码。'
    : 'Explore working examples with sample data and copy the TypeScript into your app.';
  const savedLabel = zh ? '收藏' : 'Saved';
  return (
    <Frame hidePageNav>
      <Head
        title={current ? current.title[l] + ' · ' + title : title}
        description={current ? (zh ? current.zh : current.description) : desc}
      />
      <div className={s.tool + ' ' + g.library}>
        {current ? (
          <Detail
            block={current}
            key={current.id}
            code={router.query.view === 'code'}
            select={select}
          />
        ) : (
          <>
            <div className={g.header}>
              <div>
                <h1>
                  {title} <small>{blocks.length}</small>
                </h1>
                <p>{desc}</p>
              </div>
              <label className={g.search}>
                <LuSearch />
                <input
                  type="search"
                  aria-label={zh ? '搜索模块' : 'Search blocks'}
                  placeholder={zh ? '搜索场景或组件…' : 'Search blocks or components…'}
                  value={query}
                  onChange={e => search(e.target.value)}
                />
              </label>
            </div>
            <div className={g.filters} role="group" aria-label={zh ? '分类' : 'Categories'}>
              {(Object.keys(groups) as Group[]).map(k => (
                <button
                  key={k}
                  aria-pressed={category === k && !only}
                  onClick={() => {
                    filter(k);
                    savedOnly(false);
                  }}
                >
                  {groups[k][l]}
                </button>
              ))}
              <button
                aria-pressed={only}
                onClick={() => {
                  filter('all');
                  savedOnly(!only);
                }}
              >
                <LuBookmark fill={only ? 'currentColor' : 'none'} />
                {savedLabel} {saved.length}
              </button>
            </div>
            <div className={g.grid}>
              {items.map((b, i) => {
                const name = b.title[l];
                const marked = saved.includes(b.id);
                const bookmark =
                  (marked ? (zh ? '取消收藏 ' : 'Unsave ') : zh ? '收藏 ' : 'Save ') + name;
                const code = (zh ? '查看源码 ' : 'View code for ') + name;
                return (
                  <article
                    key={b.id}
                    className={g.tile}
                    style={{ '--tint': colors[b.group] } as CSSProperties}
                  >
                    <button
                      className={g.art}
                      aria-label={(zh ? '预览 ' : 'Preview ') + name}
                      onClick={() => select(b.id)}
                    >
                      <img
                        loading={i < 6 ? 'eager' : 'lazy'}
                        src={
                          '/images/blocks/' +
                          (zh ? 'zh' : 'en') +
                          '-' +
                          previewMode +
                          '/' +
                          b.id +
                          '.webp'
                        }
                        alt=""
                      />
                      <span>
                        {zh ? '预览' : 'Preview'} <LuArrowUpRight />
                      </span>
                    </button>
                    <div className={g.caption}>
                      <h2>
                        <button onClick={() => select(b.id)} tabIndex={-1}>
                          {name}
                        </button>
                      </h2>
                      <button aria-label={code} title={code} onClick={() => select(b.id, true)}>
                        <LuCode2 />
                      </button>
                      <button
                        aria-pressed={marked}
                        aria-label={bookmark}
                        title={bookmark}
                        onClick={() => toggle(b.id)}
                      >
                        <LuBookmark fill={marked ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <p>{zh ? b.zh : b.description}</p>
                    <div className={g.components}>
                      {b.components.slice(0, 2).map(component => (
                        <button
                          key={component}
                          title={
                            zh ? '筛选使用 ' + component + ' 的模块' : 'Filter by ' + component
                          }
                          aria-pressed={query === component}
                          onClick={() => search(query === component ? '' : component)}
                        >
                          {component}
                        </button>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
            {!items.length && (
              <div className={g.empty} role="status">
                <h3>
                  {only && !saved.length
                    ? zh
                      ? '还没有收藏的模块'
                      : 'No saved blocks yet'
                    : zh
                      ? '没有匹配的模块'
                      : 'No matching blocks'}
                </h3>
                <p>
                  {only && !saved.length
                    ? zh
                      ? '点击模块标题旁的书签即可收藏。'
                      : 'Use the bookmark next to a block to save it here.'
                    : zh
                      ? '试试其他关键词或分类。'
                      : 'Try a different keyword or category.'}
                </p>
                <button
                  className={s.action}
                  onClick={() => {
                    search('');
                    filter('all');
                    savedOnly(false);
                  }}
                >
                  {zh ? '全部模块' : 'All blocks'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Frame>
  );
}
