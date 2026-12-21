import { lazy, Suspense, useState } from 'react';
import { Button, CustomProvider, useMediaQuery } from 'rsuite';
import logo from './assets/rsuite.svg';

const CustomDateRangePicker = lazy(() => import('./CustomDateRangePicker'));

export default function App() {
  const [dark] = useMediaQuery('(prefers-color-scheme: dark)');
  const [showPicker, setShowPicker] = useState(false);

  return (
    <CustomProvider theme={dark ? 'dark' : 'light'}>
      <main>
        <img src={logo} alt="" width="44" />
        <img src="/vite.svg" alt="" width="44" />
        <h1>React Suite + Vite</h1>
        <p>The date picker loads on the first click.</p>
        {showPicker ? (
          <Suspense
            fallback={
              <Button loading block>
                Loading dates
              </Button>
            }
          >
            <CustomDateRangePicker />
          </Suspense>
        ) : (
          <Button appearance="primary" block onClick={() => setShowPicker(true)}>
            Choose dates
          </Button>
        )}
        <p>
          Edit <code>src/App.tsx</code> to try Fast Refresh.
        </p>
      </main>
    </CustomProvider>
  );
}
