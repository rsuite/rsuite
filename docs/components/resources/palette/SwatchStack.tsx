import { useId } from 'react';
import type { CSSProperties } from 'react';
import tinycolor from 'tinycolor2';
import type { getPalette } from '@/utils/palette';
import styles from './SwatchStack.module.scss';

type SwatchStackProps = { palette: ReturnType<typeof getPalette> } & (
  | { label: string; onClick: () => void }
  | { label?: never; onClick?: never }
);

// A single rounded tile, projected onto the top and the bevel of each layer.
const face =
  'M-147 -10 L-24 -64 Q0 -74 24 -64 L147 -10 Q170 0 147 10 L24 64 Q0 74 -24 64 L-147 10 Q-170 0 -147 -10Z';
const edge =
  'M-158.5 0 Q-158.5 5 -147 10 L-24 64 Q0 74 24 64 L147 10 Q158.5 5 158.5 0 V10 Q158.5 15 147 20 L24 74 Q0 84 -24 74 L-147 20 Q-158.5 15 -158.5 10Z';

export default function SwatchStack({ palette, label, onClick }: SwatchStackProps) {
  const Wrapper = onClick ? 'button' : 'div';
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  const logo = tinycolor.readability(palette[5].hex, '#fff') < 1.8 ? '#111113' : '#fff';

  return (
    <Wrapper
      className={styles.stack}
      type={onClick ? 'button' : undefined}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <svg viewBox="0 0 460 258" aria-hidden="true">
        <defs>
          <linearGradient id={id + '-shine'} x2="0.8" y2="1">
            <stop stopColor="white" stopOpacity=".52" />
            <stop offset=".46" stopColor="white" stopOpacity=".08" />
            <stop offset="1" stopColor="#04143b" stopOpacity=".13" />
          </linearGradient>
          <linearGradient id={id + '-rim'}>
            <stop stopColor="white" stopOpacity=".9" />
            <stop offset=".06" stopColor="white" stopOpacity=".16" />
            <stop offset=".44" stopColor="black" stopOpacity=".12" />
            <stop offset=".49" stopColor="white" stopOpacity=".48" />
            <stop offset=".52" stopColor="#0a1048" stopOpacity=".18" />
            <stop offset=".94" stopColor="#071036" stopOpacity=".32" />
            <stop offset="1" stopColor="white" stopOpacity=".6" />
          </linearGradient>
          <filter id={id + '-floor'} x="-50%" y="-75%" width="200%" height="250%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id={id + '-lift'} x="-20%" y="-20%" width="140%" height="160%">
            <feDropShadow dx="1" dy="7" stdDeviation="5" floodColor="#031032" floodOpacity=".38" />
          </filter>
        </defs>
        <ellipse
          cx="260"
          cy="185"
          rx="151"
          ry="40"
          fill={palette[5].hex}
          opacity=".29"
          filter={paint('floor')}
        />
        {[9, 8, 7, 6, 5].map(i => (
          <g key={i} transform={`translate(${230 + (i - 7) * 19} ${80 + (i - 5) * 21})`}>
            <g
              className={styles.layer}
              style={{ '--offset': (i - 7) * 7 + 'px', color: palette[i].hex } as CSSProperties}
              filter={paint('lift')}
            >
              <path d={edge} fill="currentColor" stroke="currentColor" />
              <path d={edge} fill={paint('rim')} stroke="#ffffff55" />
              <path d={face} fill="currentColor" />
              <path d={face} fill={paint('shine')} stroke="#ffffffb0" strokeWidth="1.8" />
              <path d={face} transform="scale(.96 .93)" fill="none" stroke="#ffffff40" />
              {i === 5 && (
                <g
                  fill="none"
                  stroke={logo}
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="scale(.85 .49) translate(-57 -63)"
                >
                  <path d="M111 31 57 0 19 22 95 104 57 126 3 95" />
                  <path d="M3 95 41 72 3 31 3 74 M111 31 73 54 111 95 111 52" opacity=".82" />
                </g>
              )}
            </g>
          </g>
        ))}
      </svg>
    </Wrapper>
  );
}
