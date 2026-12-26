import { useState } from 'react';
import { Button, Toggle, Table, Input, Pagination, Modal, Message } from 'rsuite';
import { LuUsers } from 'react-icons/lu';
import s from './Scenes.module.scss';

const team = [
  'Ana Chen',
  'Alex Morgan',
  'Leo Park',
  'Hana Ito',
  'Iris Lee',
  'Daniel Wu',
  'Jo Silva',
  'Ravi Patel',
  'Sam Park'
].map((name, id) => ({ id, name, email: name.toLowerCase().replace(' ', '.') + '@example.com' }));
type Member = (typeof team)[number];
const limit = 5;
export default function Members({ zh }: { zh: boolean }) {
  const [members, update] = useState(team);
  const [query, search] = useState('');
  const [draft, edit] = useState<Member | null>(null);
  const [page, go] = useState(1);
  const [fail, toggle] = useState(false);
  const [error, report] = useState(false);
  const t = (en: string, cn: string) => (zh ? cn : en);
  const results = members.filter(m =>
    (m.name + ' ' + m.email).toLowerCase().includes(query.trim().toLowerCase())
  );
  const current = Math.min(page, Math.ceil(results.length / limit) || 1);
  return (
    <div className={s.stack + ' ' + s.panel}>
      <div className={s.bar}>
        <div className={s.title}>
          <LuUsers />
          {t('Team members', '团队成员')}
        </div>
        <Input
          style={{ width: 210, maxWidth: '100%' }}
          value={query}
          aria-label={t('Search members', '搜索成员')}
          placeholder={t('Search members', '搜索成员')}
          onChange={q => {
            search(q);
            go(1);
          }}
        />
      </div>
      <Table
        autoHeight
        rowKey="id"
        data={results.slice((current - 1) * limit, current * limit)}
        renderEmpty={() => <span>{t('No results', '暂无结果')}</span>}
      >
        <Table.Column flexGrow={1} minWidth={124}>
          <Table.HeaderCell>{t('Name', '姓名')}</Table.HeaderCell>
          <Table.Cell dataKey="name" />
        </Table.Column>
        <Table.Column flexGrow={2} minWidth={215}>
          <Table.HeaderCell>{t('Email', '邮箱')}</Table.HeaderCell>
          <Table.Cell dataKey="email" />
        </Table.Column>
        <Table.Column width={72} fixed="right">
          <Table.HeaderCell>{t('Action', '操作')}</Table.HeaderCell>
          <Table.Cell>
            {(m: Member) => (
              <Button
                appearance="link"
                size="xs"
                onClick={() => {
                  report(false);
                  edit(m);
                }}
              >
                {t('Edit', '编辑')}
              </Button>
            )}
          </Table.Cell>
        </Table.Column>
      </Table>
      <div className={s.bar}>
        <Pagination total={results.length} limit={limit} activePage={current} onChangePage={go} />
        <div className={s.actions}>
          <Toggle
            aria-label={t('Fail next save', '模拟保存失败')}
            checked={fail}
            size="sm"
            onChange={toggle}
          />
          {t('Fail next save', '下次保存失败一次')}
        </div>
      </div>
      <Modal size="xs" open={!!draft} onClose={() => edit(null)}>
        <Modal.Header>
          <Modal.Title>
            {t('Edit ', '编辑 ')}
            {draft?.name}
          </Modal.Title>
        </Modal.Header>
        <form
          onSubmit={e => {
            e.preventDefault();
            if (fail) {
              toggle(false);
              report(true);
              return;
            }
            update(members.map(m => (m.id === draft.id ? draft : m)));
            edit(null);
          }}
        >
          <Modal.Body>
            <label>
              {t('Email', '邮箱')}
              <Input
                required
                type="email"
                value={draft?.email || ''}
                onChange={email => edit({ ...draft, email })}
              />
            </label>
            {error && (
              <Message showIcon type="error">
                {t('Could not save. Try again.', '保存失败，请重试。')}
              </Message>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button type="button" onClick={() => edit(null)}>
              {t('Cancel', '取消')}
            </Button>
            <Button type="submit" appearance="primary">
              {t('Save', '保存')}
            </Button>
          </Modal.Footer>
        </form>
      </Modal>
    </div>
  );
}
