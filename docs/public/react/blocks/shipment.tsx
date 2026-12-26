import { useState } from 'react';
import { Box, Button, SelectPicker, Stack, Tag, Text, Timeline } from 'rsuite';
import { LuMapPin } from 'react-icons/lu';
import { type BlockProps, language, tones, BlockHeader, Block } from './kit';

export default function Shipment({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [end, change] = useState(2);
  const [index, focus] = useState(2);
  const stops = [
    t('Collected', '已揽件'),
    t('Sorting hub', '分拣中心'),
    t('Out for delivery', '派送中'),
    t('Delivered', '已送达')
  ];
  const points = [
    [52, 219],
    [129, 120],
    [293, 152],
    [355, 52]
  ];
  const times = ['08:00', '10:12', '13:20', '15:40'];
  return (
    <Block
      css={`
        .rb-route {
          --land: #eff2ec;
          --park: #bfdfbd;
          --river: #baddee;
          --street: white;
          --path: var(--accent-line);
        }
        .rs-theme-dark .rb-route,
        .rs-theme-high-contrast .rb-route {
          --land: #202b3b;
          --park: #24433f;
          --river: #1b4c6a;
          --street: #354358;
        }
        .rb .rb-tracking {
          --rs-timeline-indicator-active-bg: var(--accent-line);
          --rs-time-line-dot-side-length: 12px;
          --rs-time-line-dot-center-gap: 12px;
        }
        .rb-tracking .rs-timeline-item-dot {
          border-radius: 50%;
          box-shadow: 0 0 0 4px var(--paper);
        }
        .rb-tracking .rs-timeline-item-active .rs-timeline-item-dot {
          box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent-line) 18%, var(--paper));
        }
      `}
    >
      <BlockHeader
        title={t('Track shipment', '追踪包裹')}
        sub={t('Northline Logistics', '北线物流')}
      >
        <SelectPicker
          aria-label={t('Parcel', '包裹')}
          searchable={false}
          cleanable={false}
          data={[2, 3].map(value => ({ label: 'NL-4820' + value, value }))}
          value={end}
          onChange={v => {
            change(v ?? 2);
            focus(v ?? 2);
          }}
        />
      </BlockHeader>
      <Box className="rb-split" style={{ alignItems: 'center' }}>
        <div
          className="rb-route"
          style={{
            background: 'var(--land)',
            borderRadius: 15,
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          <svg viewBox="0 0 400 280" width="100%" style={{ display: 'block' }} aria-hidden>
            <path d="M280 0L170 135 214 290" fill="none" stroke="var(--river)" strokeWidth="36" />
            <path fill="var(--park)" d="M0 60L56 0H135L96 93 0 133M302 215L400 175V280H265" />
            {Array.from({ length: 15 }, (_, i) => (
              <path
                key={i}
                d={'M' + (i * 42 - 100) + ' 0l-110 280M0 ' + (i * 36 - 80) + 'l400 124'}
                fill="none"
                stroke="var(--street)"
                strokeWidth={i % 3 === 0 ? 7 : 3}
              />
            ))}
            <polyline
              points={points.join(' ')}
              fill="none"
              stroke="#8397af"
              strokeDasharray="6 5"
              strokeWidth="4"
            />
            <polyline
              points={points.slice(0, end + 1).join(' ')}
              strokeLinejoin="round"
              fill="none"
              stroke="var(--path)"
              strokeWidth="6"
            />
            {points.map(([x, y], i) => (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r={i === index ? 22 : 0}
                  fill="var(--path)"
                  fillOpacity={0.25}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={i === index ? 11 : 7}
                  fill={i <= end ? 'var(--path)' : '#849ab2'}
                  stroke="white"
                  strokeWidth="3"
                />
              </g>
            ))}
          </svg>
          <Stack
            wrap
            spacing={10}
            rounded="lg"
            p={10}
            bd="var(--edge)"
            role="status"
            style={{
              position: 'absolute',
              bottom: 12,
              insetInlineEnd: 12,
              background: 'var(--paper)'
            }}
          >
            <LuMapPin />
            {stops[index]}
          </Stack>
        </div>
        <Stack direction="column" align="stretch" minw={0} spacing={12}>
          <Tag size="sm" rounded="full" {...tones.accent}>
            {stops[end]}
          </Tag>
          <Timeline className="rb-tracking" isItemActive={i => i === end}>
            {stops.map((stop, i) => (
              <Timeline.Item key={stop} aria-current={i === end ? 'step' : undefined}>
                <Button
                  block
                  appearance="subtle"
                  style={
                    index === i
                      ? {
                          background: 'var(--tint)',
                          color: 'var(--accent-ink)'
                        }
                      : undefined
                  }
                  h={36}
                  aria-pressed={index === i}
                  onClick={() => focus(i)}
                  justify="space-between"
                >
                  {i === end ? <strong>{stop}</strong> : stop}
                  <Text
                    as="span"
                    muted={i !== index}
                    style={{ color: i === index ? 'inherit' : undefined }}
                  >
                    {i <= end ? times[i] : '—'}
                  </Text>
                </Button>
              </Timeline.Item>
            ))}
          </Timeline>
        </Stack>
      </Box>
    </Block>
  );
}
