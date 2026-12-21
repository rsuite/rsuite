import { useId } from 'react';
import { LuBarChart3, LuListChecks, LuPanelLeft, LuSlidersHorizontal } from 'react-icons/lu';
import { groups, type Group, type Filter } from './catalog';
import styles from './Puzzle.module.scss';

// Each turn matches the tab on one side to the socket on the next piece.
const tile =
  'M15 0H94Q100 0 100 6V35C100 40 102 41 106 39C116 33 126 39 126 50C126 61 116 67 106 61C102 59 100 60 100 65V94Q100 100 94 100H65C60 100 59 98 61 94C67 84 61 74 50 74C39 74 33 84 39 94C41 98 40 100 35 100H6Q0 100 0 94V15Q0 0 15 0Z';
const pieces = [
  {
    group: 'forms',
    Icon: LuListChecks,
    angle: 0,
    x: 128,
    y: 127,
    surface: '#f6f8ff',
    side: '#bbc5d7',
    ink: '#354260'
  },
  {
    group: 'pickers',
    Icon: LuSlidersHorizontal,
    angle: 180,
    x: 321,
    y: 139,
    surface: '#ff5c70',
    side: '#cf263e',
    ink: '#fff'
  },
  {
    group: 'layout',
    Icon: LuPanelLeft,
    angle: 270,
    x: 217,
    y: 180,
    surface: '#384260',
    side: '#1f2537',
    ink: '#fff'
  },
  {
    group: 'charts',
    Icon: LuBarChart3,
    angle: 90,
    x: 241,
    y: 64,
    surface: '#337fff',
    side: '#1252c4',
    ink: '#fff'
  }
] as const;

type Props =
  | { zh: boolean; active: Filter; onSelect: (group: Group) => void }
  | { zh?: never; active?: never; onSelect?: never };

export default function Puzzle({ zh, active, onSelect }: Props) {
  const id = useId();
  const paint = (key: string) => `url(#${id}-${key})`;
  return (
    <svg
      className={styles.puzzle}
      viewBox="0 0 450 266"
      aria-hidden={!onSelect}
      role={onSelect ? 'group' : undefined}
      aria-label={onSelect && (zh ? '按拼图选择扩展分类' : 'Choose an extension category')}
    >
      <defs>
        <path id={id + '-tile'} d={tile} transform="translate(-50 -50)" />
        <linearGradient id={id + '-shine'} x1="0.12" y1="0" x2=".87" y2="1">
          <stop stopColor="white" stopOpacity=".45" />
          <stop offset=".5" stopColor="white" stopOpacity=".03" />
          <stop offset="1" stopColor="#06103c" stopOpacity=".1" />
        </linearGradient>
        <linearGradient id={id + '-edge'}>
          <stop stopColor="#081432" stopOpacity=".28" />
          <stop offset=".36" stopColor="white" stopOpacity=".06" />
          <stop offset=".49" stopColor="white" stopOpacity=".3" />
          <stop offset=".55" stopColor="#081432" stopOpacity=".12" />
          <stop offset="1" stopColor="#081432" stopOpacity=".24" />
        </linearGradient>
        <filter id={id + '-shadow'} x="-50%" y="-80%" width="210%" height="260%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        {pieces.map(({ group, angle }) => (
          <g key={group} id={id + '-' + group} transform="matrix(1 -.4 .85 .52 0 0)">
            <use href={'#' + id + '-tile'} transform={`rotate(${angle})`} />
          </g>
        ))}
      </defs>
      {pieces.map(({ group, x, y, surface, side, ink, Icon }) => {
        const shape = '#' + id + '-' + group;
        const label = groups[group][zh ? 1 : 0];
        const select = onSelect && (() => onSelect(group));
        return (
          <g key={group} transform={`translate(${x} ${y})`}>
            <use
              href={shape}
              fill="#0c1b3b"
              opacity=".32"
              y={group === 'charts' ? 46 : 28}
              filter={paint('shadow')}
              pointerEvents="none"
            />
            <g
              role={select ? 'button' : undefined}
              tabIndex={select ? 0 : undefined}
              aria-label={select && label}
              aria-pressed={select && active === group}
              className={select && styles.target}
              onClick={select}
              onKeyDown={
                select &&
                (event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    if (!event.repeat) select();
                  }
                })
              }
            >
              {select && <title>{label}</title>}
              <use href={shape} fill="transparent" />
              <g className={styles.block}>
                <use href={shape} y="18" fill={side} stroke={side} strokeWidth="1.4" />
                {Array.from({ length: 17 }, (_, index) => (
                  <use key={index} href={shape} y={17 - index} fill={side} stroke={side} />
                ))}
                <use
                  href={shape}
                  y="6"
                  fill={paint('edge')}
                  stroke={paint('edge')}
                  strokeWidth="1.5"
                />
                <use href={shape} fill={surface} stroke={surface} strokeWidth="1.4" />
                <use
                  href={shape}
                  fill={paint('shine')}
                  stroke="white"
                  strokeOpacity=".65"
                  strokeWidth="1.5"
                />
                <use href={shape} className={styles.outline} fill="none" strokeWidth="3" />
                <g transform="matrix(1 -.4 .85 .52 0 0) translate(0 -6)" color={ink}>
                  <Icon x="-21" y="-21" size={42} strokeWidth="2.2" aria-hidden />
                </g>
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
