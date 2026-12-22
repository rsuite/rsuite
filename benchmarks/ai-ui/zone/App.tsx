import React, { useState } from 'react';
import { Button, Cascader } from 'rsuite';
import type { ZoneProps } from './types';

export default function App({ zones, choose }: ZoneProps): React.ReactElement {
  const [value, setValue] = useState<number | null>(null);
  function commit(code: number | null) {
    setValue(code);
    choose(code);
  }
  return (
    <>
      <Cascader<number | null>
        data={zones}
        valueKey="code"
        labelKey="title"
        childrenKey="areas"
        placeholder="Choose zone"
        value={value}
        onChange={commit}
      />
      <Button onClick={() => value !== null && commit(null)}>Reset</Button>
    </>
  );
}
