import React from 'react';
import tinycolor from 'tinycolor2';
import type { ColorMeta } from '@/components/ColorPalette';

// The skyline stays fixed when the visitor changes the palette or the light.
const ridges = [
  [
    108, 68, 109, 93, 128, 110, 84, 91, 128, 107, 130, 112, 126, 107, 119, 135, 110, 104, 93, 109,
    88
  ],
  [
    119, 122, 92, 70, 107, 119, 129, 105, 138, 126, 145, 155, 147, 142, 146, 110, 98, 62, 87, 104,
    91
  ],
  [
    98, 111, 95, 103, 50, 99, 115, 133, 154, 169, 184, 174, 157, 177, 166, 142, 128, 118, 137, 124,
    120
  ],
  [
    133, 141, 161, 158, 181, 194, 179, 170, 184, 207, 211, 194, 185, 181, 169, 172, 144, 137, 116,
    100, 87
  ],
  [
    110, 134, 150, 163, 172, 194, 209, 210, 226, 238, 244, 242, 225, 210, 197, 195, 164, 159, 152,
    168, 147
  ],
  [
    152, 153, 184, 191, 210, 225, 229, 245, 258, 263, 272, 255, 237, 222, 217, 206, 199, 185, 178,
    152, 134
  ],
  [
    167, 196, 217, 230, 254, 260, 267, 269, 277, 295, 310, 313, 293, 268, 250, 247, 230, 241, 221,
    201, 179
  ],
  [
    224, 245, 271, 289, 300, 296, 318, 320, 341, 349, 360, 335, 309, 302, 292, 285, 276, 256, 255,
    238, 213
  ]
];

function ridgePath(heights: number[], layer: number) {
  // Subdivide each 45-unit segment, giving distant peaks a rougher edge.
  let seed = layer + 1;
  function segment(x: number, y: number, end: number, width: number): string {
    if (width < 2.9) return 'L' + Math.round(x) + ' ' + Math.round(y);
    seed = (seed * 16807) % 2147483647;
    const noise = (seed / 2147483647 - 0.5) * Math.pow(width, 0.76);
    const mid = (y + end) / 2 + noise * (layer < 3 ? 1.38 : 0.67);
    return segment(x, y, mid, width / 2) + segment(x + width / 2, mid, end, width / 2);
  }
  return (
    'M0 360' +
    heights
      .slice(1)
      .map((h, i) => segment(i * 45, heights[i], h, 45))
      .join('') +
    'L900 ' +
    heights[heights.length - 1] +
    'V360Z'
  );
}
const paths = ridges.map(ridgePath);

// Irregular branch lengths keep the silhouettes legible at multiple depths.
const pine =
  'M0 0L-1 70H1Z' +
  Array.from({ length: 50 }, (_, i) => {
    const x = (i % 2 ? -1 : 1) * (1 + ((i * 13) % 7) / 10) * (1 + i * 0.13);
    const y = i + 2;
    return `M0 ${y}l${x.toFixed(1)} ${(Math.abs(x) * 0.62).toFixed(1)}l${(-0.36 * x).toFixed(1)} -3l${(0.23 * x).toFixed(1)} 1L0 ${y - 4}Z`;
  }).join('');

const stars = Array.from({ length: 130 }, (_, i) => {
  const x = ((i * 31) % 199) * 4.55;
  const y = ((i * i * 17) % 263) * 0.53;
  return `M${x.toFixed(1)} ${y.toFixed(1)}h.1`;
}).join('');

const Pines = React.memo(function Pines() {
  // Repeat a small grove along the two nearest ridges.
  return (
    <g>
      <defs>
        <path id="alpine-pine" d={pine} />
        <g id="alpine-grove">
          {[47, 33, 64, 36, 45, 24, 53, 38, 26, 42].map((height, i) => (
            <use
              key={i}
              href="#alpine-pine"
              transform={`translate(${i * 8} ${-height}) scale(${height / 54})`}
            />
          ))}
        </g>
      </defs>
      {[6, 7].map(layer => (
        <g key={layer} fill={layer === 6 ? 'currentColor' : 'inherit'}>
          {ridges[layer].slice(1).map((y, i) => {
            const start = ridges[layer][i];
            const scale = (layer === 6 ? 0.17 : 0.51) * (1 + ((i * 7) % 5) / 8);
            return (
              <use
                key={i}
                href="#alpine-grove"
                transform={`matrix(.625 ${(y - start) / 72} 0 ${scale} ${45 * i} ${start + (layer === 6 ? 5 : 7)})`}
              />
            );
          })}
        </g>
      ))}
      <use href="#alpine-pine" transform="translate(32 119) scale(2.65)" />
      <use href="#alpine-pine" transform="translate(56 197) scale(1.4)" />
      <use href="#alpine-pine" transform="translate(100 212) scale(1.25)" />
      <use href="#alpine-pine" transform="translate(797 189) scale(1.2)" />
      <use href="#alpine-pine" transform="translate(856 127) scale(2.25)" />
      <use href="#alpine-pine" transform="translate(884 156) scale(1.35)" />
    </g>
  );
});

interface LandscapeProps {
  palette: ColorMeta[];
  light: number;
}

export default function AlpineLandscape({ palette, light }: LandscapeProps) {
  const mix = (a: string, b: string, ratio: number) => tinycolor.mix(a, b, ratio).toHexString();
  const night = 1 - light / 100;
  const colors = palette.map(({ hex }, i) => mix(hex, '#050719', (76 - i) * night * night));
  const sunY = 183 - light * 1.17;
  const ink = mix(colors[9], '#020611', 61);
  return (
    <svg
      viewBox="0 0 900 350"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="alpine-sky" x2="0" y2="1">
          <stop stopColor={mix(colors[5], '#06091c', 88 * night * night)} />
          <stop offset=".55" stopColor={mix(colors[1], colors[0], 50)} />
          <stop offset="1" stopColor={colors[0]} />
        </linearGradient>
        <radialGradient id="alpine-halo">
          <stop stopColor="white" />
          <stop offset=".4" stopColor={colors[0]} stopOpacity=".82" />
          <stop offset="1" stopColor={colors[1]} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="alpine-mist" gradientUnits="userSpaceOnUse" cx="504" cy="165" r="380">
          <stop stopColor={colors[0]} stopOpacity=".94" />
          <stop offset=".53" stopColor={colors[1]} stopOpacity=".31" />
          <stop offset="1" stopColor={colors[1]} stopOpacity="0" />
        </radialGradient>
        {paths.map((d, i) => (
          <path key={i} id={'alpine-range-' + i} d={d} />
        ))}
      </defs>
      <path d="M0 0H900V230H0Z" fill="url(#alpine-sky)" />
      <path d={stars} stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity={night ** 4} />
      <ellipse
        cx="524"
        cy={sunY}
        rx="445"
        ry="206"
        fill="url(#alpine-halo)"
        opacity={1 - night * night}
      />
      <circle cx="524" cy={sunY} r="49" fill="#fffef5" opacity={0.85 + light * 0.0015} />
      {paths.map((_, i) => (
        <g key={i}>
          <use href={'#alpine-range-' + i} fill={i === 7 ? ink : colors[i + 2]} />
          {i < 6 && (
            <use href={'#alpine-range-' + i} opacity={0.86 - i * 0.07} fill="url(#alpine-mist)" />
          )}
        </g>
      ))}
      <g fill={ink} color={colors[9]}>
        <Pines />
      </g>
      <path
        fill={colors[9]}
        opacity={light / 115}
        d="M300 67q6 -1 10 2q3 -6 12 -8q-9 4 -11 11q-5 -4 -11 -5M329 80q6 0 9 2q2 -5 9 -7q-6 4 -8 10q-5 -4 -10 -5M349 53q4 -1 7 2q3 -5 8 -6q-5 3 -7 8Z"
      />
    </svg>
  );
}
