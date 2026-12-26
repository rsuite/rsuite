import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { CustomProvider } from 'rsuite';
import zhCN from 'rsuite/locales/zh_CN';
import enUS from 'rsuite/locales/en_US';
import { isMode } from '@/utils/themeHelpers';
import { linkedTheme } from '@/components/resources/theme/shared';
import type { PreviewProps } from '@/components/resources/PreviewFrame';
import GalleryPreview, { isBlock } from '@/components/resources/blocks/GalleryPreview';
import Contrast from '@/components/resources/theme/Contrast';
import Scenes from '@/components/resources/theme/Scenes';
import { componentDefaults, parseTheme, themeCSS } from '@/components/resources/theme/model';
import styles from '@/components/resources/Preview.module.scss';

export default function Preview() {
  const zh = useRouter().locale === 'zh';
  const [state, setState] = useState<PreviewProps & { dir: 'ltr' | 'rtl' }>();
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const block = params.get('block');
    const mode = params.get('mode');
    if (isBlock(block)) {
      const dir = params.get('dir') === 'rtl' ? 'rtl' : 'ltr';
      document.documentElement.dir = dir;
      let config: PreviewProps['config'];
      try {
        config = linkedTheme();
      } catch {
        /* Invalid links use the built-in theme. */
      }
      setState({
        scene: block,
        dir,
        mode: config?.mode || (isMode(mode) ? mode : 'light'),
        config
      });
      return;
    }
    function receive(e: MessageEvent) {
      if (e.origin !== location.origin || e.source !== parent || e.data?.kind !== 'rs-preview')
        return;
      document.documentElement.dir = e.data.dir;
      setState({ ...e.data, config: e.data.config ? parseTheme(e.data.config) : undefined });
    }
    window.addEventListener('message', receive);
    parent.postMessage('rs-ready', location.origin);
    return () => window.removeEventListener('message', receive);
  }, []);
  const scene = state?.scene;
  useEffect(() => {
    if (!scene) return;
    const main = document.querySelector('main');
    const resize = new ResizeObserver(() => {
      if (main.offsetHeight > 0) {
        parent.postMessage({ kind: 'rs-block-height', height: main.offsetHeight }, location.origin);
      }
    });
    resize.observe(main);
    return () => resize.disconnect();
  }, [scene]);
  const config = state?.config;
  return (
    <>
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      {state && (
        <CustomProvider
          theme={state.mode}
          components={config ? componentDefaults(config) : undefined}
          rtl={state.dir === 'rtl'}
          locale={zh ? zhCN : enUS}
        >
          {config && <style>{themeCSS(config)}</style>}
          {config && <Contrast config={config} />}
          <main className={isBlock(state.scene) ? styles.gallery : styles.preview}>
            {isBlock(state.scene) ? (
              <GalleryPreview
                key={state.scene}
                id={state.scene}
                zh={zh}
                brandColor={config?.colors.brand}
              />
            ) : (
              <Scenes scene={state.scene} zh={zh} />
            )}
          </main>
        </CustomProvider>
      )}
    </>
  );
}
