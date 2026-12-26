import React, { useState, useMemo, useCallback } from 'react';
import StyleHead from '../components/StyleHead';
import canUseDOM from 'dom-lib/canUseDOM';
import TypedPrompt from '@/components/TypedPrompt';
import NProgress from 'nprogress';
import zhCN from 'rsuite/locales/zh_CN';
import enUS from 'rsuite/locales/en_US';
import Router, { useRouter } from 'next/router';
import AppProvider from '@/components/AppProvider';
import { CustomProvider, CustomProviderProps } from 'rsuite';
import { AppContainer } from '@/components/layout/AppContainer';
import { getMessages } from '../locales';
import {
  DirectionType,
  isMode,
  getDefaultTheme,
  readTheme,
  ThemeType,
  writeTheme
} from '../utils/themeHelpers';
import type { AppProps } from 'next/app';
import '../styles/index.scss';

Router.events.on('routeChangeStart', url => {
  NProgress.start();
  if (process.env.DEV) {
    console.log(`Loading: ${url}`);
  }
});
Router.events.on('routeChangeComplete', () => {
  NProgress.done();

  window['_ha']?.('send', 'pageview', {
    title: document.title,
    url: document.location.href
  });
});
Router.events.on('routeChangeError', () => NProgress.done());

function App({ Component, pageProps }: AppProps) {
  const [defaultThemeName, defaultDirection] = useMemo<[ThemeType, DirectionType]>(readTheme, [
    getDefaultTheme()
  ]);
  const [themeName, setThemeName] = useState<CustomProviderProps['theme']>(defaultThemeName);
  const [direction, setDirection] = useState(defaultDirection);
  const router = useRouter();
  const example = typeof router.query.demo === 'string';
  const activeTheme = example && isMode(router.query.mode) ? router.query.mode : themeName;
  const [styleLoaded, setStyleLoaded] = useState(false);

  const handleStyleHeadLoaded = useCallback(() => {
    setStyleLoaded(true);
  }, []);

  const onChangeTheme = useCallback(
    newThemeName => {
      setThemeName(newThemeName);
      writeTheme(newThemeName, direction);
    },
    [direction]
  );

  React.useEffect(() => {
    if (!canUseDOM || example) {
      return;
    }
    const media = matchMedia('(prefers-color-scheme: dark)');

    // todo Improve the preference logic
    // e.g. whether use prefers high-contrast theme when in dark mode
    function handlePrefersColorSchemeChange(e: MediaQueryListEvent) {
      // prefers dark
      if (e.matches) {
        onChangeTheme('dark');
      } else {
        onChangeTheme('light');
      }
    }

    media?.addEventListener?.('change', handlePrefersColorSchemeChange);

    return () => {
      media?.removeEventListener?.('change', handlePrefersColorSchemeChange);
    };
  }, [themeName, direction, onChangeTheme, example]);

  const loadStylesheetForDirection = useCallback(
    async (direction: DirectionType) => {
      const html = document.querySelector('html');
      html.setAttribute('dir', direction);
      writeTheme(themeName, direction);
    },
    [themeName]
  );

  const onChangeDirection = useCallback(() => {
    const newDirection = direction === 'ltr' ? 'rtl' : 'ltr';
    setDirection(newDirection);
  }, [direction]);

  const locales = getMessages(router.locale);

  React.useEffect(() => {
    if (example) document.documentElement.dir = direction;
    else loadStylesheetForDirection(direction);
  }, [direction, example]);

  return (
    <React.StrictMode>
      <CustomProvider
        locale={router.locale === 'zh' ? zhCN : enUS}
        rtl={direction === 'rtl'}
        theme={activeTheme}
      >
        <AppContainer>
          <AppProvider
            value={{
              locales,
              language: router.locale,
              localePath: router.locale === 'zh' ? '/zh-CN' : '/en-US',
              theme: [activeTheme, direction],
              onChangeDirection,
              onChangeTheme,
              styleLoaded
            }}
          >
            <StyleHead onLoaded={handleStyleHeadLoaded} />
            <Component {...pageProps} />
          </AppProvider>
        </AppContainer>
        {!example && <TypedPrompt />}
      </CustomProvider>
    </React.StrictMode>
  );
}

// Keep preview theme and direction changes out of the documentation site's storage.
export default function DocsApp(props: AppProps) {
  const { Component, pageProps, router } = props;
  return router.pathname === '/resources/preview' ? (
    <Component {...pageProps} />
  ) : (
    <App {...props} />
  );
}
