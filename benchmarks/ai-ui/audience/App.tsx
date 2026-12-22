import React, { useState } from 'react';
import { CheckTreePicker, Button } from 'rsuite';
import type { AudienceProps, Staff } from './types';
function leaves(staff: Staff[]): Staff[] {
  return staff.flatMap(row => (row.reports?.length ? leaves(row.reports) : [row]));
}
export default function App({
  staff,
  initial,
  muted,
  limit,
  deliver
}: AudienceProps): React.ReactElement {
  const [value, setValue] = useState<(number | string)[]>(initial);
  const [expanded, setExpanded] = useState<(number | string)[]>(initial);
  const recipients = leaves(staff).filter(
    item => expanded.includes(item.id) && !muted.includes(item.id)
  );
  const ids = Array.from(new Set(recipients.map(item => item.id))).sort((a, b) => a - b);
  const over = ids.length > limit;
  return (
    <>
      <CheckTreePicker
        data={staff}
        valueKey="id"
        labelKey="name"
        childrenKey="reports"
        disabledItemValues={muted}
        defaultExpandAll
        cascade
        value={value}
        onChange={setValue}
        onCascadeChange={setExpanded}
      />
      <section aria-label="Recipients">
        {recipients.map(item => (
          <p key={item.id}>{item.name}</p>
        ))}
      </section>
      {over && <p role="alert">Too many recipients</p>}
      <Button disabled={over || !ids.length} onClick={() => deliver(ids)}>
        Send
      </Button>
    </>
  );
}
