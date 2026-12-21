import { useId } from 'react';
import styles from './DesignArt.module.scss';

export default function DesignArt() {
  const id = useId();
  const fill = (name: string) => `url(#${id}${name})`;
  return (
    <svg viewBox="0 0 420 260" aria-hidden className={styles.art}>
      <defs>
        <linearGradient id={id + 'edge'}>
          <stop stopColor="#2a6bf0" />
          <stop offset=".32" stopColor="#0742b8" />
          <stop offset=".38" stopColor="#367ef9" />
          <stop offset="1" stopColor="#1555d9" />
        </linearGradient>
        <linearGradient id={id + 'paper'} x2=".4" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#e5eeff" />
        </linearGradient>
        <linearGradient id={id + 'blue'} x2=".15" y2="1">
          <stop stopColor="#7bb4ff" />
          <stop offset="1" stopColor="#1a63ff" />
        </linearGradient>
        <linearGradient id={id + 'rim'}>
          <stop stopColor="#e5eeff" />
          <stop offset=".33" stopColor="#a7bbdd" />
          <stop offset=".39" stopColor="#ecf4ff" />
          <stop offset="1" stopColor="#abc3e8" />
        </linearGradient>
        <linearGradient id={id + 'red'} x2=".6" y2="1">
          <stop stopColor="#ff9a9a" />
          <stop offset="1" stopColor="#fb3c60" />
        </linearGradient>
        <pattern id={id + 'grid'} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#b6c9e8" strokeWidth="1.25" />
        </pattern>
        <rect
          id={id + 'sheet'}
          width="240"
          height="180"
          rx="19"
          transform="matrix(.89 -.34 .68 .48 42 110)"
        />
        <path id={id + 'pointer'} d="M231 100L310 134L275 143L259 177Z" strokeLinejoin="round" />
      </defs>
      <use
        href={`#${id}sheet`}
        y="51"
        fill="#0a1c3e"
        opacity=".35"
        style={{ filter: 'blur(10px)' }}
      />
      <use href={`#${id}sheet`} y="40" fill={fill('edge')} />
      <use href={`#${id}sheet`} y="29" fill={fill('blue')} stroke="#87baff" />
      <use
        href={`#${id}sheet`}
        y="22"
        fill="#051f63"
        opacity=".42"
        style={{ filter: 'blur(7px)' }}
      />
      <g className={styles.paper}>
        <use href={`#${id}sheet`} y="7" fill={fill('rim')} />
        <use href={`#${id}sheet`} fill={fill('paper')} stroke="#bdcfed" />
        <g transform="matrix(.89 -.34 .68 .48 42 110)">
          <rect
            width="240"
            height="180"
            rx="19"
            fill={fill('grid')}
            stroke="white"
            strokeWidth="2"
          />
          <path
            d="M21 115 C52 -8 92 21 120 90 S190 192 219 65"
            fill="none"
            stroke="#256df8"
            strokeWidth="6"
          />
          <path d="M92 21L148 159" stroke="#287bff" strokeWidth="2" />
          {[
            [92, 21],
            [148, 159]
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="6.5" fill="#287bff" stroke="#fff" strokeWidth="2" />
          ))}
          {[
            [21, 115],
            [120, 90],
            [219, 65]
          ].map(([x, y]) => (
            <rect
              key={x}
              x={x - 7}
              y={y - 7}
              width="14"
              height="14"
              fill="white"
              stroke="#256df8"
              strokeWidth="3"
            />
          ))}
        </g>
      </g>
      <g className={styles.pointer} strokeLinejoin="round">
        <use
          href={`#${id}pointer`}
          y="16"
          stroke="#153058"
          strokeWidth="10"
          fill="#153058"
          opacity=".4"
          style={{ filter: 'blur(5px)' }}
        />
        <use href={`#${id}pointer`} y="5" stroke="#b02a45" strokeWidth="9" fill="#bd2b4c" />
        <use href={`#${id}pointer`} stroke="#fff" strokeWidth="13" fill="#fff" />
        <use href={`#${id}pointer`} fill={fill('red')} stroke="#fa506b" strokeWidth="3" />
      </g>
    </svg>
  );
}
