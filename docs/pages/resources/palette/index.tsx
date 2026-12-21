import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import copy from 'copy-to-clipboard';
import tinycolor from 'tinycolor2';
import { LuCheck, LuCopy, LuDownload, LuRotateCcw } from 'react-icons/lu';
import DefaultPage from '@/components/layout/Page';
import AdminFrame from '@/components/resources/palette/AdminFrame/AdminFrame';
import SwatchStack from '@/components/resources/palette/SwatchStack';
import { useApp } from '@/hooks/useApp';
import { getPalette } from '@/utils/palette';
import styles from './index.module.scss';

const presets = ['#3498FF', '#795BFF', '#E34C8B', '#F26542', '#F0AD26', '#12AB8B'];
const formats = ['CSS', 'SCSS', 'JSON'] as const;
type Format = (typeof formats)[number];
type Palette = ReturnType<typeof getPalette>;

function createScale(color: string) {
  // A neutral has no hue. Adding saturation to it would turn the darker shades red.
  const neutral = tinycolor(color).toHsv().s === 0;
  return getPalette(color).map(item => {
    const offset = Number(item.level) - 500;
    const hex = neutral
      ? tinycolor.mix(color, offset < 0 ? '#fff' : '#000', Math.abs(offset) / 5).toHexString()
      : item.hex;
    return { ...item, hex: hex.toUpperCase() };
  });
}

function exportScale(palette: Palette, format: Format) {
  if (format === 'JSON') {
    return JSON.stringify(Object.fromEntries(palette.map(item => [item.level, item.hex])), null, 2);
  }
  const key = format === 'CSS' ? 'cssName' : 'scssName';
  return palette.map(item => `${item[key]}: ${item.hex};`).join('\n');
}

function foreground(hex: string) {
  return tinycolor.mostReadable(hex, ['#111113', '#fff']).toHexString();
}

function CopyButton({
  value,
  children,
  className,
  label
}: {
  value: string;
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const {
    language,
    locales: { docs }
  } = useApp();
  const [feedback, setFeedback] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => {
    setFeedback('');
    return () => clearTimeout(timer.current);
  }, [value]);

  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      title={language === 'zh' ? '点击复制' : 'Click to copy'}
      onClick={() => {
        clearTimeout(timer.current);
        setFeedback(copy(value) ? docs.copied : docs.copyError);
        timer.current = setTimeout(() => setFeedback(''), 1500);
      }}
    >
      {children}
      {feedback === docs.copied ? <LuCheck aria-hidden /> : <LuCopy aria-hidden />}
      <span role="status">{feedback}</span>
    </button>
  );
}

function PrimaryScale({ palette, theme }: { palette: Palette; theme: string }) {
  const { language } = useApp();
  const zh = language === 'zh';
  const [index, setIndex] = useState(5);
  const [format, setFormat] = useState<Format>('CSS');
  const selected = palette[index];
  const color = tinycolor(selected.hex);
  const content = exportScale(palette, format);
  const scope = theme === 'light' ? ':root' : `.rs-theme-${theme}, [data-theme="${theme}"]`;
  const file = format === 'CSS' ? `${scope} {\n  ${content.replace(/\n/g, '\n  ')}\n}` : content;
  const downloadLabel = (zh ? '下载 ' : 'Download ') + format;

  return (
    <section className={styles.scale} aria-labelledby="primary-scale">
      <div className={styles.toolbar}>
        <h2 id="primary-scale">{zh ? '主色色阶' : 'Primary scale'}</h2>
        <div className={styles.formats} role="group" aria-label={zh ? '导出格式' : 'Export format'}>
          {formats.map(type => (
            <button
              key={type}
              type="button"
              aria-pressed={format === type}
              onClick={() => setFormat(type)}
            >
              {type}
            </button>
          ))}
        </div>
        <CopyButton className={styles.copy} value={content}>
          {zh ? '复制色阶' : 'Copy scale'}
        </CopyButton>
        <a
          className={styles.download}
          href={`data:text/plain;charset=utf-8,${encodeURIComponent(file + '\n')}`}
          download={`rsuite-${palette[5].hex.slice(1)}.${format.toLowerCase()}`}
          aria-label={downloadLabel}
          title={downloadLabel}
        >
          <LuDownload aria-hidden />
        </a>
      </div>

      <div className={styles.swatches} role="group" aria-labelledby="primary-scale">
        {palette.map(({ level, hex }, i) => (
          <button
            type="button"
            key={level}
            aria-pressed={index === i}
            style={{ backgroundColor: hex, color: foreground(hex) }}
            onClick={() => setIndex(i)}
          >
            <span>{level}</span>
            {index === i && <LuCheck aria-hidden />}
            <span>{hex}</span>
          </button>
        ))}
      </div>
      <div className={styles.values} aria-live="polite">
        {[selected.cssVar, selected.hex, color.toRgbString(), color.toHslString()].map(
          (value, i) => (
            <CopyButton key={i} value={value} label={`${zh ? '复制' : 'Copy'} ${value}`}>
              {i === 0 && <span className={styles.dot} style={{ backgroundColor: selected.hex }} />}
              <bdi dir="ltr">{value}</bdi>
            </CopyButton>
          )
        )}
      </div>
    </section>
  );
}

function PaletteEditor() {
  const {
    language,
    styleLoaded,
    theme: [activeTheme]
  } = useApp();
  const theme = styleLoaded ? activeTheme : 'light';
  const zh = language === 'zh';
  const [color, setColor] = useState(presets[0]);
  const [draft, setDraft] = useState(color);
  const [invalid, setInvalid] = useState(false);
  const palette = createScale(color);
  const reset = zh ? '重置主色' : 'Reset primary color';

  function choose(hex: string) {
    setColor(hex.toUpperCase());
    setDraft(hex.toUpperCase());
    setInvalid(false);
  }

  function commit() {
    const text = draft.trim();
    if (/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(text)) {
      choose(tinycolor(text).toHexString());
    } else {
      setInvalid(true);
    }
  }

  return (
    <>
      <div className={styles.controls}>
        <div
          className={styles.presets}
          role="group"
          aria-label={zh ? '预设主色' : 'Primary color presets'}
        >
          {presets.map(hex => (
            <button
              type="button"
              key={hex}
              style={{ backgroundColor: hex }}
              title={hex}
              aria-label={hex}
              aria-pressed={hex === color}
              onClick={() => choose(hex)}
            >
              {hex === color && <LuCheck aria-hidden color={foreground(hex)} />}
            </button>
          ))}
        </div>
        <div className={styles.field}>
          <input
            type="color"
            value={color}
            aria-label={zh ? '选择主色' : 'Choose primary color'}
            onChange={event => choose(event.target.value)}
          />
          <input
            type="text"
            dir="ltr"
            value={draft}
            aria-label={zh ? '主色 HEX 值' : 'Primary HEX value'}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={invalid}
            aria-describedby={invalid ? 'hex-error' : undefined}
            onFocus={e => e.target.select()}
            onChange={event => {
              const value = event.target.value;
              setDraft(value);
              setInvalid(false);
              if (/^#?[0-9a-f]{6}$/i.test(value.trim())) {
                setColor(tinycolor(value.trim()).toHexString().toUpperCase());
              }
            }}
            onBlur={commit}
            onKeyDown={event => {
              if (event.key === 'Enter') commit();
              if (event.key === 'Escape') choose(color);
            }}
          />
          {invalid && (
            <span role="alert" id="hex-error">
              {zh ? '请输入 3 位或 6 位十六进制色值' : 'Use 3 or 6 hex digits'}
            </span>
          )}
        </div>
        <button
          className={styles.reset}
          type="button"
          title={reset}
          aria-label={reset}
          onClick={() => choose(presets[0])}
        >
          <LuRotateCcw aria-hidden />
        </button>
      </div>
      <div className={styles.art}>
        <SwatchStack
          label={zh ? '切换到下一个预设色' : 'Try the next preset'}
          palette={palette}
          onClick={() => choose(presets[(presets.indexOf(color) + 1) % presets.length])}
        />
      </div>
      <PrimaryScale palette={palette} theme={theme} />
      <AdminFrame palette={palette} theme={theme} />
      <div id="ad-view" data-hide="true" hidden />
    </>
  );
}

const components = { 'palette-editor': PaletteEditor };

export default function Page() {
  return <DefaultPage hidePageNav inDocsComponents={components} />;
}
