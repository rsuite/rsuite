import { useEffect, useRef } from 'react';
import { Button } from 'rsuite';
import tinycolor from 'tinycolor2';
import type { ThemeConfig } from './model';

// Resolve the actual foreground chosen by RSuite, including CSS relative colors.
export default function Contrast({ config }: { config: ThemeConfig }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      const rgb = (color: string) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        return { r, g, b };
      };
      const ratios = Array.from(ref.current.children, el => {
        const style = getComputedStyle(el);
        return tinycolor.readability(rgb(style.color), rgb(style.backgroundColor));
      });
      parent.postMessage({ kind: 'rs-contrast', ratios }, location.origin);
    });
    return () => cancelAnimationFrame(frame);
  }, [config]);
  return (
    <div
      ref={ref}
      aria-hidden
      style={{
        position: 'absolute',
        width: 0,
        height: 0,
        overflow: 'hidden',
        visibility: 'hidden'
      }}
    >
      <span style={{ color: 'var(--rs-text-primary)', background: 'var(--rs-body)' }} />
      {['bg', 'hover-bg', 'active-bg'].map(state => (
        <Button
          key={state}
          tabIndex={-1}
          appearance="primary"
          style={
            {
              transition: 'none',
              '--rs-btn-primary-current-bg': 'var(--rs-btn-primary-' + state + ')'
            } as React.CSSProperties
          }
        >
          Aa
        </Button>
      ))}
    </div>
  );
}
