import { useState } from 'react';
import { Box, Button, SegmentedControl, Stack, Text } from 'rsuite';
import { type BlockProps, language, category, BlockHeader, Block } from './kit';

export default function Traffic({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [orders, set] = useState(false);
  const [selected, pick] = useState(-1);
  const channels = [
    t('Organic search', '自然搜索'),
    t('Direct', '直接访问'),
    t('Social', '社交媒体'),
    t('Referrals', '外部推荐'),
    t('Email', '邮件推广')
  ];
  const channelColor = (i: number) => (i === 0 ? 'var(--accent-line)' : category(i).color);
  const data = orders ? [468, 356, 182, 156, 78] : [18420, 8200, 6040, 4450, 3190];
  const sum = data.reduce((a, b) => a + b, 0);
  const value = selected < 0 ? sum : data[selected];
  return (
    <Block>
      <BlockHeader title={t('Acquisition', '获客分析')} sub={t('Last 30 days', '过去 30 天')}>
        <SegmentedControl
          size="sm"
          aria-label={t('Metric', '统计指标')}
          value={Number(orders)}
          onChange={value => set(value === 1)}
          data={[t('Visitors', '访客'), t('Conversions', '转化')].map((label, value) => ({
            label,
            value
          }))}
        />
      </BlockHeader>
      <Box className="rb-grid" style={{ alignItems: 'center' }}>
        <div style={{ position: 'relative', maxWidth: 300, width: '100%', margin: 'auto' }}>
          <svg viewBox="0 0 120 120" width="100%" aria-hidden>
            <g transform="rotate(-90 60 60)">
              {data.map((n, i) => (
                <circle
                  key={i}
                  cx="60"
                  cy="60"
                  r="49"
                  fill="none"
                  stroke={channelColor(i)}
                  opacity={selected < 0 || selected === i ? 1 : 0.2}
                  strokeWidth="15"
                  pathLength="100"
                  strokeDasharray={(n * 100) / sum - 0.5 + ' 100'}
                  strokeDashoffset={(-data.slice(0, i).reduce((a, b) => a + b, 0) * 100) / sum}
                />
              ))}
            </g>
          </svg>
          <div
            role="status"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeContent: 'center',
              textAlign: 'center'
            }}
          >
            <Text as="span" muted size={13}>
              {channels[selected] || t('All channels', '全部渠道')}
            </Text>
            <strong className="rb-number">{value.toLocaleString('en-US')}</strong>
          </div>
        </div>
        <div>
          {channels.map((c, i) => (
            <Button
              appearance="subtle"
              block
              key={c}
              className="rb-choice"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '15px 8px',
                borderBottom: 'var(--edge)',
                background: i === selected ? 'var(--tint)' : ''
              }}
              aria-pressed={i === selected}
              onClick={() => pick(i === selected ? -1 : i)}
            >
              <span
                style={{ background: channelColor(i), borderRadius: 4, width: 11, height: 11 }}
              />
              <Stack.Item as="span" grow={1} minw={0}>
                {c}
              </Stack.Item>
              <b>{data[i].toLocaleString('en-US')}</b>
              <Text as="span" muted size={13} style={{ textAlign: 'end', width: 54 }}>
                {((data[i] * 100) / sum).toFixed(1)}%
              </Text>
            </Button>
          ))}
        </div>
      </Box>
    </Block>
  );
}
