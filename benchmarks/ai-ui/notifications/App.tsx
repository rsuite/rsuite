import React, { useState } from 'react';
import { Toggle, CheckPicker, Button } from 'rsuite';
import type { NotificationProps } from './types';

export default function App({ channels, initial, save }: NotificationProps): React.ReactElement {
  const [enabled, setEnabled] = useState(true);
  const [ids, setIds] = useState(() =>
    channels.filter(item => initial.includes(item.value)).map(item => item.value)
  );
  return (
    <>
      <Toggle aria-label="Notifications" checked={enabled} onChange={setEnabled} />
      <CheckPicker data={channels} value={ids} onChange={setIds} disabled={!enabled} />
      <Button onClick={() => save(enabled ? ids : [])}>Save</Button>
    </>
  );
}
