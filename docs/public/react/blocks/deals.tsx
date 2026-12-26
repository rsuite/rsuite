import { useState } from 'react';
import { Avatar, List, SelectPicker, Stack, Stat, Tag, Text } from 'rsuite';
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

export default function Deals({ zh }: BlockProps = {}) {
  const t = language(zh);
  const names = ['Northwind', 'Studio K', 'Lucent', 'Arbor'];
  const amounts = [28000, 15000, 12000, 9000];
  const [stages, set] = useState([1, 2, 0, 3]);
  const labels = [
    t('Discovery', '接洽'),
    t('Proposal', '提案'),
    t('Negotiation', '洽谈'),
    t('Won', '成交')
  ];
  const stagesPalette = [tones.accent, category(2), category(3), tones.success];
  const odds = [0.2, 0.5, 0.8, 1];
  const totals = labels.map((_, i) =>
    amounts.reduce((n, a, j) => n + (stages[j] === i ? a : 0), 0)
  );
  return (
    <Block
      css={`
        @container (max-width: 445px) {
          .rb .rb-stages {
            display: grid;
            grid-template-columns: 1fr 1fr;
          }
          .rb .rb-deal .rs-avatar {
            display: none;
          }
        }
      `}
    >
      <BlockHeader
        title={t('Sales pipeline', '销售漏斗')}
        sub={t('4 opportunities · $64,000', '4 个商机 · $64,000')}
      >
        <Stat role="status">
          <Stat.Label>{t('Weighted forecast', '加权预测')}</Stat.Label>
          <Stat.Value>{money(totals.reduce((s, v, i) => s + v * odds[i], 0))}</Stat.Value>
        </Stat>
      </BlockHeader>
      <Stack style={{ gap: 4, flexWrap: 'nowrap' }}>
        {totals.map(
          (n, i) =>
            n > 0 && (
              <div
                key={i}
                style={{ flex: n, height: 22, background: stagesPalette[i].color, borderRadius: 6 }}
              />
            )
        )}
      </Stack>
      <Stack className="rb-stages" wrap align="center" justify="space-between" spacing={10}>
        {labels.map((l, i) => (
          <Stack direction="column" align="stretch" minw={0} style={{ gap: 4 }} key={i}>
            <Tag size="sm" rounded="full" {...stagesPalette[i]}>
              {l}
            </Tag>
            <b>{money(totals[i])}</b>
          </Stack>
        ))}
      </Stack>
      <div className="rb-foot">
        <List>
          {names.map((n, i) => (
            <List.Item key={n}>
              <Stack className="rb-deal" spacing={12} align="center">
                <Avatar aria-hidden circle size={36} {...category(i)}>
                  {initials(n)}
                </Avatar>
                <Stack.Item grow={1} minw={0}>
                  <b>{n}</b>
                  <Text as="div" muted size={13}>
                    {odds[stages[i]] * 100}% · {money(amounts[i])}
                  </Text>
                </Stack.Item>
                <SelectPicker
                  style={{ width: 'clamp(128px, 33cqi, 154px)' }}
                  block
                  value={stages[i]}
                  aria-label={n}
                  searchable={false}
                  cleanable={false}
                  data={labels.map((label, value) => ({ label, value }))}
                  onChange={v => set(stages.map((s, j) => (j === i ? (v ?? s) : s)))}
                />
              </Stack>
            </List.Item>
          ))}
        </List>
      </div>
    </Block>
  );
}
