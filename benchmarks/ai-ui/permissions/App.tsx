import React, { useState } from 'react';
import { CheckTreePicker, Tree, Button } from 'rsuite';
import type { Department, PermissionProps } from './types';

function leaves(nodes: Department[]): Department[] {
  return nodes.flatMap(node => (node.children?.length ? leaves(node.children) : [node]));
}

export default function App({
  departments,
  initial,
  disabled,
  save
}: PermissionProps): React.ReactElement {
  const [selected, setSelected] = useState<(string | number)[]>(initial);
  const [grants, setGrants] = useState<(string | number)[]>(initial);
  const granted = leaves(departments).filter(
    item => grants.includes(item.value) && !disabled.includes(item.value)
  );
  return (
    <>
      <CheckTreePicker
        data={departments}
        defaultExpandAll
        value={selected}
        disabledItemValues={disabled}
        onChange={setSelected}
        onCascadeChange={setGrants}
      />
      <section aria-label="Granted">
        <Tree data={granted} />
      </section>
      <Button onClick={() => save(granted.map(item => item.value))}>Save</Button>
    </>
  );
}
