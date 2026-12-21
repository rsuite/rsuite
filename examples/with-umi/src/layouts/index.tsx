import React from 'react';
import { CustomProvider, useMediaQuery } from 'rsuite';
import { Outlet } from 'umi';

export default function Layout() {
  const [dark] = useMediaQuery('(prefers-color-scheme: dark)');

  return (
    <CustomProvider theme={dark ? 'dark' : 'light'}>
      <Outlet />
    </CustomProvider>
  );
}
