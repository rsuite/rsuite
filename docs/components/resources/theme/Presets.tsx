import { LuCheck } from 'react-icons/lu';
import { presets } from './model';
import type { EditorProps } from './Controls';
import s from './Builder.module.scss';

const names = {
  default: ['Default', '默认'],
  iris: ['Iris', '鸢尾'],
  grove: ['Grove', '林间'],
  sunset: ['Sunset', '日落'],
  compact: ['Compact', '紧凑'],
  minimal: ['Minimal', '极简']
};

// The horizon, skyline and foreground follow the preset's brand color.
const skies = ['#BDEAFE', '#E4D1FF', '#CBF5DC', '#FFDE9F', '#B8CAFF', '#E4E8EF'];
const horizons = [
  'M0 45 Q42 10 94 30 T200 19',
  'M0 31 Q28 36 84 14 T200 32',
  'M0 10 Q60 43 103 26 T200 3',
  'M0 20 C78 14 69 52 200 23',
  'M0 43 L60 8 102 29 158 10 200 25',
  'M0 26 Q57 9 112 23 T200 9'
];

export default function Presets({ config, update, zh }: EditorProps) {
  return (
    <div className={s.presets} role="group" aria-label={zh ? '主题预设' : 'Theme presets'}>
      {Object.entries(presets).map(([id, p], i) => {
        const active = JSON.stringify({ ...config, mode: p.mode }) === JSON.stringify(p);
        const brand = p.colors.brand;
        return (
          <button
            key={id}
            aria-pressed={active}
            onClick={() => update({ ...p, mode: config.mode })}
          >
            <svg
              viewBox="0 0 200 62"
              preserveAspectRatio="none"
              aria-hidden="true"
              className={s.landscape}
            >
              <defs>
                <linearGradient id={'sky-' + id} x2="0" y2="1">
                  <stop stopColor={skies[i]} />
                  <stop offset="1" stopColor="#fff" />
                </linearGradient>
                <linearGradient id={'hill-' + id} x2="1" y2=".7">
                  <stop stopColor={brand} />
                  <stop offset="1" stopColor={brand} stopOpacity=".35" />
                </linearGradient>
              </defs>
              <path fill={'url(#sky-' + id + ')'} d="M0 0h200v62H0z" />
              <circle
                fill="#fff"
                opacity=".9"
                cx={[135, 38, 123, 142, 84, 46][i]}
                cy={[23, 24, 19, 28, 21, 22][i]}
                r={i === 3 ? 19 : 12}
              />
              <path d={horizons[i] + 'V62H0Z'} fill={brand} opacity=".35" />
              <g transform={i % 2 ? 'translate(200 0) scale(-1 1)' : undefined}>
                <path d="M0 19 C52 16 85 61 200 27 V62H0Z" fill={brand} opacity=".54" />
                <path d="M0 57 C73 69 129 21 200 17 V62H0Z" fill={'url(#hill-' + id + ')'} />
                <path d="M0 36 Q46 32 117 52 T200 44 V62H0Z" fill={brand} />
                <path d="M0 60 Q54 70 200 35 V62H0Z" fill="#111831" opacity=".17" />
              </g>
            </svg>
            <span>
              {names[id][zh ? 1 : 0]}
              <i aria-hidden="true">{active && <LuCheck />}</i>
            </span>
          </button>
        );
      })}
    </div>
  );
}
