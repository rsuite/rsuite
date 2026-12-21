import { useId } from 'react';
import styles from './CodeWindow.module.scss';

export default function CodeWindow() {
  const id = useId();
  const fill = (name: string) => `url(#${id}${name})`;
  return (
    <svg className={styles.art} viewBox="0 0 420 264" aria-hidden>
      <defs>
        <linearGradient id={id + 'blue'} x2="0.85" y2="1">
          <stop stopColor="#85caff" />
          <stop offset=".46" stopColor="#357dff" />
          <stop offset="1" stopColor="#004cd7" />
        </linearGradient>
        <linearGradient id={id + 'editor'} x2=".85" y2="1">
          <stop stopColor="#35476c" />
          <stop offset=".6" stopColor="#17243e" />
          <stop offset="1" stopColor="#0b132a" />
        </linearGradient>
        <linearGradient id={id + 'play'} x2=".36" y2="1">
          <stop stopColor="#ffaba0" />
          <stop offset=".55" stopColor="#ff5967" />
          <stop offset="1" stopColor="#ed254a" />
        </linearGradient>
        <filter id={id + 'shadow'} x="-50%" y="-70%" width="200%" height="250%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <g transform="translate(73 68) skewY(-11)">
        <rect
          x="1"
          y="23"
          width="256"
          height="167"
          rx="20"
          fill="#052685"
          opacity=".25"
          filter={fill('shadow')}
        />
        <rect x="-18" y="-8" width="256" height="168" rx="19" fill="#105beb" />
        <rect
          x="-22"
          y="-12"
          width="256"
          height="168"
          rx="19"
          fill={fill('blue')}
          stroke="#89baff"
        />
        <g className={styles.window}>
          <rect x="5" y="7" width="258" height="172" rx="18" fill="#163c93" />
          <rect
            width="258"
            height="172"
            rx="18"
            fill={fill('editor')}
            stroke="#82b1ff"
            strokeWidth="2"
          />
          <path d="M1 32H257 M46 32V171" stroke="#a1beff" opacity=".22" />
          <circle cx="20" cy="16" r="4" fill="#ff6b78" />
          <circle cx="34" cy="16" r="4" fill="#ffce67" />
          <circle cx="48" cy="16" r="4" fill="#55dfba" />
          <g fill="none" strokeWidth="5.5" strokeLinecap="round">
            <path
              d="M20 53h8m-8 15h8m-8 15h8m-8 15h8m-8 15h8m-8 15h8m-8 15h8"
              stroke="#8296bb"
              opacity=".55"
            />
            <path d="M65 53h32m-32 30h28m-13 45h12" stroke="#ff8194" />
            <path d="M108 53h36m-64 45h26m11 0h44m-96 45h18" stroke="#80b3ff" />
            <path d="M155 53h45m-76 60h51" stroke="#63dfc5" />
            <path d="M105 83h54m-62 30h16" stroke="#ffcc78" />
            <path d="M171 83h14m-81 45h27" stroke="#c9daff" />
          </g>
        </g>
      </g>
      <g transform="translate(265 136) rotate(10 46 46)">
        <g className={styles.play}>
          <rect
            x="1"
            y="13"
            width="90"
            height="90"
            rx="26"
            fill="#031242"
            opacity=".35"
            filter={fill('shadow')}
          />
          <rect x="1" y="6" width="90" height="90" rx="25" fill="#af163b" />
          <rect
            width="90"
            height="90"
            rx="25"
            fill={fill('play')}
            stroke="#ffb3b0"
            strokeWidth="2"
          />
          <path d="M35 27Q35 21 41 25L67 41Q73 45 67 49L41 65Q35 69 35 63Z" fill="white" />
        </g>
      </g>
    </svg>
  );
}
