import { useState } from 'react';
import { Button, SelectPicker } from 'rsuite';
import { LuArrowUpRight, LuDownload, LuLayers, LuGlobe, LuStore, LuBox } from 'react-icons/lu';
import s from './Scenes.module.scss';

const periods = [
  {
    total: '$12,480',
    orders: 238,
    change: 8.2,
    trend: [38, 54, 48, 74, 56, 68, 90],
    labels: ['Mon', 'Wed', 'Fri', 'Sun'],
    zh: ['周一', '周三', '周五', '周日']
  },
  {
    total: '$48,650',
    orders: 825,
    change: 12.8,
    trend: [20, 32, 27, 43, 48, 32, 38, 60, 56, 68, 50, 56, 78, 87, 76, 91],
    labels: ['Jun 1', 'Jun 10', 'Jun 20', 'Jun 30'],
    zh: ['6月1日', '6月10日', '6月20日', '6月30日']
  },
  {
    total: '$586,902',
    orders: 9634,
    change: 17.4,
    trend: [24, 42, 27, 52, 56, 47, 61, 58, 77, 68, 94, 89],
    labels: ['Jan', 'Apr', 'Aug', 'Dec'],
    zh: ['1月', '4月', '8月', '12月']
  }
];
const payments = [
  ['AG', 'Alex Garcia', 'Business', '$129.00', 0],
  ['JL', 'Jia Liu', 'Pro', '$49.00', 1],
  ['MK', 'Mia Kim', 'Starter', '$19.00', 0],
  ['OP', 'Owen Patel', 'Pro', '$49.00', 2],
  ['KL', 'Kai Lopez', 'Business', '$129.00', 0]
] as const;

function line(values: number[]) {
  const step = 500 / (values.length - 1);
  return values
    .map((n, i) =>
      i === 0
        ? 'M0 ' + (100 - n)
        : 'C' +
          [
            (i - 0.5) * step,
            100 - values[i - 1],
            (i - 0.5) * step,
            100 - n,
            i * step,
            100 - n
          ].join(' ')
    )
    .join(' ');
}

export default function Dashboard({ zh }: { zh: boolean }) {
  const [period, choose] = useState(1);
  const [all, show] = useState(false);
  const [metric, setMetric] = useState(0);
  const { orders, total, change, trend, labels, zh: dates } = periods[period];
  const values =
    metric === 0 ? trend : trend.map((v, i) => Math.round(v * 0.74 + ((i + period) % 3) * 10));
  const names = zh ? ['营收', '订单'] : ['Revenue', 'Orders'];
  const status = zh ? ['已付款', '处理中', '已退款'] : ['Paid', 'Pending', 'Refunded'];
  const channels = zh ? ['线上商店', '零售门店', '其他'] : ['Online', 'Retail', 'Other'];
  const shares = [
    [54, 28, 18],
    [62, 25, 13],
    [48, 32, 20]
  ][period];
  const csv = [
    'Customer,Plan,Amount,Status',
    ...payments.map(([, name, plan, amount, i]) => [name, plan, amount, status[i]].join(','))
  ].join('\n');
  return (
    <div className={s.dashboard}>
      <div className={s.bar}>
        <div className={s.title}>
          <LuLayers />
          {zh ? '销售概览' : 'Sales overview'}
        </div>
        <SelectPicker
          searchable={false}
          cleanable={false}
          value={period}
          onChange={choose}
          placement="bottomEnd"
          aria-label={zh ? '时间范围' : 'Period'}
          data={(zh
            ? ['过去 7 天', '过去 30 天', '过去一年']
            : ['Last 7 days', 'Last 30 days', 'Last year']
          ).map((label, value) => ({ label, value }))}
        />
      </div>
      <div className={s.charts}>
        <section className={s.panel}>
          <div className={s.bar}>
            <strong>
              {metric ? (zh ? '订单总数' : 'Total orders') : zh ? '总营收' : 'Total revenue'}
            </strong>
            <div className={s.switcher}>
              {names.map((n, i) => (
                <button key={n} aria-pressed={metric === i} onClick={() => setMetric(i)}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className={s.figure}>
            {metric ? orders.toLocaleString('en-US') : total}
            <span>
              <LuArrowUpRight />
              {(change - metric * 2).toFixed(1)}%
            </span>
          </div>
          <div className={s.plot} dir="ltr">
            <svg
              viewBox="0 -4 500 108"
              preserveAspectRatio="none"
              role="img"
              aria-label={names[metric]}
            >
              <defs>
                <linearGradient id="revenue" x2="0" y2="1">
                  <stop stopColor="currentColor" stopOpacity=".38" />
                  <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
                </linearGradient>
              </defs>
              {[1, 33, 66, 99].map(y => (
                <path
                  key={y}
                  d={'M0 ' + y + 'h500'}
                  stroke="var(--rs-border-primary)"
                  strokeDasharray="4 4"
                />
              ))}
              <path d={line(values) + 'L500 100H0Z'} fill="url(#revenue)" />
              <path
                d={line(values)}
                stroke="currentColor"
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeWidth="2.6"
              />
            </svg>
            <div>
              {(zh ? dates : labels).map(t => (
                <small key={t}>{t}</small>
              ))}
            </div>
          </div>
        </section>
        <section className={s.panel + ' ' + s.channels}>
          <strong>{zh ? '销售渠道' : 'Sales channels'}</strong>
          <div className={s.breakdown}>
            <div className={s.donut}>
              <svg viewBox="0 0 110 110" aria-hidden="true">
                {shares.map((v, i) => (
                  <circle
                    key={i}
                    cx="55"
                    cy="55"
                    r="46"
                    fill="none"
                    pathLength="100"
                    strokeWidth="14"
                    strokeDasharray={v - 1 + ' ' + (101 - v)}
                    strokeDashoffset={-shares.slice(0, i).reduce((a, b) => a + b, 0)}
                    transform="rotate(-90 55 55)"
                  />
                ))}
              </svg>
              <div>
                <b>{orders.toLocaleString('en-US')}</b>
                <small>{names[1]}</small>
              </div>
            </div>
            <div className={s.legend}>
              {channels.map((label, i) => (
                <div key={label}>
                  <i />
                  {label}
                  <b>{shares[i]}%</b>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <section className={s.panel}>
        <div className={s.bar}>
          <strong>{zh ? '近期交易' : 'Recent transactions'}</strong>
          <Button
            as="a"
            appearance="primary"
            download="transactions.csv"
            href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}
          >
            <LuDownload />
            {zh ? '下载' : 'Download'}
          </Button>
        </div>
        {payments.slice(0, all ? 5 : 3).map(([abbr, name, plan, amount, i], j) => {
          const Icon = [LuLayers, LuGlobe, LuStore, LuBox, LuGlobe][j];
          return (
            <div className={s.payment} key={name}>
              <span>{abbr}</span>
              <b>{name}</b>
              <small>
                <Icon />
                {plan}
              </small>
              <em data-state={['success', 'warning', 'info'][i]}>{status[i]}</em>
              <b>{amount}</b>
            </div>
          );
        })}
        <button className={s.more} aria-expanded={all} onClick={() => show(!all)}>
          {all ? (zh ? '收起' : 'Show less') : zh ? '查看全部 5 笔交易' : 'View all 5 transactions'}
        </button>
      </section>
    </div>
  );
}
