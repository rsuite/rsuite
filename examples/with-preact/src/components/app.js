import React from 'react';
import { Router } from 'preact-router';
import { CustomProvider, useMediaQuery } from 'rsuite';
import Home from '../routes/home';
import Profile from '../routes/profile';

export default function App() {
  const [dark] = useMediaQuery('(prefers-color-scheme: dark)');

  return (
    <CustomProvider theme={dark ? 'dark' : 'light'}>
      <Router>
        <Home path="/" />
        <Profile path="/profile/" user="me" />
        <Profile path="/profile/:user" />
      </Router>
    </CustomProvider>
  );
}
