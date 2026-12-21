'use client';

import React from 'react';
import { CustomProvider, useMediaQuery } from 'rsuite';
import 'rsuite/dist/rsuite-no-reset.min.css';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [dark] = useMediaQuery('(prefers-color-scheme: dark)');

  return (
    <html lang="en">
      <head>
        <title>React Suite + Next.js App Router</title>
        <meta name="description" content="A modern Next.js application with React Suite components" />
      </head>
      <body>
        <CustomProvider theme={dark ? 'dark' : 'light'}>{children}</CustomProvider>
      </body>
    </html>
  );
}
