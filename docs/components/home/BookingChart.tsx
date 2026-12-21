import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis
} from '@rsuite/charts';
import { useApp } from '@/hooks/useApp';
import styles from './ChartsSection.module.scss';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// The series follow the same four sessions as the photography workshop.
const bookings = [
  [32, 41, 38, 57, 63, 48, 55, 71, 58, 64, 77, 85],
  [22, 26, 35, 30, 38, 52, 61, 47, 46, 55, 59, 63],
  [47, 55, 63, 59, 74, 91, 77, 88, 102, 86, 93, 112],
  [14, 19, 15, 22, 32, 27, 31, 44, 30, 33, 46, 51]
];

export default function BookingChart({ type }: { type: 'area' | 'bar' | 'line' | 'pie' }) {
  const {
    language,
    locales: { home }
  } = useApp();
  const series = bookings.map((values, i) => ({
    name: home.sessions[i],
    color: `var(--series-${i})`,
    value: values.reduce((a, b) => a + b, 0)
  }));
  const total = series.reduce((sum, item) => sum + item.value, 0);
  const data = months.map((month, i) => ({
    month: language === 'zh' ? `${i + 1}月` : month,
    ...Object.fromEntries(series.map(({ name }, j) => [name, bookings[j][i]]))
  }));
  const tooltip = (
    <Tooltip
      key="tip"
      isAnimationActive={false}
      cursor={{ fill: 'var(--home-selected)', stroke: 'var(--sub)' }}
      contentStyle={{
        background: 'var(--home-panel)',
        border: '1px solid var(--rule)',
        borderRadius: 10,
        fontSize: 13
      }}
      itemStyle={{ color: 'var(--ink)' }}
    />
  );
  const tick = { fill: 'var(--sub)', fontSize: 12 };
  const axes = [
    <CartesianGrid key="grid" vertical={false} stroke="var(--rule)" strokeDasharray="3 4" />,
    <XAxis
      key="x"
      dataKey="month"
      tick={tick}
      tickLine={false}
      axisLine={false}
      tickMargin={10}
      minTickGap={14}
    />,
    <YAxis key="y" width={44} tickMargin={7} tick={tick} tickLine={false} axisLine={false} />,
    tooltip
  ];
  const props = { data, height: 260, margin: { left: 0, top: 10, right: 14, bottom: 4 } };
  return (
    <>
      <div aria-hidden="true">
        {type === 'area' && (
          <AreaChart {...props}>
            {axes}
            {series.map(({ name, color }) => (
              <Area
                key={name}
                dataKey={name}
                stackId="sessions"
                type="monotone"
                stroke={color}
                fill={color}
                fillOpacity={0.76}
                strokeWidth={2}
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        )}
        {type === 'line' && (
          <LineChart {...props}>
            {axes}
            {series.map(({ name, color }) => (
              <Line
                key={name}
                dataKey={name}
                type="monotone"
                stroke={color}
                strokeWidth={3}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        )}
        {type === 'bar' && (
          <BarChart {...props}>
            {axes}
            {series.map(({ name, color }) => (
              <Bar
                key={name}
                dataKey={name}
                stackId="sessions"
                maxBarSize={32}
                fill={color}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        )}
        {type === 'pie' && (
          <PieChart height={260}>
            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={26}
              fontWeight={600}
              fill="var(--ink)"
            >
              {total.toLocaleString(language === 'zh' ? 'zh-CN' : 'en-US')}
            </text>
            <Pie
              data={series}
              dataKey="value"
              nameKey="name"
              innerRadius="52%"
              outerRadius="94%"
              paddingAngle={2}
              stroke="none"
              isAnimationActive={false}
            >
              {series.map(({ name, color }) => (
                <Cell key={name} fill={color} />
              ))}
            </Pie>
            {tooltip}
          </PieChart>
        )}
      </div>
      <ul className={styles.legend}>
        {series.map(({ name, color, value }) => (
          <li key={name}>
            <i style={{ background: color }} />
            {name}
            <b>{type === 'pie' ? ((value / total) * 100).toFixed(1) + '%' : value}</b>
          </li>
        ))}
      </ul>
      <table className={styles.srOnly}>
        <caption>{home.chartsBookings}</caption>
        <thead>
          <tr>
            <td />
            {series.map(({ name }) => (
              <th key={name}>{name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map(({ month }, i) => (
            <tr key={month}>
              <th>{month}</th>
              {bookings.map((values, j) => (
                <td key={j}>{values[i]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
