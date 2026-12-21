import { useId } from 'react';
import type { ComponentType } from 'react';
import {
  LuCheck,
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuCode2,
  LuMousePointer2,
  LuSettings,
  LuUsers
} from 'react-icons/lu';
import type { PackageName } from './catalog';
import styles from './Preview.module.scss';

interface Props {
  zh: boolean;
}

function Charts({ zh }: Props) {
  const id = useId();
  const line =
    'M26 130C47 132 52 105 73 105S97 119 117 105S140 59 166 71S191 108 214 88S240 39 259 55S280 71 295 54';
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#3984ff" stopOpacity=".38" />
          <stop offset="1" stopColor="#3984ff" stopOpacity=".02" />
        </linearGradient>
      </defs>
      {[35, 70, 105, 140].map(y => (
        <path key={y} d={`M26 ${y}H295`} stroke="var(--rule)" strokeDasharray="3 3" />
      ))}
      <path d={line + 'V140H26Z'} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M166 71V140" stroke="var(--accent)" strokeDasharray="3 3" opacity=".65" />
      <circle cx="166" cy="71" r="10" fill="var(--accent)" opacity=".13" />
      <circle cx="166" cy="71" r="5" fill="var(--accent)" stroke="var(--paper)" strokeWidth="2" />
      <path
        d="M144 23h44q6 0 6 6v13q0 6-6 6h-17l-5 5-5-5h-17q-6 0-6-6V29q0-6 6-6"
        fill="var(--ink)"
      />
      <text x="166" y="39" textAnchor="middle" fill="var(--paper)">
        2,480
      </text>
      {(zh
        ? ['一月', '二月', '三月', '四月', '五月', '六月']
        : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
      ).map((label, i) => (
        <text key={label} x={31 + 52 * i} y="159" className={styles.fine} textAnchor="middle">
          {label}
        </text>
      ))}
    </>
  );
}

function Calendar({ zh }: Props) {
  return (
    <>
      <rect x="60" y="14" width="200" height="152" rx="12" className={styles.paper} />
      <text x="77" y="35" fontWeight="600" fontSize="12">
        {zh ? '2026 年 6 月' : 'June 2026'}
      </text>
      <LuChevronLeft x="210" y="24" size={14} />
      <LuChevronRight x="231" y="24" size={14} />
      <path d="M60 45H260" stroke="var(--rule)" />
      {Array.from(zh ? '一二三四五六日' : 'MTWTFSS', (day, i) => (
        <text key={i} x={82 + 26 * i} y="60" textAnchor="middle" className={styles.fine}>
          {day}
        </text>
      ))}
      {Array.from({ length: 30 }, (_, i) => {
        const selected = [3, 9, 17, 26].includes(i + 1);
        return (
          <g key={i} transform={`translate(${82 + (i % 7) * 26} ${74 + Math.floor(i / 7) * 19.5})`}>
            {selected && <rect x="-10" y="-9" width="20" height="18" rx="5" fill="var(--accent)" />}
            <text
              y="3.5"
              fontSize="10.5"
              textAnchor="middle"
              fill={selected ? 'var(--paper)' : 'var(--ink)'}
            >
              {i + 1}
            </text>
          </g>
        );
      })}
    </>
  );
}

function Navigation({ zh }: Props) {
  return (
    <>
      <rect x="24" y="31" width="272" height="42" rx="10" className={styles.paper} />
      <text x="47" y="56">
        {zh ? '概览' : 'Overview'}
      </text>
      <text x="128" y="56">
        {zh ? '项目' : 'Projects'}
      </text>
      <rect x="203" y="38" width="85" height="28" rx="6" fill="var(--soft)" />
      <text x="218" y="56" fill="var(--accent)">
        {zh ? '更多' : 'More'}
      </text>
      <LuChevronDown x="263" y="45" size={14} color="var(--accent)" />
      <rect x="157" y="78" width="131" height="71" rx="9" className={styles.paper} />
      <rect x="162" y="83" width="121" height="29" rx="6" fill="var(--soft)" />
      <LuUsers x="173" y="90" size={14} color="var(--accent)" />
      <text x="195" y="101" fill="var(--accent)">
        {zh ? '成员' : 'Members'}
      </text>
      <LuSettings x="173" y="120" size={14} />
      <text x="195" y="131">
        {zh ? '设置' : 'Settings'}
      </text>
      <LuMousePointer2
        x="248"
        y="95"
        size={25}
        color="var(--paper)"
        fill="var(--ink)"
        strokeWidth={1.3}
      />
    </>
  );
}

function Fields({ zh, validation = false }: Props & { validation?: boolean }) {
  return (
    <>
      <rect x="48" y="21" width="224" height="138" rx="11" className={styles.paper} />
      <text x="66" y="44">
        {validation ? (zh ? '姓名' : 'Name') : zh ? '邮箱' : 'Email'}
      </text>
      <rect x="66" y="51" width="188" height="28" rx="5" stroke="var(--rule)" fill="none" />
      <text x="76" y="69" fill="var(--muted)">
        {validation ? 'Alex Chen' : 'alex@example.com'}
      </text>
      <text x="66" y="98">
        {validation ? (zh ? '邮箱' : 'Email') : zh ? '角色' : 'Role'}
      </text>
      <rect
        x="66"
        y="105"
        width="188"
        height="28"
        rx="5"
        stroke={validation ? 'var(--error)' : 'var(--accent)'}
        fill="none"
      />
      {validation ? (
        <>
          <circle cx="239" cy="65" r="7" fill="var(--green)" />
          <LuCheck x="234" y="60" color="var(--paper)" size={10} strokeWidth={3} />
          <text x="76" y="123">
            alex@
          </text>
          <text x="66" y="148" fill="var(--error)" fontSize="10">
            {zh ? '请输入有效的邮箱地址' : 'Enter a valid email address'}
          </text>
        </>
      ) : (
        <>
          <text x="76" y="123">
            {zh ? '编辑者' : 'Editor'}
          </text>
          <LuChevronDown x="232" y="112" size={14} />
          <g transform="translate(247 17) rotate(9)">
            <rect width="43" height="43" rx="11" fill="#7757e7" />
            <LuCode2 x="8" y="8" size={27} color="#fff" />
          </g>
        </>
      )}
    </>
  );
}

function SchemaForm(props: Props) {
  return <Fields {...props} />;
}
function Formik(props: Props) {
  return <Fields {...props} validation />;
}

function Frame() {
  return (
    <>
      <rect x="37" y="21" width="246" height="138" rx="12" className={styles.paper} />
      <path d="M49 21h46v138H49q-12 0-12-12V33q0-12 12-12Z" fill="#233452" />
      <rect x="49" y="34" width="12" height="12" rx="4" fill="#78afff" />
      <rect x="65" y="38" width="16" height="4" rx="2" fill="#fff" />
      <rect x="44" y="56" width="44" height="16" rx="4" fill="#397df5" />
      {[62, 84, 104, 124].map(y => (
        <rect
          key={y}
          x="51"
          y={y}
          width="30"
          height="4"
          rx="2"
          fill="#fff"
          opacity={y === 62 ? 1 : 0.42}
        />
      ))}
      <path d="M95 49H283" stroke="var(--rule)" />
      <path d="M111 36h35" stroke="var(--skeleton)" strokeLinecap="round" strokeWidth="5" />
      <circle cx="264" cy="35" r="7" fill="#ff998f" />
      {[110, 165, 220].map((x, i) => (
        <g key={x}>
          <rect
            x={x}
            y="62"
            width="47"
            height="25"
            rx="4"
            fill={['#317bfc', '#7c64ee', '#19b398'][i]}
            opacity=".18"
          />
          <rect
            x={x + 7}
            y="69"
            width="11"
            height="11"
            rx="3"
            fill={['#317bfc', '#7c64ee', '#19b398'][i]}
          />
        </g>
      ))}
      {[16, 24, 17, 30, 39, 24, 32, 42, 27, 36].map((h, i) => (
        <rect
          key={i}
          x={111 + i * 16}
          y={143 - h}
          width="11"
          height={h}
          rx="2"
          fill="var(--accent)"
          opacity={0.48 + i * 0.05}
        />
      ))}
    </>
  );
}

function ColorPicker() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id + '-purple'}>
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#6500ff" />
        </linearGradient>
        <linearGradient id={id + '-black'} x2="0" y2="1">
          <stop stopColor="#000" stopOpacity="0" />
          <stop offset="1" />
        </linearGradient>
        <linearGradient id={id + '-rainbow'}>
          {['#fa3350', '#feeb32', '#0de094', '#0ab7ff', '#3931ef', '#e224fa', '#fa3350'].map(
            (color, i) => (
              <stop key={i} offset={i / 6} stopColor={color} />
            )
          )}
        </linearGradient>
      </defs>
      <rect x="59" y="17" width="202" height="146" rx="12" className={styles.paper} />
      <rect x="71" y="29" width="178" height="79" rx="5" fill={`url(#${id}-purple)`} />
      <rect x="71" y="29" width="178" height="79" rx="5" fill={`url(#${id}-black)`} />
      <circle cx="207" cy="41" r="6" fill="none" stroke="#fff" strokeWidth="2" />
      <rect x="71" y="117" width="178" height="7" rx="3.5" fill={`url(#${id}-rainbow)`} />
      <circle cx="197" cy="120.5" r="5.5" fill="#6500ff" stroke="#fff" strokeWidth="2" />
      <rect x="71" y="134" width="17" height="17" rx="5" fill="#7335DB" />
      <text x="96" y="147" fontFamily="var(--font-family-mono)">
        #7335DB
      </text>
      <text x="246" y="147" textAnchor="end" className={styles.fine}>
        HEX
      </text>
    </>
  );
}

function DocumentNav({ zh }: Props) {
  return (
    <>
      <rect x="27" y="23" width="266" height="134" rx="10" className={styles.paper} />
      <g strokeLinecap="round">
        <path d="M47 45h68" stroke="var(--ink)" strokeWidth="6" />
        <path
          d="M47 62h100m-100 10h83m-83 10h93M47 122h99m-99 10h67"
          stroke="var(--skeleton)"
          strokeWidth="4"
        />
        <path d="M47 105h47" stroke="var(--accent)" strokeWidth="6" />
      </g>
      <text x="182" y="49" fontWeight="600">
        {zh ? '本页目录' : 'On this page'}
      </text>
      <path d="M182 61V134" stroke="var(--rule)" />
      <path d="M182 86v24" stroke="var(--accent)" strokeWidth="2" />
      {(zh ? ['简介', '用法', '示例'] : ['Introduction', 'Usage', 'Examples']).map((label, i) => (
        <text key={label} x="193" y={77 + i * 24} fill={i === 1 ? 'var(--accent)' : 'var(--muted)'}>
          {label}
        </text>
      ))}
    </>
  );
}

function TimeZones({ zh }: Props) {
  const cities = zh ? ['纽约', '伦敦', '东京'] : ['New York', 'London', 'Tokyo'];
  return (
    <>
      <rect x="44" y="25" width="232" height="130" rx="12" className={styles.paper} />
      <rect x="51" y="72" width="218" height="36" rx="6" fill="var(--soft)" />
      {cities.map((city, i) => (
        <g
          key={city}
          transform={`translate(72 ${51 + i * 39})`}
          fill={i === 1 ? 'var(--accent)' : 'var(--ink)'}
        >
          <circle
            r="11"
            fill="var(--paper)"
            stroke={i === 1 ? 'var(--accent)' : 'var(--skeleton)'}
            strokeWidth="1.6"
          />
          <path d="M0 -8V0" stroke="var(--muted)" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M0 0v-6"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${[240, 30, 300][i]})`}
          />
          <text x="25" y="4">
            {city}
          </text>
          <text x="183" y="4" textAnchor="end" fontFamily="var(--font-family-mono)">
            {['08:00', '13:00', '22:00'][i]}
          </text>
        </g>
      ))}
    </>
  );
}

const previews: Record<PackageName, ComponentType<Props>> = {
  '@rsuite/charts': Charts,
  '@rsuite/multi-date-picker': Calendar,
  '@rsuite/responsive-nav': Navigation,
  '@rsuite/schema-form': SchemaForm,
  '@rsuite/react-frame': Frame,
  'rsuite-color-picker': ColorPicker,
  '@rsuite/document-nav': DocumentNav,
  '@rsuite/timezone-picker': TimeZones,
  '@rsuite/formik': Formik
};

export default function Preview({ name, zh }: Props & { name: PackageName }) {
  const Drawing = previews[name];
  return (
    <div className={styles.stage} aria-hidden="true" dir="ltr">
      <svg viewBox="0 0 320 180">
        <Drawing zh={zh} />
      </svg>
    </div>
  );
}
