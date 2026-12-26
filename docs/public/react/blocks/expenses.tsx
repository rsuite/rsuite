import { useState } from 'react';
import { Avatar, Box, Button, Stack, Tag, Text, Textarea } from 'rsuite';
import { LuReceipt, LuCheck } from 'react-icons/lu';
import {
  type BlockProps,
  language,
  money,
  initials,
  tones,
  category,
  BlockHeader,
  Block
} from './kit';

export default function Expenses({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [claims, update] = useState(
    [
      ['Alex Chen', t('Flight to London', '伦敦机票'), 648],
      ['Sam Park', t('Team dinner', '团队聚餐'), 184],
      ['Noah Hill', t('Cloud hosting', '云服务'), 96]
    ].map(([who, title, n]) => ({
      who: String(who),
      title: String(title),
      amount: Number(n),
      state: 0,
      note: ''
    }))
  );
  const [idx, pick] = useState(0);
  const item = claims[idx];
  function patch(changes: Partial<typeof item>) {
    update(claims.map((c, i) => (idx === i ? { ...c, ...changes } : c)));
  }
  const statusColors = [tones.warning, tones.success, tones.error];
  const status = [t('Pending', '待审批'), t('Approved', '已通过'), t('Returned', '已退回')];
  return (
    <Block>
      <BlockHeader
        title={t('Expense review', '报销审核')}
        sub={
          t('Pending total', '待审合计') +
          ' · ' +
          money(claims.reduce((s, v) => s + (v.state ? 0 : v.amount), 0))
        }
      />
      <Box className="rb-grid">
        <Stack direction="column" align="stretch" minw={0} spacing={12}>
          {claims.map((c, i) => (
            <Button
              appearance="subtle"
              block
              key={c.who}
              className="rb-choice"
              style={{
                padding: 14,
                border:
                  '1px solid ' + (i === idx ? 'var(--accent-line)' : 'var(--rs-border-primary)'),
                borderRadius: 12,
                background: i === idx ? 'var(--tint)' : ''
              }}
              aria-pressed={i === idx}
              onClick={() => pick(i)}
            >
              <Avatar aria-hidden circle size={36} {...category(i)}>
                {initials(c.who)}
              </Avatar>
              <Stack.Item grow={1} minw={0}>
                <b>{c.who}</b>
                <Text as="div" muted size={13}>
                  {c.title}
                </Text>
              </Stack.Item>
              <div style={{ textAlign: 'end' }}>
                <b>{money(c.amount)}</b>
                <div>
                  <Tag size="sm" rounded="full" {...statusColors[c.state]}>
                    {status[c.state]}
                  </Tag>
                </div>
              </div>
            </Button>
          ))}
        </Stack>
        <Stack
          direction="column"
          align="stretch"
          minw={0}
          spacing={12}
          rounded="lg"
          p={16}
          bg="var(--wash)"
        >
          <Stack wrap align="center" justify="space-between" spacing={10}>
            <LuReceipt size={24} />
            <span>EXP-00{74 + idx}</span>
          </Stack>
          <b className="rb-number">{money(item.amount)}</b>
          <strong>{item.title}</strong>
          <div>
            {item.who} · {t('Company card', '公司卡')}
          </div>
          {item.state === 0 ? (
            <>
              <Textarea
                rows={2}
                aria-label={t('Review note', '审批备注')}
                value={item.note}
                onChange={note => patch({ note })}
                placeholder={t('Reason required to return', '退回需填写原因')}
              />
              <Stack wrap align="center" spacing={10}>
                <Button disabled={!item.note.trim()} onClick={() => patch({ state: 2 })}>
                  {t('Return', '退回')}
                </Button>
                <Button appearance="primary" onClick={() => patch({ state: 1 })}>
                  <LuCheck />
                  {t('Approve', '通过')}
                </Button>
              </Stack>
            </>
          ) : (
            <>
              <span role="status">
                {status[item.state]} · {item.note}
              </span>
              <Button onClick={() => patch({ state: 0 })}>{t('Undo decision', '撤销决定')}</Button>
            </>
          )}
        </Stack>
      </Box>
    </Block>
  );
}
