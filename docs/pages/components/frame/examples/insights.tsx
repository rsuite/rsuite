import React, { useState } from 'react';
import { Container, Sidebar, Content, Button, useMediaQuery } from 'rsuite';
import { LuEye, LuUsers, LuMousePointerClick, LuDownload, LuMountainSnow } from 'react-icons/lu';

// Two consecutive 14-day periods of sample data.
const reports = [
  {
    icon: LuEye,
    label: ['Page views', '浏览量'],
    color: '#518dff',
    data: [
      420, 719, 683, 832, 1194, 927, 1308, 987, 1030, 1249, 1025, 1359, 1423, 1810, 646, 852, 710,
      912, 1230, 1045, 1460, 1291, 1558, 1902, 1635, 2323, 2066, 2458
    ]
  },
  {
    icon: LuUsers,
    label: ['Visitors', '访客数'],
    color: '#19b997',
    data: [
      212, 302, 378, 462, 330, 556, 492, 423, 580, 620, 713, 839, 724, 850, 325, 480, 492, 540, 700,
      627, 556, 483, 680, 755, 832, 950, 864, 1060
    ]
  },
  {
    icon: LuMousePointerClick,
    label: ['Signups', '注册人数'],
    color: '#ad85ff',
    data: [
      22, 36, 40, 28, 53, 63, 44, 81, 68, 96, 77, 85, 122, 148, 32, 44, 28, 57, 58, 93, 105, 79,
      112, 92, 114, 162, 180, 161
    ]
  }
];

const sum = (data: number[]) => data.reduce((a, b) => a + b, 0);
const number = (n: number) => n.toLocaleString('en-US');

// Horizontal tangents keep the curve within the range of the sample values.
function curve(values: number[], max: number) {
  const step = 800 / (values.length - 1);
  const y = (i: number) => 200 - (values[i] / max) * 200;
  return values
    .map((_, i) => {
      const x = i * step;
      return i === 0
        ? 'M0 ' + y(i)
        : `C${x - 0.58 * step} ${y(i - 1)} ${x - 0.42 * step} ${y(i)} ${x} ${y(i)}`;
    })
    .join('');
}

export default function Insights() {
  const [compact, phone] = useMediaQuery(['(max-width: 850px)', '(max-width: 540px)']);
  const [selected, select] = useState(0);
  const [days, setDays] = useState(14);
  const [day, setDay] = useState<number | null>(null);
  const zh = typeof document !== 'undefined' && document.documentElement.lang.startsWith('zh');
  const t = (en: string, cn: string) => (zh ? cn : en);
  const report = reports[selected];
  const label = report.label[zh ? 1 : 0];
  const values = report.data.slice(-days);
  const previous = report.data.slice(-2 * days, -days);
  const change = (sum(values) / sum(previous) - 1) * 100;
  const interval = [400, 200, 40][selected];
  const max = Math.ceil((Math.max(...values, ...previous) * 1.08) / interval) * interval;
  const current = day ?? days - 1;
  const x = (current / (days - 1)) * 100;
  const y = 100 - (values[current] / max) * 100;
  const point =
    t('Day ' + (current + 1), '第 ' + (current + 1) + ' 天') + ' · ' + number(values[current]);
  const csv = [
    'Day,Current,Previous',
    ...values.map((v, i) => [i + 1, v, previous[i]].join(','))
  ].join('\n');
  const metrics = (
    <div className="metrics">
      {reports.map(({ icon: Icon, label, color, data }, i) => {
        const series = data.slice(-days);
        return (
          <button
            type="button"
            key={i}
            style={{ '--accent': color } as React.CSSProperties}
            aria-pressed={i === selected}
            onClick={() => {
              select(i);
              setDay(null);
            }}
          >
            <span>
              <Icon aria-hidden />
              {label[zh ? 1 : 0]}
            </span>
            {!phone && <strong>{number(sum(series))}</strong>}
            {!compact && (
              <svg
                width="64"
                height="28"
                viewBox="0 0 800 200"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d={curve(series, Math.max(...series))}
                  stroke={color}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth="1.7"
                  fill="none"
                />
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
  const logo = (
    <div className="brand">
      <LuMountainSnow size={24} /> Alpine
    </div>
  );

  return (
    <Container className="insights" style={{ '--accent': report.color } as React.CSSProperties}>
      <style>{styles}</style>
      {!compact && (
        <Sidebar width={252}>
          {logo}
          {metrics}
        </Sidebar>
      )}
      <Content>
        <div className="toolbar">
          {compact ? logo : <strong>{t('Audience overview', '受众概览')}</strong>}
          <div className="period">
            {[7, 14].map(n => (
              <Button
                key={n}
                size="sm"
                appearance="subtle"
                aria-pressed={n === days}
                onClick={() => {
                  setDays(n);
                  setDay(null);
                }}
              >
                {n}
                {t('D', '天')}
              </Button>
            ))}
          </div>
          <a
            download={report.label[0] + '.csv'}
            title={t('Download CSV', '下载 CSV')}
            aria-label={t('Download CSV', '下载 CSV')}
            href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}
          >
            <LuDownload />
          </a>
        </div>
        {compact && metrics}
        <div className="legend" aria-live="polite">
          <b>{phone ? number(sum(values)) : label}</b>
          <strong>
            {change > 0 ? '+' : ''}
            {change.toFixed(1)}%
          </strong>
          <span>{t('vs. previous ' + days + ' days', '对比前 ' + days + ' 天')}</span>
        </div>
        <div className="plot" dir="ltr">
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 800 200"
            preserveAspectRatio="none"
            aria-hidden
          >
            <defs>
              <linearGradient id="ink" x2="0" y2="1">
                <stop stopColor={report.color} stopOpacity=".42" />
                <stop offset="1" stopColor={report.color} stopOpacity=".015" />
              </linearGradient>
            </defs>
            {[0, 50, 100, 150, 200].map(row => (
              <path
                key={row}
                d={'M0 ' + row + 'h800'}
                stroke="currentColor"
                strokeDasharray="2 5"
                vectorEffect="non-scaling-stroke"
                opacity=".16"
              />
            ))}
            <path d={curve(values, max) + 'V200H0Z'} fill="url(#ink)" />
            <path
              d={curve(previous, max)}
              stroke="currentColor"
              opacity=".45"
              strokeWidth="1.5"
              strokeDasharray="4 5"
              vectorEffect="non-scaling-stroke"
              fill="none"
            />
            <path
              d={curve(values, max)}
              stroke={report.color}
              strokeWidth="2.6"
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {[0, 1, 2, 3, 4].map(i => (
            <span key={i} className="tick" style={{ bottom: i * 25 + '%' }}>
              {number((max * i) / 4)}
            </span>
          ))}
          <div className="dates">
            {values.map((_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>
          <div className="cursor" style={{ left: x + '%' }}>
            <span style={{ top: y + '%' }} />
          </div>
          <output
            style={{
              left: `clamp(62px, ${x}%, 100% - 62px)`,
              top: y < 20 ? `calc(${y}% + 16px)` : `calc(${y}% - 48px)`
            }}
          >
            {point}
          </output>
          <input
            aria-label={label}
            aria-valuetext={point}
            type="range"
            min={0}
            max={days - 1}
            value={current}
            onChange={e => setDay(Number(e.target.value))}
            onPointerMove={e => {
              if (e.pointerType !== 'mouse') return;
              const { left, width } = e.currentTarget.getBoundingClientRect();
              setDay(
                Math.max(
                  0,
                  Math.min(days - 1, Math.round(((e.clientX - left) / width) * (days - 1)))
                )
              );
            }}
            onPointerLeave={e => {
              if (e.pointerType === 'mouse') setDay(null);
            }}
          />
        </div>
        <div className="key">
          <span>{t('Current', '本期')}</span>
          <span>{t('Previous', '上期')}</span>
          <span>{t('Sample data', '示例数据')}</span>
        </div>
      </Content>
    </Container>
  );
}

const styles = `
.insights {
  --muted: var(--rs-text-secondary);
  --line: color-mix(in srgb,currentColor 12%,transparent);
  --wash: color-mix(in srgb,var(--accent) 11%,transparent);
  color:var(--rs-text-primary);
  background:var(--rs-body);
  font:14px/1.45 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
  font-variant-numeric:tabular-nums;
  min-height:100vh;
  min-width:0;
}
.insights .rs-sidebar {
  padding:24px 18px;
  border-inline-end:1px solid var(--line);
  background:color-mix(in srgb,currentColor 2.2%,transparent);
  display:flex;
  flex-direction:column;
}
.insights .brand, .insights .toolbar, .insights .period, .insights .legend,
.insights .key, .insights .metrics span {display:flex;align-items:center;gap:10px}
.insights .brand {font-size:19px;letter-spacing:-.04em;font-weight:650}
.insights .brand svg {color:var(--accent)}
.insights .rs-sidebar .brand {padding:4px 14px 20px}
.insights .metrics {display:grid;gap:8px;flex:1}
.insights .metrics button {
  position:relative;
  display:flex;
  flex-direction:column;
  align-items:start;
  justify-content:center;
  padding:12px 16px;
  color:inherit;
  --wash: color-mix(in srgb,var(--accent) 11%,transparent);
  background:transparent;
  border:1px solid transparent;
  border-radius:14px;
}
.insights .metrics button:hover {background:var(--wash)}
.insights .metrics button[aria-pressed=true] {
  border-color:color-mix(in srgb,var(--accent) 42%,transparent);
  background:var(--wash);
}
.insights .metrics span {color:var(--muted);font-size:13px;gap:7px}
.insights .metrics span svg {color:var(--accent);font-size:16px}
.insights .metrics strong {font-size:25px;letter-spacing:-.04em;font-weight:570;margin-top:3px}
.insights .metrics button>svg {position:absolute;bottom:22%;inset-inline-end:14px;overflow:visible}
.insights .rs-content {padding:24px 32px;display:flex;flex-direction:column;min-width:0}
.insights .toolbar {font-size:19px;letter-spacing:-.025em}
.insights .toolbar strong {font-weight:550}
.insights .period {gap:2px;margin-inline-start:auto;background:color-mix(in srgb,currentColor 6%,transparent);padding:3px;border-radius:10px}
.insights .period button {border-radius:7px;min-width:46px;height:28px;font-size:13px;color:var(--muted)}
.insights .period button[aria-pressed=true] {background:var(--rs-bg-overlay);box-shadow:0 1px 4px #04040822;color:inherit}
.insights .toolbar a {display:grid;place-items:center;font-size:17px;color:inherit;padding:8px;border:1px solid var(--line);border-radius:9px}
.insights .toolbar a:hover {background:var(--wash)}
.insights .legend {margin:24px 0 26px;font-size:13px;color:var(--muted)}
.insights .legend b {font-size:16px;font-weight:550;color:var(--rs-text-primary)}
.insights .legend strong {font-weight:550;color:var(--rs-state-success)}
.insights .plot {flex:1;position:relative;min-height:148px;margin:0 10px 0 46px}
.insights .plot>svg,.insights .plot input {position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.insights .plot input {opacity:0;cursor:crosshair;margin:0}
.insights .plot:focus-within {outline:2px solid var(--accent);outline-offset:6px}
.insights .tick,.insights .dates,.insights .key {font-size:12px;color:var(--muted)}
.insights .tick {position:absolute;right:calc(100% + 14px);transform:translateY(50%)}
.insights .dates {display:flex;justify-content:space-between;position:absolute;inset:calc(100% + 10px) 0 auto}
.insights .dates span {width:0;display:flex;justify-content:center}
.insights .cursor {position:absolute;inset-block:0;border-left:1px dashed var(--accent)}
.insights .cursor span {position:absolute;left:-1px;transform:translate(-50%,-50%);width:11px;height:11px;background:var(--accent);border-radius:50%;border:2px solid white;box-shadow:0 0 0 6px var(--wash)}
.insights output {position:absolute;transform:translateX(-50%);font-size:12px;white-space:nowrap;padding:6px 11px;background:var(--rs-text-primary);color:var(--rs-body);border-radius:8px;box-shadow:0 4px 16px #0a102124}
.insights .key {gap:18px;margin-top:50px}
.insights .key span:not(:last-child)::before {content:'';display:inline-block;width:16px;vertical-align:middle;margin-inline-end:6px;border-top:2px solid var(--accent)}
.insights .key span:nth-child(2)::before {border-top:2px dashed currentColor}
.insights .key span:last-child {margin-inline-start:auto}
@media(max-width:850px) {
  .insights .rs-content {padding:16px 22px}
  .insights .metrics {flex:none;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:14px}
  .insights .metrics button {padding:8px 14px;border-radius:10px;border-color:var(--line)}
  .insights .metrics strong {font-size:20px}
  .insights .legend {margin:14px 0 18px}
  .insights .key {margin-top:42px}
}
@media(max-width:540px) {
  .insights .rs-content {padding:16px}
  .insights .metrics {gap:4px}
  .insights .metrics button {padding:9px 0;align-items:center}
  .insights .metrics span {font-size:12px;gap:4px}
  .insights .metrics span svg {display:none}
  .insights .legend {font-size:12px;gap:7px}
  .insights .legend b {font-size:25px;font-weight:600;letter-spacing:-.04em}
  .insights .plot {margin-left:37px}
  .insights .tick {right:calc(100% + 7px)}
  .insights .key {gap:10px}
  .insights .key, .insights .tick, .insights .dates {font-size:11px}
}
`;
