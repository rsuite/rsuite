import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { CustomProvider, useMediaQuery } from 'rsuite';

import { Hello } from './components/Hello';

import 'rsuite/dist/rsuite-no-reset.min.css';

function App() {
  const [dark] = useMediaQuery('(prefers-color-scheme: dark)');

  return (
    <CustomProvider theme={dark ? 'dark' : 'light'}>
      <Hello compiler="TypeScript" framework="React" />
    </CustomProvider>
  );
}

createRoot(document.getElementById('example')!).render(<App />);
