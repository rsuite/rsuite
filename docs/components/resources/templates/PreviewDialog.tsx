import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  LuChevronLeft,
  LuChevronRight,
  LuMoon,
  LuSun,
  LuX,
  LuZoomIn,
  LuZoomOut
} from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import { screenshot, type Mode, type Template } from './catalog';
import styles from './PreviewDialog.module.scss';

interface ThemeProps {
  mode: Mode;
  onChange: (mode: Mode) => void;
}

export function ThemeSwitch({ mode, onChange }: ThemeProps) {
  const zh = useApp().language === 'zh';

  return (
    <div className={styles.themes} role="group" aria-label={zh ? '预览主题' : 'Preview theme'}>
      <button type="button" aria-pressed={mode === 'light'} onClick={() => onChange('light')}>
        <LuSun aria-hidden /> <span>{zh ? '浅色' : 'Light'}</span>
      </button>
      <button type="button" aria-pressed={mode === 'dark'} onClick={() => onChange('dark')}>
        <LuMoon aria-hidden /> <span>{zh ? '深色' : 'Dark'}</span>
      </button>
    </div>
  );
}

interface Props extends ThemeProps {
  item: Template;
  onClose: () => void;
}

export default function PreviewDialog({ item, mode, onChange, onClose }: Props) {
  const zh = useApp().language === 'zh';
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const { screens } = item;

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  function select(next: number) {
    setIndex((next + screens.length) % screens.length);
    setZoomed(false);
  }

  function toggleZoom(event: MouseEvent<HTMLButtonElement>) {
    setZoomed(!zoomed);
    if (zoomed || !event.detail) return;

    // Keep the clicked spot in view as the image expands.
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    requestAnimationFrame(() => {
      const pan = button.parentElement;
      if (pan) {
        pan.scrollLeft = x * (pan.scrollWidth - pan.clientWidth);
        pan.scrollTop = y * (pan.scrollHeight - pan.clientHeight);
      }
    });
  }

  return (
    <dialog
      className={styles.dialog}
      aria-labelledby="preview-title"
      ref={ref}
      onClick={event => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          select(index + (event.key === 'ArrowLeft' ? -1 : 1));
        }
      }}
      onClose={onClose}
    >
      <div className={styles.bar}>
        <h2 id="preview-title">{item.title}</h2>
        <ThemeSwitch mode={mode} onChange={onChange} />
        <button
          type="button"
          className={styles.icon}
          aria-label={zh ? '关闭预览' : 'Close preview'}
          onClick={() => ref.current?.close()}
        >
          <LuX aria-hidden />
        </button>
      </div>
      <div className={styles.viewport} dir="ltr" data-zoomed={zoomed}>
        <div className={styles.pan}>
          <button
            type="button"
            onClick={toggleZoom}
            aria-label={zoomed ? (zh ? '缩小' : 'Zoom out') : zh ? '放大' : 'Zoom in'}
          >
            <img
              src={screenshot(item, mode, index)}
              alt={`${item.title} · ${screens[index].label}`}
              width={1920}
              height={1200}
            />
          </button>
        </div>
        <span>{zoomed ? <LuZoomOut aria-hidden /> : <LuZoomIn aria-hidden />}</span>
      </div>
      <div className={styles.controls} dir="ltr">
        <button
          className={styles.icon}
          type="button"
          aria-label={zh ? '上一张' : 'Previous screen'}
          onClick={() => select(index - 1)}
        >
          <LuChevronLeft aria-hidden />
        </button>
        <div
          className={styles.screens}
          role="group"
          aria-label={zh ? '选择页面' : 'Template screens'}
        >
          {screens.map((screen, i) => (
            <button
              key={screen.id}
              type="button"
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              {screen.label}
            </button>
          ))}
        </div>
        <button
          className={styles.icon}
          type="button"
          aria-label={zh ? '下一张' : 'Next screen'}
          onClick={() => select(index + 1)}
        >
          <LuChevronRight aria-hidden />
        </button>
      </div>
    </dialog>
  );
}
