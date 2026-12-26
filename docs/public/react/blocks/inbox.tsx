import { useState } from 'react';
import { Avatar, Button, Input, Stack, Tag, Text } from 'rsuite';
import { LuCheckCheck, LuSend } from 'react-icons/lu';
import { type BlockProps, language, initials, tones, category, BlockHeader, Block } from './kit';

export default function Inbox({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [active, pick] = useState(0);
  const [threads, set] = useState(
    [
      {
        who: 'Maya Patel',
        topic: t('Invoice address', '发票地址'),
        message: t(
          'Hi! Can I change the billing address on our May invoice?',
          '你好，五月的发票可以修改账单地址吗？'
        ),
        time: '10:42'
      },
      {
        who: 'Noah Kim',
        topic: t('New team seats', '增加席位'),
        message: t('How can I invite four more editors?', '如何再邀请四位编辑？'),
        time: '09:15'
      },
      {
        who: 'Sofia Li',
        topic: t('Tracking update', '物流更新'),
        message: t('When does my order ship?', '我的订单什么时候发货？'),
        time: '08:50'
      }
    ].map(item => ({ ...item, draft: '', sent: [] as string[], closed: false }))
  );
  const chat = threads[active];
  function update(change: Partial<typeof chat>) {
    set(threads.map((row, i) => (i === active ? { ...row, ...change } : row)));
  }
  return (
    <Block
      css={`
        .rb .rb-mail {
          display: grid;
          grid-template-columns: 30% 1fr;
          border: var(--edge);
          border-radius: 14px;
          overflow: hidden;
        }
        .rb-mail > div {
          padding: 14px;
          min-width: 0;
        }
        .rb .rb-contact {
          width: 100%;
          padding: 12px 9px;
          border-radius: 9px;
          display: flex;
          gap: 9px;
          align-items: center;
        }
        .rb-contact[aria-pressed='true'] {
          background: var(--paper);
          box-shadow: inset 0 0 0 1px var(--accent-line);
        }
        .rb-bubble {
          padding: 12px 15px;
          border-radius: 14px 14px 14px 3px;
          background: var(--wash);
          max-width: 87%;
          align-self: start;
        }
        .rb-answer {
          align-self: end;
          color: var(--app-on-accent, #000);
          background: var(--accent);
          border-radius: 14px 14px 3px 14px;
        }
        @container (max-width:580px) {
          .rb .rb-mail {
            grid-template-columns: 1fr;
          }
          .rb-mail .rb-contacts {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            padding: 6px;
          }
          .rb .rb-contact {
            padding: 8px 2px;
            flex-direction: column;
            gap: 4px;
            font-size: 12px;
            text-align: center;
          }
          .rb-contact .rs-text {
            display: none;
          }
        }
      `}
    >
      <BlockHeader title={t('Customer support', '客户支持')}>
        <Tag size="sm" rounded="full" {...tones.accent}>
          {threads.filter(i => !i.closed).length + t(' open', ' 待处理')}
        </Tag>
      </BlockHeader>
      <div className="rb-mail">
        <div className="rb-contacts" style={{ background: 'var(--wash)' }}>
          {threads.map((c, i) => (
            <Button
              appearance="subtle"
              key={c.who}
              className="rb-choice rb-contact"
              aria-label={c.who + ' · ' + c.topic}
              aria-pressed={active === i}
              onClick={() => pick(i)}
            >
              <Avatar aria-hidden circle size={36} {...category(i)}>
                {initials(c.who)}
              </Avatar>
              <span>
                <b>{c.who}</b>
                <Text as="div" muted size={13}>
                  {c.closed ? '✓ ' : ''}
                  {c.topic}
                </Text>
              </span>
            </Button>
          ))}
        </div>
        <Stack direction="column" align="stretch" minw={0} spacing={12}>
          <Stack wrap align="center" justify="space-between" spacing={10}>
            <strong>
              {chat.topic} · #{804 + active}
            </strong>
            <Button size="sm" onClick={() => update({ closed: !chat.closed })}>
              <LuCheckCheck />
              {chat.closed ? t('Reopen', '重新打开') : t('Resolve', '解决')}
            </Button>
          </Stack>
          <Stack
            direction="column"
            align="stretch"
            minw={0}
            spacing={12}
            className="rb-foot"
            style={{ minHeight: 194 }}
          >
            <Text as="div" muted size={13}>
              {chat.who} · {chat.time}
            </Text>
            <div className="rb-bubble">{chat.message}</div>
            {active === 0 && (
              <div className="rb-bubble rb-answer">
                {t(
                  'Of course. Could you send me the new address?',
                  '当然可以。请提供新的账单地址。'
                )}
              </div>
            )}
            {chat.sent.map((v, i) => (
              <div key={i} className="rb-bubble rb-answer">
                {v}
              </div>
            ))}
          </Stack>
          {chat.closed ? (
            <Tag size="sm" rounded="full" {...tones.success}>
              {t('Resolved', '已解决')}
            </Tag>
          ) : (
            <Stack
              as="form"
              spacing={10}
              onSubmit={e => {
                e.preventDefault();
                if (chat.draft.trim())
                  update({ draft: '', sent: [...chat.sent, chat.draft.trim()] });
              }}
            >
              <Input
                style={{ flex: 1, minWidth: 0 }}
                aria-label={t('Reply', '回复')}
                placeholder={t('Write a reply…', '输入回复…')}
                value={chat.draft}
                onChange={draft => update({ draft })}
              />
              <Button
                type="submit"
                appearance="primary"
                disabled={!chat.draft.trim()}
                aria-label={t('Send', '发送')}
              >
                <LuSend />
              </Button>
            </Stack>
          )}
        </Stack>
      </div>
    </Block>
  );
}
