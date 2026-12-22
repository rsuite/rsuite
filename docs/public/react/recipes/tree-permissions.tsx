import React, { useState } from 'react';
import { Button, CheckTreePicker, Tree } from 'rsuite';

export interface Department {
  label: string;
  value: string;
  children?: Department[];
}

export interface TreePermissionsProps {
  departments: Department[];
  initial: string[];
  disabled: string[];
  save: (ids: string[]) => void;
}

function leaves(nodes: Department[]): Department[] {
  return nodes.flatMap(node => (node.children?.length ? leaves(node.children) : [node]));
}

export default function TreePermissions({
  departments,
  initial,
  disabled,
  save
}: TreePermissionsProps): React.ReactElement {
  const blocked = new Set(disabled);
  const available = leaves(departments).filter(node => !blocked.has(node.value));
  const [selection, setSelection] = useState<(string | number)[]>(() =>
    available.filter(node => initial.includes(node.value)).map(node => node.value)
  );
  // A checked parent can represent several leaves in the picker value.
  const [expanded, setExpanded] = useState<(string | number)[]>(selection);
  const ids = new Set(expanded);
  const granted = available.filter(node => ids.has(node.value));

  return (
    <>
      <CheckTreePicker
        aria-label="Departments"
        data={departments}
        cascade
        defaultExpandAll
        disabledItemValues={disabled}
        value={selection}
        onChange={setSelection}
        onCascadeChange={setExpanded}
      />
      <section aria-label="Granted">
        <Tree data={granted} />
      </section>
      <Button
        appearance="primary"
        onClick={() => save(Array.from(new Set(granted.map(node => node.value))))}
      >
        Save
      </Button>
    </>
  );
}
