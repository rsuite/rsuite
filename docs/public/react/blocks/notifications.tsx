import { useState } from 'react';
import { Avatar, Button, Stack, Table, Text, Toggle, useMediaQuery } from 'rsuite';
import { LuBell, LuAtSign, LuCheck, LuCalendar, LuRadio } from 'react-icons/lu';
import { type BlockProps, language, tones, BlockHeader, Block } from './kit';

export default function Notifications({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [compact] = useMediaQuery('(max-width: 610px)');
  const events = [
    t('Mentions', '提到我'),
    t('Task updates', '任务变更'),
    t('Weekly digest', '每周摘要'),
    t('Product news', '产品动态')
  ];
  const channels = [t('Email', '邮箱'), t('In app', '站内'), t('Push', '推送')];
  const [saved, save] = useState([
    true,
    true,
    true,
    false,
    true,
    true,
    true,
    false,
    false,
    false,
    true,
    false
  ]);
  const [draft, set] = useState(saved);
  const changed = draft.some((v, i) => v !== saved[i]);
  return (
    <Block>
      <BlockHeader
        title={t('Notifications', '通知设置')}
        sub={t('Choose where to receive each update.', '选择每种消息的接收渠道。')}
      >
        {!compact && (
          <Avatar
            size={36}
            rounded="lg"
            style={{ background: 'var(--wash)', color: 'var(--rs-text-primary)' }}
          >
            <LuBell />
          </Avatar>
        )}
      </BlockHeader>
      <Table autoHeight rowHeight={62} rowKey="id" data={events.map((name, id) => ({ name, id }))}>
        <Table.Column flexGrow={2} minWidth={compact ? 92 : 174} verticalAlign="middle">
          <Table.HeaderCell>{t('Event', '事件')}</Table.HeaderCell>
          <Table.Cell>
            {({ id, name }: { id: number; name: string }) => {
              const Icon = [LuAtSign, LuCheck, LuCalendar, LuRadio][id];
              return compact ? (
                <Text size={12} style={{ whiteSpace: 'normal' }}>
                  {name}
                </Text>
              ) : (
                <Stack spacing={10}>
                  <Avatar size="sm" color={tones[id]}>
                    <Icon />
                  </Avatar>
                  {name}
                </Stack>
              );
            }}
          </Table.Cell>
        </Table.Column>
        {channels.map((ch, j) => (
          <Table.Column
            key={ch}
            flexGrow={compact ? undefined : 1}
            width={compact ? 54 : undefined}
            minWidth={compact ? 54 : 88}
            align="center"
            verticalAlign="middle"
          >
            <Table.HeaderCell>{ch}</Table.HeaderCell>
            <Table.Cell>
              {({ id, name }: { id: number; name: string }) => (
                <Toggle
                  size={compact ? 'sm' : 'md'}
                  aria-label={name + ' · ' + ch}
                  checked={draft[id * 3 + j]}
                  onChange={v => set(draft.map((x, k) => (k === id * 3 + j ? v : x)))}
                />
              )}
            </Table.Cell>
          </Table.Column>
        ))}
      </Table>
      <Stack wrap align="center" justify="space-between" spacing={10} className="rb-foot">
        <Text as="span" muted size={13} role="status">
          {changed ? t('Unsaved changes', '尚未保存') : t('All changes saved', '全部已保存')}
        </Text>
        <Stack wrap align="center" spacing={10}>
          <Button disabled={!changed} onClick={() => set(saved)}>
            {t('Discard', '放弃修改')}
          </Button>
          <Button appearance="primary" disabled={!changed} onClick={() => save(draft)}>
            {t('Save changes', '保存修改')}
          </Button>
        </Stack>
      </Stack>
    </Block>
  );
}
