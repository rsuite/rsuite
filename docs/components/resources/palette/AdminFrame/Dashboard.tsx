import { useId, useState } from 'react';
import { Button, Slider, Toggle, RadioGroup, Radio } from 'rsuite';
import { LuDownload, LuSlidersHorizontal } from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import styles from './AdminFrame.module.scss';

// The graph, comparison and CSV all come from the same sample data.
const views = [
  308, 340, 324, 452, 513, 456, 481, 606, 578, 462, 488, 560, 521, 598, 767, 832, 702, 641, 686,
  780, 705, 583, 630, 839, 959, 866, 777, 858, 985, 1092
];
const previous = [
  241, 317, 291, 382, 312, 375, 408, 397, 390, 285, 319, 381, 435, 422, 523, 621, 582, 463, 504,
  480, 422, 500, 586, 693, 642, 560, 601, 657, 787, 820
];
const total = (values: number[]) => values.reduce((sum, n) => sum + n, 0);
const width = 640;
const height = 168;
const y = (value: number) => height - (value * height) / 1200;

function line(values: number[], bars = false) {
  const step = width / (bars ? values.length : values.length - 1);
  const start = bars ? step / 2 : 0;
  let path = `M${start} ${y(values[0])}`;
  for (let i = 1; i < values.length; i++) {
    const mid = start + (i - 0.5) * step;
    path += ` C${mid} ${y(values[i - 1])} ${mid} ${y(values[i])} ${start + i * step} ${y(values[i])}`;
  }
  return path;
}

export default function Dashboard() {
  const { language } = useApp();
  const zh = language === 'zh';
  const id = useId();
  const [days, setDays] = useState(30);
  const [bars, setBars] = useState(false);
  const [compare, setCompare] = useState(true);
  const [opacity, setOpacity] = useState(50);
  const [cursor, setCursor] = useState<number>();
  const current = views.slice(-days);
  const past = previous.slice(-days);
  const change = (total(current) / total(past) - 1) * 100;
  const path = line(current);
  const csv = [
    'Day,June' + (compare ? ',May' : ''),
    ...current.map((v, i) => [31 - days + i, v, ...(compare ? [past[i]] : [])].join(','))
  ].join('\n');
  const day = (i: number) => (zh ? `6月${31 - days + i}日` : `Jun ${31 - days + i}`);
  const x = (i: number) => (bars ? (i + 0.5) / days : i / (days - 1)) * 100 + '%';
  const title = zh ? '页面浏览量' : 'Page views';
  const fill = zh ? '填充强度' : 'Fill opacity';

  return (
    <div className={styles.dashboard}>
      <div className={styles.report}>
        <div className={styles.metric}>
          <div>
            <span>{title}</span>
            <div>
              <strong>{total(current).toLocaleString('en-US')}</strong>
              {compare && <bdi dir="ltr">+{change.toFixed(1)}%</bdi>}
            </div>
          </div>
          <div className={styles.range} role="group" aria-label={zh ? '日期范围' : 'Date range'}>
            {[7, 30].map(n => (
              <button type="button" key={n} aria-pressed={days === n} onClick={() => setDays(n)}>
                {zh ? n + ' 天' : n + ' days'}
              </button>
            ))}
          </div>
        </div>
        <div
          className={styles.plot}
          dir="ltr"
          onPointerMove={event => {
            const rect = event.currentTarget.getBoundingClientRect();
            const ratio = (event.clientX - rect.left) / rect.width;
            setCursor(
              Math.min(
                days - 1,
                Math.max(0, bars ? Math.floor(days * ratio) : Math.round((days - 1) * ratio))
              )
            );
          }}
          onPointerLeave={() => setCursor(undefined)}
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={title + ' · ' + day(0) + ' – ' + day(days - 1)}
          >
            <defs>
              <linearGradient id={id} x2="0" y2="1">
                <stop stopColor="var(--rs-primary-500)" stopOpacity={opacity / 100} />
                <stop offset="1" stopColor="var(--rs-primary-500)" stopOpacity={opacity / 800} />
              </linearGradient>
            </defs>
            {[0, 1, 2, 3, 4].map(i => (
              <path
                key={i}
                d={`M0 ${(i * height) / 4}h${width}`}
                stroke="var(--home-line)"
                strokeDasharray="3 4"
              />
            ))}
            {bars ? (
              current.map((value, i) => (
                <rect
                  key={i}
                  x={(i * width) / days + (width / days) * 0.16}
                  y={y(value)}
                  width={(width / days) * 0.68}
                  height={height - y(value)}
                  rx="4"
                  fill="var(--chart-ink)"
                  fillOpacity={opacity / 100}
                />
              ))
            ) : (
              <>
                <path d={path + ` V${height} H0Z`} fill={`url(#${id})`} />
                <path
                  d={path}
                  stroke="var(--chart-ink)"
                  strokeWidth="3"
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                />
              </>
            )}
            {compare && (
              <path
                d={line(past, bars)}
                fill="none"
                stroke="var(--home-muted)"
                strokeWidth="1.5"
                strokeDasharray="5 5"
                opacity=".7"
              />
            )}
          </svg>
          {cursor !== undefined && current[cursor] !== undefined && (
            <div className={styles.cursor} style={{ left: x(cursor) }}>
              <i style={{ top: (y(current[cursor]) / height) * 100 + '%' }} />
              <span data-end={cursor > days / 2}>
                {day(cursor)} · {current[cursor]}
                {compare && (
                  <small>
                    {zh ? '5月' : 'May '}
                    {31 - days + cursor}
                    {zh ? '日' : ''} · {past[cursor]}
                  </small>
                )}
              </span>
            </div>
          )}
        </div>
        <div className={styles.dates} dir="ltr">
          {[0, 1, 2, 3, 4].map(i => (
            <span key={i}>{day(Math.round(((days - 1) * i) / 4))}</span>
          ))}
        </div>
      </div>
      <div className={styles.settings}>
        <h3>
          <LuSlidersHorizontal aria-hidden /> {zh ? '图表设置' : 'Chart settings'}
        </h3>
        <RadioGroup
          inline
          name="chart-type"
          aria-label={zh ? '图表类型' : 'Chart type'}
          value={bars ? 'bars' : 'area'}
          onChange={value => setBars(value === 'bars')}
        >
          <Radio value="area">{zh ? '面积图' : 'Area'}</Radio>
          <Radio value="bars">{zh ? '柱状图' : 'Bars'}</Radio>
        </RadioGroup>
        <Toggle checked={compare} onChange={setCompare} labelPlacement="start">
          {zh ? '对比上月' : 'Compare with May'}
        </Toggle>
        <div>
          <div className={styles.fill}>
            {fill}
            <bdi>{opacity}%</bdi>
          </div>
          <Slider
            min={10}
            max={100}
            value={opacity}
            onChange={setOpacity}
            progress
            aria-label={fill}
            tooltip={false}
          />
        </div>
        <div className={styles.actions}>
          <Button
            onClick={() => {
              setDays(30);
              setBars(false);
              setCompare(true);
              setOpacity(50);
            }}
          >
            {zh ? '重置' : 'Reset'}
          </Button>
          <Button
            as="a"
            appearance="primary"
            download="page-views.csv"
            href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
          >
            <LuDownload aria-hidden /> {zh ? '导出 CSV' : 'Export CSV'}
          </Button>
        </div>
      </div>
    </div>
  );
}
