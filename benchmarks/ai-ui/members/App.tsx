import React, { useState } from 'react';
import { Button, Input, Modal, Pagination, Table } from 'rsuite';
import type { Member, MembersProps } from './types';

const pageSize = 3;

export default function App({ members, onSave }: MembersProps): React.ReactElement {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Member | null>(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const filtered = members.filter(member =>
    member.name.toLowerCase().includes(query.toLowerCase())
  );
  const start = (page - 1) * pageSize;

  function edit(member: Member) {
    setEditing(member);
    setEmail(member.email);
    setError('');
  }

  async function save() {
    if (!editing || saving) return;
    if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave(editing.id, email);
      setEditing(null);
    } catch {
      setError('Could not save the email. Try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main style={{ maxWidth: 800, margin: '40px auto', padding: 16 }}>
      <h2>Members</h2>
      <Input
        aria-label="Search members"
        placeholder="Search members"
        style={{ marginBlock: 16 }}
        value={query}
        onChange={value => {
          setQuery(value);
          setPage(1);
        }}
      />
      <Table
        rowKey="id"
        height={210}
        data={filtered.slice(start, start + pageSize)}
        renderEmpty={() => <p>No members found</p>}
      >
        <Table.Column flexGrow={1}>
          <Table.HeaderCell>Name</Table.HeaderCell>
          <Table.Cell dataKey="name" />
        </Table.Column>
        <Table.Column flexGrow={2}>
          <Table.HeaderCell>Email</Table.HeaderCell>
          <Table.Cell dataKey="email" />
        </Table.Column>
        <Table.Column width={90}>
          <Table.HeaderCell>Action</Table.HeaderCell>
          <Table.Cell>
            {(member: Member) => (
              <Button size="xs" appearance="link" onClick={() => edit(member)}>
                Edit
              </Button>
            )}
          </Table.Cell>
        </Table.Column>
      </Table>
      <Pagination
        total={filtered.length}
        limit={pageSize}
        activePage={page}
        onChangePage={setPage}
      />
      <Modal open={!!editing} size="xs" onClose={() => !saving && setEditing(null)}>
        <Modal.Header>
          <Modal.Title>Edit {editing?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <label htmlFor="email">Email</label>
          <Input id="email" value={email} disabled={saving} onChange={setEmail} />
          {error && <p role="alert">{error}</p>}
        </Modal.Body>
        <Modal.Footer>
          <Button disabled={saving} onClick={() => setEditing(null)}>
            Cancel
          </Button>
          <Button appearance="primary" loading={saving} onClick={save}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </main>
  );
}
