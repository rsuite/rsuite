import { Fragment, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { Modal, useMediaQuery } from 'rsuite';
import {
  LuArrowRight,
  LuArrowUpRight,
  LuCheck,
  LuContrast,
  LuCopy,
  LuDownload,
  LuMoon,
  LuSun
} from 'react-icons/lu';
import copy from 'copy-to-clipboard';
import tinycolor from 'tinycolor2';
import DefaultPage from '@/components/layout/Page';
import Link from '@/components/Link';
import ContrastChecker from '@/components/resources/colors/ContrastChecker';
import { useApp } from '@/hooks/useApp';
import styles from './index.module.scss';

const families = [
  { id: 'primary', en: 'Primary', zh: '主色' },
  { id: 'gray', en: 'Gray', zh: '灰色' },
  { id: 'red', en: 'Red', zh: '红色' },
  { id: 'orange', en: 'Orange', zh: '橙色' },
  { id: 'yellow', en: 'Yellow', zh: '黄色' },
  { id: 'green', en: 'Green', zh: '绿色' },
  { id: 'cyan', en: 'Cyan', zh: '青色' },
  { id: 'blue', en: 'Blue', zh: '蓝色' },
  { id: 'violet', en: 'Violet', zh: '紫色' }
];

const levels = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

const scales = families.map(family =>
  levels.map(level => ({ level, cssVar: `--rs-${family.id}-${level}`, hex: '' }))
);

const themes = [
  { id: 'light', label: 'light', Icon: LuSun },
  { id: 'dark', label: 'dark', Icon: LuMoon },
  { id: 'high-contrast', label: 'highContrast', Icon: LuContrast }
] as const;

// Read the same variables the swatches use, including the theme's hand-tuned shades.
function useColors(theme: string) {
  const [colors, setColors] = useState(scales);

  useEffect(() => {
    const style = getComputedStyle(document.body);
    setColors(
      scales.map(scale =>
        scale.map(token => {
          const value = style.getPropertyValue(token.cssVar).trim();
          return { ...token, hex: tinycolor(value).toHexString().toUpperCase() };
        })
      )
    );
  }, [theme]);

  return colors;
}

type Scale = (typeof scales)[number];

function textColor(hex: string) {
  return hex ? tinycolor.mostReadable(hex, ['#111113', '#fff']).toHexString() : undefined;
}

function declarations(scale: Scale, indent = '') {
  return scale.map(item => `${indent}${item.cssVar}: ${item.hex};`).join('\n');
}

function CopyButton({
  value,
  children,
  label
}: {
  value: string;
  children: ReactNode;
  label?: string;
}) {
  const {
    locales: { docs },
    language
  } = useApp();
  const [feedback, setFeedback] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      title={language === 'zh' ? '点击复制' : 'Click to copy'}
      aria-label={label}
      disabled={!value}
      onClick={() => {
        clearTimeout(timer.current);
        setFeedback(copy(value) ? docs.copied : docs.copyError);
        timer.current = setTimeout(() => setFeedback(''), 1600);
      }}
    >
      {children}
      <span role="status">{feedback || <LuCopy aria-hidden />}</span>
    </button>
  );
}

function Inspector({ name, scale, index }: { name: string; scale: Scale; index: number }) {
  const { language } = useApp();
  const { hex, level, cssVar } = scale[index];
  const color = tinycolor(hex);
  const values = [
    ['CSS', cssVar],
    ['HEX', hex],
    ['RGB', hex && color.toRgbString()],
    ['HSL', hex && color.toHslString()]
  ];

  return (
    <div className={styles.inspector}>
      <div
        className={styles.sample}
        style={{ background: `var(${cssVar})`, color: textColor(hex) }}
      >
        <strong aria-live="polite">
          {name} {level}
        </strong>
        <span>{hex}</span>
      </div>
      <div className={styles.formats} key={cssVar}>
        {values.map(([label, value]) => (
          <CopyButton
            key={label}
            value={value}
            label={`${language === 'zh' ? '复制' : 'Copy'} ${label} ${value}`}
          >
            <span>{label}</span>
            <bdi dir="ltr">{value}</bdi>
          </CopyButton>
        ))}
      </div>
      <div className={styles.copyScale}>
        <CopyButton value={hex && declarations(scale)}>
          {language === 'zh' ? '复制整组色阶' : `Copy ${name.toLowerCase()} scale`}
        </CopyButton>
      </div>
    </div>
  );
}

function ColorExplorer() {
  const {
    language,
    locales: { common },
    theme: [activeTheme, direction],
    styleLoaded,
    onChangeTheme
  } = useApp();
  const theme = styleLoaded ? activeTheme : 'light';
  const zh = language === 'zh';
  const lang = zh ? 'zh' : 'en';
  const colors = useColors(theme);
  const [row, setRow] = useState(0);
  const [col, setCol] = useState(levels.indexOf(500));
  const [compact] = useMediaQuery('(max-width: 779px), (min-width: 941px) and (max-width: 1099px)');
  const [open, setOpen] = useState(false);
  const selected = families[row][lang];
  const ready = Boolean(colors[row][col].hex);
  const exportLabel = zh ? '导出 CSS' : 'Export CSS';
  const scope = theme === 'light' ? ':root' : '.rs-theme-' + theme;
  const sheet = `${scope} {\n${declarations(colors.flat(), '  ')}\n}\n`;
  const inspector = <Inspector key={theme + row} name={selected} scale={colors[row]} index={col} />;

  function select(r: number, c: number) {
    setRow(r);
    setCol(c);
    if (compact) setOpen(true);
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const step = direction === 'rtl' ? -1 : 1;
    const targets: Record<string, number[]> = {
      ArrowLeft: [row, col - step],
      ArrowRight: [row, col + step],
      ArrowUp: [row - 1, col],
      ArrowDown: [row + 1, col],
      Home: [row, 0],
      End: [row, levels.length - 1]
    };
    const target = targets[event.key];
    if (!target) return;
    event.preventDefault();
    const [r, c] = target;
    if (!colors[r]?.[c]) return;
    setRow(r);
    setCol(c);
    event.currentTarget.querySelectorAll('button')[r * levels.length + c].focus();
  }

  return (
    <>
      <div className={styles.links}>
        <Link href="/resources/palette">
          {zh ? '自定义调色板' : 'Custom palette'} <LuArrowRight aria-hidden />
        </Link>
        <Link href="/guide/css-variables">
          {common.cssVariables} <LuArrowUpRight aria-hidden />
        </Link>
      </div>

      <div
        className={styles.spectrum}
        role="group"
        aria-label={zh ? '选择色系' : 'Choose a color family'}
        dir="ltr"
      >
        {families.map(({ id, ...labels }, i) => {
          if (id === 'primary' || id === 'gray') return null;
          return (
            <button
              type="button"
              key={id}
              style={{ '--ink': `var(--rs-${id}-500)` } as CSSProperties}
              title={labels[lang]}
              aria-label={labels[lang]}
              aria-pressed={i === row}
              onClick={() => select(i, col)}
            >
              <span />
            </button>
          );
        })}
      </div>

      <section className={styles.explorer} aria-labelledby="color-scales">
        <div className={styles.toolbar}>
          <h2 id="color-scales">{zh ? '色阶' : 'Color scales'}</h2>
          <div className={styles.themes} role="group" aria-label={common.theme}>
            {themes.map(({ id, label, Icon }) => (
              <button
                type="button"
                key={id}
                aria-pressed={theme === id}
                aria-label={common[label]}
                title={common[label]}
                onClick={() => onChangeTheme(id)}
              >
                <Icon aria-hidden />
                <span>{common[label]}</span>
              </button>
            ))}
          </div>
          <a
            className={styles.export}
            aria-label={exportLabel}
            download={`rsuite-${theme}.css`}
            href={ready ? `data:text/css;charset=utf-8,${encodeURIComponent(sheet)}` : undefined}
            title={zh ? '导出当前主题的全部色阶' : 'Export all scales in this theme'}
          >
            <LuDownload aria-hidden />
            <span>{exportLabel}</span>
          </a>
        </div>
        <div className={styles.workspace}>
          <div
            className={styles.matrix}
            role="group"
            aria-labelledby="color-scales"
            onKeyDown={navigate}
          >
            <span />
            {levels.map((level, c) => (
              <span key={level} data-selected={col === c}>
                {level}
              </span>
            ))}
            {colors.map((scale, r) => (
              <Fragment key={families[r].id}>
                <strong data-selected={r === row}>{families[r][lang]}</strong>
                {scale.map(({ hex, cssVar, level }, c) => {
                  const active = r === row && c === col;
                  return (
                    <button
                      type="button"
                      key={cssVar}
                      tabIndex={active ? 0 : -1}
                      aria-label={`${families[r][lang]} ${level} ${hex || ''}`}
                      aria-pressed={active}
                      style={{ backgroundColor: `var(${cssVar})` }}
                      onClick={() => select(r, c)}
                    >
                      {active && <LuCheck aria-hidden color={textColor(hex)} />}
                      <span aria-hidden>{hex}</span>
                    </button>
                  );
                })}
              </Fragment>
            ))}
          </div>
          {compact ? (
            <Modal size="xs" open={open} onClose={() => setOpen(false)}>
              <Modal.Header>
                <Modal.Title>{zh ? '颜色详情' : 'Color details'}</Modal.Title>
              </Modal.Header>
              <Modal.Body>{inspector}</Modal.Body>
            </Modal>
          ) : (
            inspector
          )}
        </div>
      </section>

      <ContrastChecker
        dark={theme !== 'light'}
        name={selected}
        scale={colors[row]}
        index={col}
        onChange={setCol}
      />
      <div id="ad-view" data-hide="true" hidden />
    </>
  );
}

const components = { 'color-explorer': ColorExplorer };

export default function Page() {
  return <DefaultPage hidePageNav inDocsComponents={components} />;
}
