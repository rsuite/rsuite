import { useId, useState } from 'react';
import {
  Avatar,
  Button,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Stack,
  Table,
  Tag,
  Text,
  Toggle,
  useMediaQuery
} from 'rsuite';
import { type BlockProps, language, initials, tones, BlockHeader, Block } from './kit';

export default function MemberEditor({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [compact] = useMediaQuery('(max-width: 610px)');
  const [people, update] = useState(() =>
    [
      'Ana Chen',
      'Leo Park',
      'Maya Kim',
      'Alex Morgan',
      'Kai Liu',
      'Jo Silva',
      'Ali Jones',
      'Noah Park',
      'Lily Shah',
      'Sam Lin',
      'Daniel Tan',
      'Lee Fu'
    ].map((name, id) => ({
      id,
      name,
      email: name.toLowerCase().replace(' ', '.') + '@example.com'
    }))
  );
  const [query, search] = useState('');
  const [page, go] = useState(1);
  const [draft, edit] = useState<(typeof people)[number] | null>(null);
  const [fail, simulate] = useState(false);
  const [saving, pending] = useState(false);
  const [error, report] = useState('');
  const uid = useId();
  const matches = people.filter(p =>
    (p.name + ' ' + p.email).toLowerCase().includes(query.trim().toLowerCase())
  );
  const role = (id: number) => (
    <Tag size="sm" rounded="full" color={tones[id % 3]}>
      {[t('Owner', '所有者'), t('Editor', '编辑'), t('Viewer', '访客')][id % 3]}
    </Tag>
  );
  async function submit() {
    if (!draft || saving) return;
    const email = draft.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return report(t('Enter a valid email.', '请输入有效邮箱。'));
    pending(true);
    report('');
    await new Promise(resolve => setTimeout(resolve, 520));
    pending(false);
    if (fail) {
      simulate(false);
      report(t('Connection lost. Try again.', '连接中断，请重试。'));
      return;
    }
    update(rows => rows.map(row => (row.id === draft.id ? { ...row, email } : row)));
    edit(null);
  }
  return (
    <Block>
      <BlockHeader
        title={t('Members', '成员')}
        sub={matches.length + t(' people in this workspace', ' 位工作区成员')}
      >
        <Input
          value={query}
          aria-label={t('Search members', '搜索成员')}
          placeholder={t('Search name or email', '搜索姓名或邮箱')}
          style={{ width: 215 }}
          onChange={v => {
            go(1);
            search(v);
          }}
        />
      </BlockHeader>
      <Table
        autoHeight
        rowHeight={62}
        minHeight={matches.length ? 0 : 160}
        rowKey="id"
        data={matches.slice((page - 1) * 4, page * 4)}
        renderEmpty={() => (
          <EmptyState
            size="sm"
            role="status"
            title={t('No matching members', '没有匹配的成员')}
            description={t('Try a different name or email.', '试试其他姓名或邮箱。')}
          />
        )}
      >
        <Table.Column flexGrow={2} minWidth={compact ? 180 : 230} verticalAlign="middle">
          <Table.HeaderCell>{t('Member', '成员')}</Table.HeaderCell>
          <Table.Cell>
            {(p: (typeof people)[number]) => (
              <Stack spacing={10} style={{ flexWrap: 'nowrap' }}>
                {!compact && (
                  <Avatar aria-hidden circle size={36} color={tones[p.id % tones.length]}>
                    {initials(p.name)}
                  </Avatar>
                )}
                <div style={{ overflow: 'hidden' }}>
                  <Stack spacing={6}>
                    <b>{p.name}</b>
                    {compact && role(p.id)}
                  </Stack>
                  <Text
                    as="div"
                    muted
                    size={13}
                    style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}
                  >
                    {p.email}
                  </Text>
                </div>
              </Stack>
            )}
          </Table.Cell>
        </Table.Column>
        {!compact && (
          <Table.Column flexGrow={1} minWidth={106} verticalAlign="middle">
            <Table.HeaderCell>{t('Role', '角色')}</Table.HeaderCell>
            <Table.Cell>{(p: (typeof people)[number]) => role(p.id)}</Table.Cell>
          </Table.Column>
        )}
        <Table.Column width={compact ? 68 : 86} align="right" verticalAlign="middle" fixed="right">
          <Table.HeaderCell>{t('Action', '操作')}</Table.HeaderCell>
          <Table.Cell>
            {(p: (typeof people)[number]) => (
              <Button
                size="sm"
                onClick={() => {
                  edit(p);
                  report('');
                }}
              >
                {t('Edit', '编辑')}
              </Button>
            )}
          </Table.Cell>
        </Table.Column>
      </Table>
      <Stack wrap align="center" justify="space-between" spacing={10}>
        <Stack as="label" wrap spacing={10}>
          <Toggle
            size="sm"
            aria-label={t('Fail next save', '模拟保存失败')}
            checked={fail}
            onChange={simulate}
          />
          {t('Fail next save', '模拟保存失败')}
        </Stack>
        <Pagination
          size="sm"
          total={matches.length}
          activePage={page}
          limit={4}
          onChangePage={go}
        />
      </Stack>
      <Modal open={!!draft} size="xs" onClose={() => !saving && edit(null)}>
        <Modal.Header>
          <Modal.Title>
            {t('Edit ', '编辑 ')}
            {draft?.name}
          </Modal.Title>
        </Modal.Header>
        <form
          noValidate
          onSubmit={e => {
            e.preventDefault();
            submit();
          }}
        >
          <Modal.Body>
            <label htmlFor={uid}>{t('Email', '邮箱')}</label>
            <Input
              type="email"
              id={uid}
              value={draft?.email ?? ''}
              disabled={saving}
              onChange={email => {
                if (draft) edit({ ...draft, email });
                report('');
              }}
            />
            {error && (
              <p role="alert" style={{ color: 'var(--rs-text-error)' }}>
                {error}
              </p>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button type="button" disabled={saving} onClick={() => edit(null)}>
              {t('Cancel', '取消')}
            </Button>
            <Button type="submit" appearance="primary" loading={saving}>
              {t('Save', '保存')}
            </Button>
          </Modal.Footer>
        </form>
      </Modal>
    </Block>
  );
}
