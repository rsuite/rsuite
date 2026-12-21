import { useEffect, useRef, useState } from 'react';
import {
  LuArrowUpRight,
  LuDownload,
  LuFrame,
  LuMinus,
  LuMoon,
  LuPlus,
  LuSearch,
  LuSun,
  LuX
} from 'react-icons/lu';
import Link from '@/components/Link';
import { useApp } from '@/hooks/useApp';
import { sections, type Artboard, type Mode } from './catalog';
import styles from './ArtboardBrowser.module.scss';

const levels = [1, 1.5, 2, 3, 4];

function Preview({ item, mode, showLight }: { item: Artboard; mode: Mode; showLight: () => void }) {
  const zh = useApp().language === 'zh';
  const slug = item[mode];
  const [step, setStep] = useState(0);
  const canvas = useRef<HTMLDivElement>(null);
  const scale = levels[step];
  const name = zh ? item.zh : item.en;

  function zoom(next: number) {
    const el = canvas.current;
    if (!el) return;
    const ratio = levels[next] / scale;
    const left = (el.scrollLeft + el.clientWidth / 2) * ratio - el.clientWidth / 2;
    const top = (el.scrollTop + el.clientHeight / 2) * ratio - el.clientHeight / 2;
    setStep(next);
    requestAnimationFrame(() => el.scrollTo(left, top));
  }

  if (!slug) {
    return (
      <div className={styles.notice}>
        <LuSun aria-hidden />
        <p>{zh ? `“${name}” 仅提供浅色画板。` : `${name} is only available in light mode.`}</p>
        <button type="button" onClick={showLight}>
          {zh ? '查看浅色画板' : 'View light artboard'}
        </button>
      </div>
    );
  }

  const image = `/design/${mode}/preview/${slug}.png`;
  const index = Number(slug.match(/\d+/)?.[0]) - 1;
  return (
    <div className={styles.preview}>
      <div className={styles.tools}>
        <h3 aria-live="polite">{name}</h3>
        <div className={styles.zoom} dir="ltr">
          <button
            type="button"
            aria-label={zh ? '缩小' : 'Zoom out'}
            disabled={step === 0}
            onClick={() => zoom(step - 1)}
          >
            <LuMinus aria-hidden />
          </button>
          <button type="button" title={zh ? '重置缩放' : 'Reset zoom'} onClick={() => zoom(0)}>
            {scale * 100}%
          </button>
          <button
            type="button"
            aria-label={zh ? '放大' : 'Zoom in'}
            disabled={step === levels.length - 1}
            onClick={() => zoom(step + 1)}
          >
            <LuPlus aria-hidden />
          </button>
        </div>
        <a
          className={styles.download}
          href={image}
          download
          title={zh ? '下载 PNG' : 'Download PNG'}
          aria-label={zh ? '下载 PNG' : 'Download PNG'}
        >
          <LuDownload aria-hidden />
        </a>
        <a
          className={styles.inspect}
          target="_blank"
          rel="noreferrer"
          href={`/design/${mode}/#${index}`}
        >
          {zh ? '查看标注' : 'Inspect'} <LuArrowUpRight aria-hidden />
        </a>
      </div>
      <div className={styles.canvas} dir="ltr" ref={canvas}>
        <button
          type="button"
          data-mode={mode}
          aria-label={zh ? '切换画板缩放' : 'Toggle artboard zoom'}
          aria-pressed={step > 0}
          onClick={() => zoom(step ? 0 : 2)}
          style={{ width: `${scale * 100}%`, height: `${scale * 100}%` }}
        >
          <img src={image} alt={name} draggable={false} />
        </button>
      </div>
    </div>
  );
}

function normalize(text: string) {
  return text.toLowerCase().replace(/[\s·&-]/g, '');
}

export default function ArtboardBrowser() {
  const { language, theme } = useApp();
  const zh = language === 'zh';
  const locale = zh ? 'zh' : 'en';
  const [selected, setSelected] = useState<Artboard | null>(null);
  const [mode, setMode] = useState<Mode>('default');
  const siteTheme = theme?.[0];
  useEffect(() => {
    setMode(siteTheme === 'dark' || siteTheme === 'high-contrast' ? 'dark' : 'default');
  }, [siteTheme]);

  const [query, setQuery] = useState('');
  const active = useRef<HTMLInputElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const search = normalize(query);
  const groups = sections
    .map(group => ({
      ...group,
      items: group.items.filter(
        item => normalize(item.en).includes(search) || item.zh.includes(search)
      )
    }))
    .filter(group => group.items.length);
  const results = groups.flatMap(group => group.items);
  const current = results.includes(selected)
    ? selected
    : (results.find(item => normalize(item.en) === search || item.zh === search) ?? results[0]);
  const placeholder = zh ? '搜索画板' : 'Search artboards';

  function filter(value: string) {
    setQuery(value);
    setSelected(null);
  }

  function reset() {
    filter('');
    input.current?.focus();
  }

  return (
    <section className={styles.library} aria-labelledby="spec-title">
      <div className={styles.header}>
        <h2 id="spec-title">
          {zh ? '组件标注' : 'Component specs'} <span>{results.length}</span>
        </h2>
        <div className={styles.themes} role="group" aria-label={zh ? '画板主题' : 'Artboard theme'}>
          <button
            type="button"
            aria-pressed={mode === 'default'}
            onClick={() => setMode('default')}
          >
            <LuSun aria-hidden /> <span>{zh ? '浅色' : 'Light'}</span>
          </button>
          <button type="button" aria-pressed={mode === 'dark'} onClick={() => setMode('dark')}>
            <LuMoon aria-hidden /> <span>{zh ? '深色' : 'Dark'}</span>
          </button>
        </div>
      </div>
      <div className={styles.browser}>
        <div className={styles.sidebar}>
          <div className={styles.search}>
            <LuSearch aria-hidden />
            <input
              ref={input}
              aria-label={placeholder}
              placeholder={placeholder}
              value={query}
              onChange={e => filter(e.target.value)}
              onKeyDown={e => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === 'Escape') reset();
                if (e.key === 'ArrowDown' || e.key === 'Enter') {
                  e.preventDefault();
                  active.current?.focus();
                }
              }}
            />
            {query && (
              <button type="button" aria-label={zh ? '清除搜索' : 'Clear search'} onClick={reset}>
                <LuX aria-hidden />
              </button>
            )}
          </div>
          <div className={styles.list} role="radiogroup" aria-labelledby="spec-title" key={search}>
            {groups.map(group => (
              <div role="group" key={group.en} aria-label={group[locale]}>
                <strong>{group[locale]}</strong>
                {group.items.map(item => (
                  <label key={item.default}>
                    <input
                      type="radio"
                      name="design-artboard"
                      checked={current === item}
                      ref={current === item ? active : undefined}
                      onChange={() => setSelected(item)}
                    />
                    <LuFrame aria-hidden />
                    {item[locale]}
                    {!item.dark && <LuSun title={zh ? '仅浅色' : 'Light only'} />}
                  </label>
                ))}
              </div>
            ))}
          </div>
        </div>
        {current ? (
          <Preview
            key={current.default}
            item={current}
            mode={mode}
            showLight={() => setMode('default')}
          />
        ) : (
          <div className={styles.notice} role="status">
            <LuSearch aria-hidden />
            <p>{zh ? '没有找到匹配的画板。' : 'No matching artboards.'}</p>
            <button type="button" onClick={reset}>
              {zh ? '清除搜索' : 'Clear search'}
            </button>
          </div>
        )}
      </div>
      <p className={styles.caption}>
        {zh
          ? '以上为早期 Sketch 设计稿。当前组件的样式与交互请参考'
          : 'These are archived Sketch artboards. For current styles and behavior, see the '}
        <Link href="/components/overview">{zh ? '组件文档' : 'component docs'}</Link>
        {zh ? '。' : '.'}
      </p>
    </section>
  );
}
