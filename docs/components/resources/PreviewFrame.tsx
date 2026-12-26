import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/hooks/useApp';
import type { BlockId } from './blocks/GalleryPreview';
import type { ThemeScene } from './theme/Scenes';
import type { ThemeConfig } from './theme/model';
export type Mode = ThemeConfig['mode'];
export interface PreviewProps {
  scene: BlockId | ThemeScene;
  mode: Mode;
  config?: ThemeConfig;
}
export default function PreviewFrame({
  title,
  width,
  scene,
  mode,
  config,
  onContrast
}: PreviewProps & { title: string; width?: number; onContrast?: (values: number[]) => void }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(624);
  const {
    theme: [, dir],
    language
  } = useApp();
  useEffect(() => {
    const send = () =>
      ref.current?.contentWindow?.postMessage(
        { kind: 'rs-preview', scene, mode, config, dir },
        location.origin
      );
    const ready = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow || e.origin !== location.origin) return;
      if (e.data === 'rs-ready') send();
      if (e.data?.kind === 'rs-block-height' && Number.isFinite(e.data.height)) {
        setHeight(Math.max(450, Math.min(1150, Math.ceil(e.data.height))));
      }
      if (e.data?.kind === 'rs-contrast') onContrast?.(e.data.ratios);
    };
    window.addEventListener('message', ready);
    send();
    return () => window.removeEventListener('message', ready);
  }, [scene, mode, config, onContrast, dir]);
  return (
    <iframe
      title={title}
      ref={ref}
      src={(language === 'zh' ? '/zh' : '') + '/resources/preview/'}
      style={{
        display: 'block',
        width: width || '100%',
        maxWidth: '100%',
        margin: 'auto',
        border: 0,
        height
      }}
    />
  );
}
