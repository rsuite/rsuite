import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import {
  LuMonitor,
  LuTablet,
  LuSmartphone,
  LuSun,
  LuMoon,
  LuContrast,
  LuMaximize,
  LuMinimize,
  LuRefreshCw,
  LuExternalLink,
  LuPalette
} from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import { isMode } from '@/utils/themeHelpers';
import type { Mode } from './PreviewFrame';
import s from './PreviewTools.module.scss';

const modes = {
  light: ['Light', '浅色'],
  dark: ['Dark', '深色'],
  'high-contrast': ['High contrast', '高对比度']
};

const sizes = { 0: ['Desktop', '桌面'], 768: ['Tablet', '平板'], 375: ['Mobile', '手机'] };

interface Props {
  target: RefObject<HTMLElement>;
  mode: Mode;
  setMode: (mode: Mode) => void;
  width: number;
  setWidth: (value: number) => void;
  onReset: () => void;
  onFullscreenChange?: (active: boolean) => void;
  href: string;
  custom?: { active: boolean; choose: () => void };
  children?: ReactNode;
}

export default function PreviewTools({
  target,
  mode,
  setMode,
  width,
  setWidth,
  onReset,
  onFullscreenChange,
  href,
  custom,
  children
}: Props) {
  const zh = useApp().language === 'zh';
  const l = zh ? 1 : 0;
  const [full, setFull] = useState(false);
  useEffect(() => {
    const update = () => {
      const active = document.fullscreenElement === target.current;
      setFull(active);
      onFullscreenChange?.(active);
    };
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, [target, onFullscreenChange]);
  const Device = width === 0 ? LuMonitor : width <= 480 ? LuSmartphone : LuTablet;
  const Theme = custom?.active
    ? LuPalette
    : mode === 'dark'
      ? LuMoon
      : mode === 'light'
        ? LuSun
        : LuContrast;
  const reset = zh ? '重置示例' : 'Reset example';
  const expand = full
    ? zh
      ? '退出全屏'
      : 'Exit fullscreen'
    : zh
      ? '全屏预览'
      : 'Fullscreen preview';
  const open = zh ? '在新标签页打开' : 'Open in new tab';
  const device = zh ? '设备' : 'Device';
  const theme = zh ? '预览主题' : 'Preview theme';
  const mine = zh ? '我的主题' : 'My theme';
  return (
    <div className={s.tools} role="group" aria-label={zh ? '预览设置' : 'Preview settings'}>
      <label title={device}>
        <Device />
        <select aria-label={device} value={width} onChange={e => setWidth(+e.target.value)}>
          {[0, 768, 375].map(n => (
            <option key={n} value={n}>
              {sizes[n][l]}
            </option>
          ))}
          {!Object.hasOwn(sizes, width) && <option value={width}>{width}px</option>}
        </select>
      </label>
      <label title={theme}>
        <Theme />
        <select
          aria-label={theme}
          value={custom?.active ? 'custom' : mode}
          onChange={e => (isMode(e.target.value) ? setMode(e.target.value) : custom?.choose())}
        >
          {Object.entries(modes).map(([id, label]) => (
            <option key={id} value={id}>
              {label[l]}
            </option>
          ))}
          {custom && <option value="custom">{mine}</option>}
        </select>
      </label>
      {children}
      <button type="button" title={reset} aria-label={reset} onClick={onReset}>
        <LuRefreshCw />
      </button>
      {typeof document !== 'undefined' && document.fullscreenEnabled && (
        <button
          type="button"
          title={expand}
          aria-label={expand}
          onClick={() => {
            if (full) document.exitFullscreen();
            else
              target.current
                ?.requestFullscreen()
                .catch(() => window.open(href, '_blank', 'noopener'));
          }}
        >
          {full ? <LuMinimize /> : <LuMaximize />}
        </button>
      )}
      <a href={href} target="_blank" title={open} aria-label={open} rel="noopener noreferrer">
        <LuExternalLink />
      </a>
    </div>
  );
}

export function PreviewSize({
  width,
  setWidth,
  children
}: Pick<Props, 'width' | 'setWidth' | 'children'>) {
  const zh = useApp().language === 'zh';
  return (
    <div className={s.surface} data-sized={!!width}>
      <div className={width ? s.scroll : undefined}>{children}</div>
      {width > 0 && (
        <label className={s.resize} dir="ltr">
          <input
            aria-label={zh ? '调整预览宽度' : 'Resize preview'}
            type="range"
            min={320}
            max={1280}
            value={width}
            onChange={e => setWidth(+e.target.value)}
          />
          <span>{width}px</span>
        </label>
      )}
    </div>
  );
}
