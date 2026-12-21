import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useMediaQuery } from 'rsuite';
import {
  LuArrowUpRight,
  LuBookmark,
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuSearch,
  LuX
} from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import Link from '@/components/Link';
import IconKeys from './IconKeys';
import IconItem from './IconItem';
import IconPreview from './IconPreview';
import CopyButton from '../CopyButton';
import { catalog, categoryLabel, groups, searchCatalog } from './catalog';
import styles from './IconList.module.scss';

const pageSize = 30;
const storageKey = 'rsuite.saved-icons';

function useSavedIcons() {
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(stored)) {
        setSaved(catalog.filter(icon => stored.includes(icon.iconName)).map(icon => icon.iconName));
      }
    } catch {
      // Storage may be blocked in private browsing.
    }
  }, []);

  function toggle(name: string) {
    const next = saved.includes(name) ? saved.filter(item => item !== name) : [...saved, name];
    setSaved(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Keep the collection usable for this session.
    }
  }

  return { saved, toggle };
}

export default function IconList() {
  const {
    language,
    theme: [, direction]
  } = useApp();
  const zh = language === 'zh';
  const [compact] = useMediaQuery('(max-width: 779px), (min-width: 941px) and (max-width: 1099px)');
  const dialog = useRef<HTMLDialogElement>(null);
  const library = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inspector = useRef<HTMLElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const { saved, toggle } = useSavedIcons();
  const [selected, setSelected] = useState('');
  const [page, setPage] = useState(0);
  const [all, setAll] = useState(false);
  const filtered = searchCatalog(query).filter(
    icon =>
      (!savedOnly || saved.includes(icon.iconName)) && (!category || category === icon.categoryName)
  );
  const pages = Math.ceil(filtered.length / pageSize);
  const current = Math.max(0, Math.min(page, pages - 1));
  const visible = all ? filtered : filtered.slice(current * pageSize, (current + 1) * pageSize);
  const active = visible.find(icon => icon.iconName === selected) || visible[0];
  const clear = zh ? '清除搜索' : 'Clear search';
  const placeholder = zh ? '搜索图标…' : 'Search icons…';
  const categoriesLabel = zh ? '全部分类' : 'All categories';
  const install = 'npm i @rsuite/icons';

  const select = useCallback((name: string, open = true) => {
    setSelected(name);
    if (open) dialog.current?.showModal();

    // At the end of the grid the sticky preview scrolls behind the filter bar.
    const panel = inspector.current;
    if (panel && panel.getBoundingClientRect().top < parseFloat(getComputedStyle(panel).top) - 1) {
      panel.scrollIntoView({ block: 'start' });
    }
  }, []);

  function goTo(pageNumber: number) {
    setSelected('');
    setPage(pageNumber);
    if (library.current.getBoundingClientRect().top < 64) {
      library.current.scrollIntoView({ block: 'start' });
    }
  }

  function reset() {
    setQuery('');
    setSavedOnly(false);
    setCategory('');
    goTo(0);
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const grid = event.currentTarget;
    const buttons = grid.querySelectorAll('button');
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const i = Array.from(buttons).indexOf(document.activeElement as HTMLButtonElement);
    const step = direction === 'rtl' ? -1 : 1;
    const targets: Record<string, number> = {
      ArrowLeft: i - step,
      ArrowRight: i + step,
      ArrowUp: i - cols,
      ArrowDown: i + cols,
      Home: 0,
      End: visible.length - 1
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    if (!visible[next]) return;
    buttons[next].focus({ preventScroll: true });
    buttons[next].scrollIntoView({ block: 'nearest' });
    select(visible[next].iconName, false);
  }

  const preview = active && (
    <IconPreview
      icon={active}
      saved={saved.includes(active.iconName)}
      onSave={() => {
        if (savedOnly && filtered.length === 1) dialog.current?.close();
        toggle(active.iconName);
      }}
      closeButton={
        compact && (
          <button
            className={styles.close}
            type="button"
            aria-label={zh ? '关闭' : 'Close'}
            onClick={() => dialog.current.close()}
          >
            <LuX aria-hidden />
          </button>
        )
      }
    />
  );

  return (
    <>
      <div className={styles.links}>
        <CopyButton value={install} label={zh ? '复制安装命令' : 'Copy install command'}>
          {install}
        </CopyButton>
        <Link href="/components/icon">
          {zh ? '使用指南' : 'Icon guide'} <LuArrowUpRight aria-hidden />
        </Link>
      </div>
      <div className={styles.art}>
        <IconKeys
          onSelect={name => {
            reset();
            select(name);
            if (!compact) library.current.scrollIntoView({ block: 'start' });
          }}
        />
      </div>
      <section ref={library} className={styles.library} aria-labelledby="icon-library">
        <div className={styles.toolbar}>
          <h2 id="icon-library">
            {zh ? '图标库' : 'Icon library'} <span role="status">{filtered.length}</span>
          </h2>
          <div className={styles.search}>
            <LuSearch aria-hidden />
            <input
              ref={input}
              type="search"
              placeholder={placeholder}
              aria-label={zh ? '搜索图标' : 'Search icons'}
              value={query}
              onChange={event => {
                setQuery(event.target.value);
                goTo(0);
              }}
            />
            {query && (
              <button
                type="button"
                aria-label={clear}
                onClick={() => {
                  setQuery('');
                  goTo(0);
                  input.current.focus();
                }}
              >
                <LuX aria-hidden />
              </button>
            )}
          </div>
          <label className={styles.categories}>
            <select
              aria-label={zh ? '图标分类' : 'Icon category'}
              value={category}
              onChange={event => {
                setCategory(event.target.value);
                goTo(0);
              }}
            >
              <option value="">{categoriesLabel}</option>
              {groups.map(({ name, count }) => (
                <option value={name} key={name}>
                  {categoryLabel(name, zh)} ({count})
                </option>
              ))}
            </select>
            <LuChevronDown aria-hidden />
          </label>
          <button
            type="button"
            className={styles.saved}
            aria-pressed={savedOnly}
            onClick={() => {
              setSavedOnly(!savedOnly);
              goTo(0);
            }}
          >
            <LuBookmark aria-hidden fill={savedOnly ? 'currentColor' : 'none'} />
            {zh ? '收藏' : 'Saved'} <span>{saved.length}</span>
          </button>
        </div>

        {active ? (
          <div className={styles.workspace}>
            <div>
              <div
                role="group"
                aria-labelledby="icon-library"
                className={styles.grid}
                onKeyDown={navigate}
              >
                {visible.map(({ iconName }) => (
                  <IconItem
                    key={iconName}
                    name={iconName}
                    active={iconName === active.iconName}
                    saved={saved.includes(iconName)}
                    onSelect={select}
                  />
                ))}
              </div>
              {pages > 1 && (
                <div className={styles.pager}>
                  <button
                    type="button"
                    onClick={() => {
                      setAll(!all);
                      goTo(0);
                    }}
                  >
                    {all
                      ? zh
                        ? '分页浏览'
                        : 'Show pages'
                      : zh
                        ? `查看全部 ${filtered.length} 个`
                        : `Show all ${filtered.length}`}
                  </button>
                  {!all && (
                    <div>
                      <button
                        type="button"
                        disabled={!current}
                        aria-label={zh ? '上一页' : 'Previous page'}
                        onClick={() => goTo(current - 1)}
                      >
                        <LuChevronLeft aria-hidden />
                      </button>
                      <bdi dir="ltr" aria-live="polite">
                        {current + 1} / {pages}
                      </bdi>
                      <button
                        type="button"
                        disabled={current === pages - 1}
                        aria-label={zh ? '下一页' : 'Next page'}
                        onClick={() => goTo(current + 1)}
                      >
                        <LuChevronRight aria-hidden />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            {!compact && (
              <aside
                ref={inspector}
                className={styles.inspector}
                aria-label={zh ? '图标预览' : 'Icon preview'}
              >
                {preview}
              </aside>
            )}
          </div>
        ) : (
          <div className={styles.empty}>
            {savedOnly && !saved.length ? <LuBookmark aria-hidden /> : <LuSearch aria-hidden />}
            <strong>
              {savedOnly && !saved.length
                ? zh
                  ? '还没有收藏的图标'
                  : 'No saved icons yet'
                : zh
                  ? '没有匹配的图标'
                  : 'No matching icons'}
            </strong>
            <p>
              {savedOnly && !saved.length
                ? zh
                  ? '点击图标预览中的书签，收藏常用图标。'
                  : 'Select the bookmark in a preview to save an icon here.'
                : zh
                  ? '试试其他名称，或清除筛选条件。'
                  : 'Try a different name or clear the filters.'}
            </p>
            <button type="button" onClick={reset}>
              {zh ? '浏览所有图标' : 'Browse all icons'}
            </button>
          </div>
        )}
        {compact && (
          <dialog
            ref={dialog}
            className={styles.dialog}
            aria-label={zh ? '图标预览' : 'Icon preview'}
            onClick={event => {
              if (event.target === event.currentTarget) dialog.current.close();
            }}
          >
            {preview}
          </dialog>
        )}
      </section>
      <div id="ad-view" />
    </>
  );
}
