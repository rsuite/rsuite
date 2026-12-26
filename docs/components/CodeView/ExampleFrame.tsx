import { useEffect, useRef, useState } from 'react';

// Only the local editor supplies code. Shareable URLs select a bundled example by name.
export function useExampleEditor(standalone: boolean, update: (source: string) => void) {
  useEffect(() => {
    if (!standalone || !window.frameElement) return;
    const frame = window.frameElement;
    const edit = (event: CustomEvent<string>) => update(event.detail);
    frame.addEventListener('rs-example-edit', edit);
    const main = document.querySelector('main');
    const resize = new ResizeObserver(() => {
      frame.dispatchEvent(new CustomEvent('rs-example-height', { detail: main.offsetHeight }));
    });
    resize.observe(main);
    frame.dispatchEvent(new Event('rs-example-ready'));
    return () => {
      resize.disconnect();
      frame.removeEventListener('rs-example-edit', edit);
    };
  }, [standalone, update]);
}

export function ExampleFrame({
  src,
  code,
  width,
  title
}: {
  src: string;
  code: string;
  width: number;
  title: string;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, resize] = useState(160);
  useEffect(() => {
    const node = ref.current;
    const edit = () => node.dispatchEvent(new CustomEvent('rs-example-edit', { detail: code }));
    const measure = (event: CustomEvent<number>) =>
      resize(Math.min(1150, Math.max(100, event.detail)));
    node.addEventListener('rs-example-ready', edit);
    node.addEventListener('rs-example-height', measure);
    edit();
    return () => {
      node.removeEventListener('rs-example-ready', edit);
      node.removeEventListener('rs-example-height', measure);
    };
  }, [code, src]);
  return (
    <iframe
      ref={ref}
      title={title}
      src={src}
      style={{ display: 'block', border: 0, margin: 'auto', width: width || '100%', height }}
    />
  );
}
