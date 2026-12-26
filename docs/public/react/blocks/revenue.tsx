import { useId, useState } from 'react';
import { Box, SelectPicker, Stack, Stat, Tag, Text } from 'rsuite';
import { type BlockProps, language, tones, BlockHeader, Block } from './kit';

export default function Revenue({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [days, setDays] = useState(30);
  const [active, setActive] = useState(0);
  const uid = useId();
  const metrics = [t('Net revenue', '净收入'), t('Orders', '订单数'), t('New customers', '新客户')];
  const values = [
    [12840, 312, 96],
    [48620, 1324, 374],
    [146970, 3980, 1240]
  ][[7, 30, 90].indexOf(days)];
  const changes = [12.8, 8.4, 16.7];
  const n = days;
  const [point, inspect] = useState<number | null>(null);
  function line(last: boolean) {
    const data = Array.from(
      { length: n },
      (_, i) =>
        1.2 +
        i / n +
        Math.sin(i * 1.55 + active + days + (last ? 4 : 0)) * 0.14 +
        Math.cos(i * 0.63) * 0.18 +
        Math.sin(i * 8) * 0.13
    );
    const total = values[active] / (last ? 1 + changes[active] / 100 : 1);
    const sum = data.reduce((a, b) => a + b, 0);
    return data.map((d, i) => [
      (i * 720) / (n - 1),
      210 - ((((d * total) / sum) * n) / values[active]) * 130,
      (d * total) / sum
    ]);
  }
  const series = line(false);
  const previous = line(true);
  const path = (points: number[][]) =>
    points.map(([x, y], i) => (i ? 'L' : 'M') + x + ',' + y).join(' ');
  const current = path(series);
  const index = Math.min(n - 1, point ?? n - 1);
  const format = (v: number) => (active === 0 ? '$' : '') + Math.round(v).toLocaleString('en-US');
  const reading =
    t('Day ', '第 ') +
    (index + 1) +
    (zh ? ' 天' : '') +
    ' · ' +
    format(series[index][2]) +
    ' / ' +
    format(previous[index][2]);
  return (
    <Block
      css={`
        .rb-kpi[aria-pressed='true'] {
          background: var(--tint);
          border-color: var(--accent-line);
        }
        .rb-kpi .rs-stat-trend {
          background: color-mix(in srgb, var(--rs-state-success) 12%, var(--paper));
          color: var(--success-ink);
        }
        .rb-kpi .rs-stat-value {
          font-size: clamp(19px, 3.4cqi, 34px);
          letter-spacing: -0.04em;
        }
        @container (max-width:610px) {
          .rb-kpi .rs-stat-body {
            display: grid;
            grid-template-columns: 1fr auto;
            align-items: center;
          }
          .rb-kpi .rs-stat-value {
            grid-column: 2;
            grid-row: 1 / 3;
          }
          .rb-kpi .rs-stat-trend {
            grid-column: 1;
          }
          .rb .rb-days {
            font-size: 12px;
            gap: 2px;
          }
        }
      `}
    >
      <BlockHeader title={t('Sales overview', '销售概览')}>
        <SelectPicker
          aria-label={t('Period', '周期')}
          searchable={false}
          cleanable={false}
          value={days}
          onChange={v => setDays(v ?? 30)}
          data={[7, 30, 90].map(value => ({
            label: t('Last ' + value + ' days', '过去 ' + value + ' 天'),
            value
          }))}
        />
      </BlockHeader>
      <Box className="rb-three">
        {metrics.map((m, i) => (
          <Stat
            key={m}
            as="button"
            type="button"
            bordered
            className="rb-kpi"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            style={{ cursor: 'pointer', textAlign: 'start' }}
          >
            <Stat.Label>{m}</Stat.Label>
            <Stat.Value>
              {i === 0 ? '$' : ''}
              {values[i].toLocaleString('en-US')}
            </Stat.Value>
            <Stat.Trend indicator="up" self="flex-start" appearance="subtle">
              {changes[i]}% {t('vs prior', '较上期')}
            </Stat.Trend>
          </Stat>
        ))}
      </Box>
      <div dir="ltr" style={{ position: 'relative' }}>
        <svg
          role="img"
          aria-label={metrics[active] + ' +' + changes[active] + '%'}
          viewBox="0 0 720 220"
          width="100%"
          style={{ display: 'block', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id={uid} x2="0" y2="1">
              <stop stopColor="var(--accent-line)" stopOpacity=".35" />
              <stop offset="1" stopColor="var(--accent-line)" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {[16, 64, 112, 160, 208].map(y => (
            <path
              key={y}
              d={'M0 ' + y + 'H720'}
              stroke="var(--rs-border-primary)"
              strokeDasharray="4 4"
            />
          ))}
          <path d={current + ' L720 210H0Z'} fill={'url(#' + uid + ')'} />
          <path
            d={path(previous)}
            stroke="color-mix(in srgb, var(--muted) 65%, var(--paper))"
            strokeWidth="2"
            strokeDasharray="6 4"
            fill="none"
          />
          <path
            d={current}
            fill="none"
            stroke="var(--accent-line)"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {point !== null && (
            <path
              d={'M' + series[index][0] + ' 0v210'}
              stroke="var(--muted)"
              strokeDasharray="3 3"
            />
          )}
          <circle
            cx={series[index][0]}
            cy={series[index][1]}
            r={6}
            fill="var(--accent-line)"
            stroke="var(--paper)"
            strokeWidth="2"
          />
        </svg>
        <input
          aria-label={t('Inspect chart by day', '按日查看数据')}
          aria-valuetext={reading}
          type="range"
          min={0}
          max={n - 1}
          value={index}
          onChange={e => inspect(Number(e.target.value))}
          onPointerMove={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            inspect(Math.max(0, Math.round(((e.clientX - rect.left) / rect.width) * (n - 1))));
          }}
          onPointerLeave={() => inspect(null)}
          onFocus={() => inspect(index)}
          onBlur={() => inspect(null)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '88%',
            opacity: 0,
            cursor: 'crosshair'
          }}
        />
        {point !== null && (
          <strong
            style={{
              position: 'absolute',
              insetBlockStart: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'var(--paper)',
              padding: '4px 9px',
              border: 'var(--edge)',
              borderRadius: 6,
              pointerEvents: 'none',
              whiteSpace: 'nowrap'
            }}
          >
            {reading}
          </strong>
        )}
        <Stack className="rb-days" align="center" justify="space-between" c="var(--muted)">
          {[0, 1, 2, 3, 4].map(i => (
            <span key={i}>
              {t('Day ', '第 ')}
              {1 + Math.round((i * (days - 1)) / 4)}
              {zh ? ' 天' : ''}
            </span>
          ))}
        </Stack>
      </div>
      <Stack wrap align="center" spacing={10} style={{ justifyContent: 'center' }}>
        <Tag size="sm" rounded="full" {...tones.accent}>
          {t('This period', '本期')}
        </Tag>
        <Text as="span" muted size={13}>
          ┄ {t('Previous period', '上期')}
        </Text>
      </Stack>
    </Block>
  );
}
