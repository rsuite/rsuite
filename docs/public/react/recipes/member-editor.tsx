import React, { useId, useState } from 'react';
import { Button, Input, Modal, Pagination, Table } from 'rsuite';

export interface Member {
  id: number;
  name: string;
  email: string;
}

export interface MemberEditorProps {
  members: readonly Member[];
  /** Refresh members after a successful update. Reject to keep the draft open. */
  onSave: (id: number, email: string) => Promise<void>;
  pageSize?: number;
}

export default function MemberEditor({
  members,
  onSave,
  pageSize = 3
}: MemberEditorProps): React.ReactElement {
  if (!Number.isInteger(pageSize) || pageSize < 1) throw new RangeError('Invalid page size');
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState<Member | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const filter = query.trim().toLowerCase();
  const matches = members.filter(row => row.name.toLowerCase().includes(filter));
  const current = Math.min(page, Math.ceil(matches.length / pageSize) || 1);
  const offset = (current - 1) * pageSize;

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!draft || saving) return;
    const email = draft.email.trim();
    if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(draft.id, email);
      setDraft(null);
    } catch {
      setError('Could not save this email. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-label="Members">
      <Input
        aria-label="Search members"
        placeholder="Search members"
        value={query}
        onChange={value => {
          setQuery(value);
          setPage(1);
        }}
      />
      <Table
        rowKey="id"
        data={matches.slice(offset, offset + pageSize)}
        autoHeight
        renderEmpty={() => <p>No members found</p>}
      >
        <Table.Column flexGrow={1} minWidth={120}>
          <Table.HeaderCell>Name</Table.HeaderCell>
          <Table.Cell dataKey="name" />
        </Table.Column>
        <Table.Column flexGrow={2} minWidth={180}>
          <Table.HeaderCell>Email</Table.HeaderCell>
          <Table.Cell dataKey="email" />
        </Table.Column>
        <Table.Column width={90}>
          <Table.HeaderCell>Action</Table.HeaderCell>
          <Table.Cell>
            {(row: Member) => (
              <Button
                appearance="link"
                size="xs"
                onClick={() => {
                  setError('');
                  setDraft({ ...row });
                }}
              >
                Edit
              </Button>
            )}
          </Table.Cell>
        </Table.Column>
      </Table>
      <Pagination
        total={matches.length}
        limit={pageSize}
        activePage={current}
        onChangePage={setPage}
      />
      <Modal open={!!draft} size="xs" onClose={() => !saving && setDraft(null)}>
        <Modal.Header>
          <Modal.Title>Edit {draft?.name}</Modal.Title>
        </Modal.Header>
        <form onSubmit={save} noValidate>
          <Modal.Body>
            <label htmlFor={inputId}>Email</label>
            <Input
              type="email"
              id={inputId}
              value={draft?.email ?? ''}
              disabled={saving}
              onChange={email => {
                if (draft) setDraft({ ...draft, email });
                setError('');
              }}
            />
            {error && <p role="alert">{error}</p>}
          </Modal.Body>
          <Modal.Footer>
            <Button type="button" disabled={saving} onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button type="submit" appearance="primary" disabled={saving} loading={saving}>
              Save
            </Button>
          </Modal.Footer>
        </form>
      </Modal>
    </section>
  );
}
