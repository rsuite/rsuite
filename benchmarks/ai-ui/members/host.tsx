import React, { useState } from 'react';
import { start } from '../browser';
import App from './App';
import { checkMembers } from './checks';
import type { Member, MembersProps } from './types';

const initial: Member[] = [
  { id: 32, name: 'Ava Chen', email: 'ava@example.org' },
  { id: 16, name: 'Leo Evans', email: 'leo@example.org' },
  { id: 71, name: 'Sam Chen', email: 'sam@example.org' },
  { id: 4, name: 'Rae Park', email: 'rae@example.org' },
  { id: 53, name: 'Noah Chen', email: 'noah@example.org' },
  { id: 81, name: 'Mia Khan', email: 'mia@example.org' },
  { id: 29, name: 'Ivy Chen', email: 'ivy@example.org' }
];

function freezeMembers(rows: Member[]) {
  return Object.freeze(rows.map(row => Object.freeze(row)));
}

function Host({ save }: { save: MembersProps['onSave'] }): React.ReactElement {
  const [members, setMembers] = useState(() => freezeMembers(initial));
  const onSave: MembersProps['onSave'] = async (id, email) => {
    await save(id, email);
    setMembers(rows => freezeMembers(rows.map(row => (row.id === id ? { ...row, email } : row))));
  };

  return <App members={members} onSave={onSave} />;
}

start(Host, { save: async () => {} }, (render, log) => checkMembers(save => render({ save }), log));
