import { useId } from 'react';

// The four tiles share a perspective and a common light source.
export default function BlocksArt() {
  const id = useId();
  const tiles = [
    { x: 0, y: 0, lift: 0, colors: ['#fff', '#d6e5ff', '#84a4e8', '#3d64b6'] },
    { x: 124, y: 0, lift: 15, colors: ['#699aff', '#155bf0', '#3569e0', '#032d9f'] },
    { x: 0, y: 86, lift: 0, colors: ['#638fff', '#155bf0', '#4278ed', '#1133a6'] },
    { x: 124, y: 86, lift: 0, colors: ['#fff', '#dfebff', '#90b6ff', '#3659a0'] }
  ];
  const paint = (key: string) => 'url(#' + id + key + ')';
  return (
    <svg viewBox="0 0 370 244" aria-hidden>
      <defs>
        <filter id={id + 'blur'} x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        {tiles.map(({ colors }, i) => (
          <g key={i}>
            <linearGradient id={id + 'top' + i} x2=".4" y2="1">
              <stop stopColor={colors[0]} />
              <stop offset="1" stopColor={colors[1]} />
            </linearGradient>
            <linearGradient id={id + 'side' + i}>
              <stop stopColor={colors[3]} />
              <stop offset=".45" stopColor={colors[2]} />
              <stop offset=".52" stopColor={colors[3]} />
              <stop offset="1" stopColor={colors[2]} />
            </linearGradient>
          </g>
        ))}
      </defs>
      {tiles.map(({ x, y, lift }, i) => (
        <g key={i} transform={'translate(0 ' + -lift + ')'}>
          <g transform={'matrix(.94 -.37 .71 .55 17 117) translate(' + x + ' ' + y + ')'}>
            <rect
              width="110"
              height="74"
              x="-9"
              y="28"
              rx="14"
              fill="#0c257b"
              opacity=".38"
              filter={paint('blur')}
            />
            {Array.from({ length: 14 }, (_, k) => (
              <rect
                key={k}
                x={-0.905 * (14 - k)}
                y={1.205 * (14 - k)}
                width="110"
                height="74"
                rx="13"
                fill={paint('side' + i)}
              />
            ))}
            <rect
              width="110"
              height="74"
              rx="13"
              fill={paint('top' + i)}
              stroke="white"
              strokeOpacity=".74"
              strokeWidth="1.5"
            />
            {i === 0 && (
              <g>
                <path
                  d="M15 52L37 30 56 42 90 15"
                  stroke="#3475ff"
                  strokeWidth="6"
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <circle cx="90" cy="15" r="8" fill="#ff617b" stroke="white" strokeWidth="3" />
              </g>
            )}
            {i === 1 && (
              <g>
                <rect x="21" y="18" width="68" height="38" rx="19" fill="#0b3fb9" />
                <circle cx="69" cy="38" r="15" fill="#99baff" />
                <circle cx="71" cy="34" r="15" fill="white" />
              </g>
            )}
            {i === 2 && (
              <g fill="#fff">
                <circle cx="30" cy="37" r="14" />
                <rect x="52" y="26" width="38" height="8" rx="4" />
                <rect x="52" y="43" width="26" height="6" rx="3" opacity=".6" />
              </g>
            )}
            {i === 3 && (
              <g>
                {[20, 39, 30, 48].map((h, j) => (
                  <rect
                    key={j}
                    x={19 + 20 * j}
                    width="13"
                    y={60 - h}
                    height={h}
                    rx="4"
                    fill={['#82aaff', '#387cff', '#1756dc', '#ff5a70'][j]}
                  />
                ))}
              </g>
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}
