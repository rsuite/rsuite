import React from 'react';

const finishes = {
  blue: ['#659eff', '#2161f3', '#2459ce', '#123799'],
  coral: ['#ff9294', '#ff5666', '#ef475b', '#b32049'],
  white: ['#fff', '#e4edff', '#ccdcff', '#89a7ea']
};

function Block({
  x,
  y,
  color,
  children
}: {
  x: number;
  y: number;
  color: keyof typeof finishes;
  children: React.ReactNode;
}) {
  const id = React.useId();
  const [light, dark, left, right] = finishes[color];

  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={id} x2="1" y2="1">
          <stop stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={id + '-side'}>
          <stop stopColor={left} />
          <stop offset=".45" stopColor={left} />
          <stop offset=".55" stopColor={right} />
          <stop offset="1" stopColor={left} />
        </linearGradient>
      </defs>
      <path d="M-80 0v18q0 5 8 9l56 29q16 8 32 0l56-29q8-4 8-9V0Z" fill={`url(#${id}-side)`} />
      <g transform="matrix(.87 .45 -.87 .45 0 -45)">
        <rect
          width="100"
          height="100"
          rx="14"
          fill={`url(#${id})`}
          stroke="#fff"
          strokeOpacity=".52"
          strokeWidth="2"
        />
        {children}
      </g>
    </g>
  );
}

export default function ComponentBlocks() {
  return (
    <svg viewBox="0 0 420 208" fill="none">
      <defs>
        <filter id="blocks-shadow" x="-50%" y="-80%" width="200%" height="300%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <path
        fill="#2454cd"
        opacity=".23"
        filter="url(#blocks-shadow)"
        d="M42 122 210 38 378 122 210 206Z"
      />
      <g stroke="var(--home-accent)" opacity=".22" strokeDasharray="3 5">
        <path d="m5 82 170 88m70 0L415 82M5 120l177-92m56 0 177 92" />
      </g>
      <Block x={210} y={46} color="blue">
        {[28, 54].flatMap(x =>
          [28, 54].map(y => (
            <rect key={`${x}-${y}`} x={x} y={y} width="19" height="19" rx="4" fill="white" />
          ))
        )}
      </Block>
      <Block x={118} y={102} color="white">
        <rect x="18" y="33" width="64" height="34" rx="17" fill="#3776fc" />
        <circle cx="65" cy="50" r="12" fill="white" />
      </Block>
      <Block x={302} y={102} color="coral">
        <path
          d="m34 37-13 13 13 13m32-26 13 13-13 13M56 28 44 72"
          stroke="white"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Block>
      <Block x={210} y={146} color="white">
        <path
          d="M28 70V49m15 21V31m15 39V42m15 28V23"
          stroke="#3976fb"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </Block>
    </svg>
  );
}
