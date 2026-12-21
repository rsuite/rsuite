import React from 'react';
import '@/styles/globals.css';
import 'rsuite/dist/rsuite-no-reset.min.css';
import type { AppProps } from 'next/app';
import { CustomProvider, useMediaQuery } from 'rsuite';

export default function App({ Component, pageProps }: AppProps) {
  const [dark] = useMediaQuery('(prefers-color-scheme: dark)');
  return (
    <CustomProvider theme={dark ? 'dark' : 'light'}>
      <Component {...pageProps} />
    </CustomProvider>
  );
}
