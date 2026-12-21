import { useId } from 'react';
import { useApp } from '@/hooks/useApp';
import type { Template } from './catalog';
import styles from './TemplateFolder.module.scss';

interface Props {
  items: readonly Template[];
  onPreview: (id: Template['id']) => void;
}

function Sheet({ id }: { id: Template['id'] }) {
  return (
    <svg viewBox="0 0 172 124" aria-hidden>
      <path d="M0 21H172" stroke="#e0e5ef" />
      <circle cx="13" cy="11" r="3" fill="#ff6678" />
      <circle cx="23" cy="11" r="3" fill="#ffbf45" />
      <circle cx="33" cy="11" r="3" fill="#36c694" />
      <path d="M47 11h76" stroke="#e5eaf4" strokeWidth="6" strokeLinecap="round" />
      {id === 'admin' ? (
        <>
          <rect x="10" y="31" width="30" height="84" rx="4" fill="#e2ebff" />
          <path
            d="M18 41h14m-14 11h11m-11 11h14m-14 11h8"
            stroke="#83a8f5"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M53 36h36" stroke="#374569" strokeLinecap="round" strokeWidth="5" />
          <path d="M50 72L69 58 82 63 99 47 119 56 142 32 161 39V90H50Z" fill="#d7e7ff" />
          <path
            d="M50 72L69 58 82 63 99 47 119 56 142 32 161 39"
            fill="none"
            stroke="#337bff"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : id === 'support' ? (
        <>
          <rect x="8" y="30" width="20" height="82" rx="5" fill="#19574b" />
          {[0, 1, 2].map(i => (
            <g key={i} transform={'translate(38 ' + (39 + i * 28) + ')'}>
              <circle r="8" fill={['#45c899', '#ffd292', '#bfb6ef'][i]} />
              <path d="M14 -3h34m-34 7h21" stroke="#9eb5c5" strokeWidth="4" strokeLinecap="round" />
            </g>
          ))}
          <rect x="94" y="32" width="69" height="72" rx="6" fill="#d9f5ec" />
        </>
      ) : id === 'storefront' ? (
        <>
          <rect x="9" y="31" width="68" height="7" rx="3" fill="#3a3833" />
          {[0, 1, 2].map(i => (
            <g key={i} transform={'translate(' + (10 + i * 53) + ' 48)'}>
              <rect width="46" height="55" rx="5" fill="#ede9e1" />
              <circle cx="23" cy="26" r="14" fill={['#e86231', '#608053', '#3958c3'][i]} />
            </g>
          ))}
        </>
      ) : (
        ['#347bff', '#fb6272', '#20b895'].map((color, i) => (
          <g key={color} transform={`translate(${11 + i * 52} 31)`}>
            <rect width="46" height="84" rx="5" fill="#e9eef7" />
            <rect width="46" height="6" rx="3" fill={color} />
            <rect x="4" y="11" width="38" height="22" rx="3" fill="white" />
            <path d="M10 18h24m-24 7h14" stroke="#a7b6d0" strokeWidth="3" strokeLinecap="round" />
            <rect x="4" y="37" width="38" height="27" rx="3" fill={color} fillOpacity=".2" />
          </g>
        ))
      )}
    </svg>
  );
}

export default function TemplateFolder({ items, onPreview }: Props) {
  const zh = useApp().language === 'zh';
  const uid = useId();
  return (
    <div className={styles.folder} dir="ltr">
      <svg className={styles.back} viewBox="0 0 420 260" aria-hidden>
        <path
          d="M81 76Q80 58 97 58H160C179 58 177 75 194 75H324Q341 75 339 93L332 216Q331 232 315 232H105Q89 232 88 216Z"
          fill="#1957d1"
          stroke="#72a4ff"
          strokeWidth="2"
        />
      </svg>
      {items.map(item => {
        const label = zh ? `预览${item.title}` : `Preview ${item.title}`;
        return (
          <button
            key={item.id}
            type="button"
            className={styles[item.id]}
            onClick={() => onPreview(item.id)}
            aria-label={label}
            title={label}
            aria-haspopup="dialog"
          >
            <Sheet id={item.id} />
          </button>
        );
      })}
      <svg className={styles.front} viewBox="0 0 420 260" aria-hidden>
        <defs>
          <linearGradient id={uid + 'face'} x1="0" y1="0" x2=".15" y2="1">
            <stop stopColor="#86baff" />
            <stop offset=".36" stopColor="#4a91ff" />
            <stop offset=".94" stopColor="#2267f7" />
            <stop offset="1" stopColor="#1a58e3" />
          </linearGradient>
          <linearGradient id={uid + 'edge'} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#c4e3ff" />
            <stop offset="1" stopColor="#4888ff" />
          </linearGradient>
          <path
            id={uid + 'flap'}
            d="M66 138 Q63 120 82 120H173C192 120 191 103 209 103H338Q357 103 354 121L339 216Q337 231 321 231H99Q83 231 81 216Z"
          />
        </defs>
        <use href={`#${uid}flap`} y="5" fill="#1043b1" />
        <use
          href={`#${uid}flap`}
          fill={`url(#${uid}face)`}
          stroke={`url(#${uid}edge)`}
          strokeWidth="2"
        />
        <g
          transform="translate(189 147) scale(.37)"
          stroke="white"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <polyline points="111 31 57 0 19 22 95 104 57 126 3 95" />
          <polyline points="3 95 41 72 3 31 3 74" />
          <polyline points="111 31 73 54 111 95 111 52" />
        </g>
      </svg>
    </div>
  );
}
