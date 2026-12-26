import { useState } from 'react';
import { Avatar, Box, List, SegmentedControl, Stack, Stat, Tag, Text, Toggle } from 'rsuite';
import { LuNfc, LuArrowDownLeft, LuArrowUpRight } from 'react-icons/lu';
import { type BlockProps, language, money, tones, BlockHeader, Block } from './kit';

export default function Wallet({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [frozen, set] = useState(false);
  const [filter, pick] = useState(0);
  const entries = [
    ['Studio North', 2400, '14:28'],
    ['Linear', -84, '12:06'],
    ['Figma', -156, '10:14'],
    ['Abstract Co.', 850, '09:30'],
    ['Vercel', -42, '08:45']
  ] as const;
  return (
    <Block
      css={`
        .rb .rb-bank {
          position: relative;
          overflow: hidden;
          isolation: isolate;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-sizing: border-box;
          width: 100%;
          max-width: 100%;
          aspect-ratio: 1.65;
          min-height: 180px;
          border-radius: 17px;
          padding: 21px;
          color: white;
          background: radial-gradient(
              ellipse at right top,
              color-mix(in srgb, var(--accent) 78%, black),
              transparent 60%
            ),
            linear-gradient(
              135deg,
              color-mix(in srgb, var(--accent) 28%, black),
              color-mix(in srgb, var(--accent) 43%, black) 63%,
              color-mix(in srgb, var(--accent) 34%, black)
            );
          box-shadow: 0 12px 24px color-mix(in srgb, var(--accent) 16%, transparent);
        }
        .rb-bank:before {
          content: '';
          position: absolute;
          inset: -45% -90% -80% 24%;
          border-radius: 50%;
          transform: rotate(-32deg);
          z-index: -1;
          background: repeating-radial-gradient(
            ellipse at center,
            transparent 0 7px,
            #ffffff24 8px 9px
          );
        }
        .rb .rb-bank b {
          color: white;
          letter-spacing: 1px;
        }
        .rb .rb-bank[data-frozen='true'] {
          filter: grayscale(1);
        }
      `}
    >
      <BlockHeader title={t('Business account', '企业账户')}>
        <Tag size="sm" rounded="full" {...(frozen ? tones.warning : tones.success)}>
          {frozen ? t('Card frozen', '已冻结') : t('Active', '使用中')}
        </Tag>
      </BlockHeader>
      <Box className="rb-split">
        <Stack direction="column" align="stretch" minw={0} spacing={12}>
          <div className="rb-bank" data-frozen={frozen}>
            <Stack wrap align="center" justify="space-between" spacing={10}>
              <b>◈ Atelier</b>
              <LuNfc size={24} />
            </Stack>
            <div
              style={{ font: '500 clamp(15px,2.7cqi,25px) monospace', letterSpacing: '0.04em' }}
              dir="ltr"
            >
              •••• •••• •••• 4286
            </div>
            <Stack wrap align="center" justify="space-between" spacing={10}>
              <span>ALEX CHEN</span>
              <b>08 / 29</b>
            </Stack>
          </div>
          <Stack spacing={12} py={13} justify="space-between">
            <Stat>
              <Stat.Label>{t('Available balance', '可用余额')}</Stat.Label>
              <Stat.Value>$18,420.50</Stat.Value>
            </Stat>
            <Stack
              as="label"
              direction="column"
              align="stretch"
              minw={0}
              style={{ alignItems: 'center', gap: 5 }}
            >
              <Toggle aria-label={t('Freeze card', '冻结卡片')} checked={frozen} onChange={set} />
              {t('Freeze', '冻结')}
            </Stack>
          </Stack>
        </Stack>
        <div>
          <SegmentedControl
            size="sm"
            aria-label={t('Transactions', '交易类型')}
            value={filter}
            onChange={value => pick(Number(value))}
            data={[t('All', '全部'), t('Income', '收入'), t('Spend', '支出')].map(
              (label, value) => ({ label, value })
            )}
          />
          <List>
            {entries.map(
              ([name, amount, time]) =>
                (!filter || (filter === 1) === amount > 0) && (
                  <List.Item key={name}>
                    <Stack spacing={12} align="center">
                      <Avatar
                        size={36}
                        rounded="lg"
                        style={{
                          background: 'var(--wash)',
                          color: amount > 0 ? 'var(--success-ink)' : 'var(--accent-ink)'
                        }}
                      >
                        {amount > 0 ? <LuArrowDownLeft /> : <LuArrowUpRight />}
                      </Avatar>
                      <Stack.Item grow={1} minw={0}>
                        <b>{name}</b>
                        <Text as="div" muted size={13}>
                          {time}
                        </Text>
                      </Stack.Item>
                      <b style={{ color: amount > 0 ? 'var(--success-ink)' : '' }} dir="ltr">
                        {amount > 0 ? '+' : ''}
                        {money(amount)}
                      </b>
                    </Stack>
                  </List.Item>
                )
            )}
          </List>
        </div>
      </Box>
    </Block>
  );
}
