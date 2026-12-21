// @flow

import * as React from 'react';
import Button from 'rsuite/Button';
import 'rsuite/Button/styles/index.css';

export default function Counter({ label }: { label: string }): React.Node {
  const [count, setCount] = React.useState<number>(0);
  return (
    <Button appearance="primary" onClick={() => setCount(count + 1)}>
      {label} {count}
    </Button>
  );
}
