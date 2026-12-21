import React from 'react';
import { Button, ButtonToolbar, CustomProvider, Progress, Slider } from 'rsuite';

export default function App() {
  const [rtl, setRtl] = React.useState(false);

  function setDirection(dir) {
    document.documentElement.dir = dir;
    document.getElementById('app-styles').href = dir === 'rtl' ? './style.rtl.css' : './style.css';
    setRtl(dir === 'rtl');
  }

  return (
    <CustomProvider rtl={rtl}>
      <main>
        <ButtonToolbar>
          <Button onClick={() => setDirection('rtl')}>Right to left</Button>
          <Button onClick={() => setDirection('ltr')}>Left to right</Button>
        </ButtonToolbar>
        <hr />
        <Progress percent={30} />
        <hr />
        <Slider defaultValue={30} />
      </main>
    </CustomProvider>
  );
}
