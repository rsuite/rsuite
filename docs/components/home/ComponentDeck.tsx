import React, { useEffect, useRef, useState } from 'react';
import {
  LuArrowUpRight,
  LuChevronLeft,
  LuChevronRight,
  LuMousePointerClick,
  LuCode,
  LuImage,
  LuX
} from 'react-icons/lu';
import Link from '@/components/Link';
import { useApp } from '@/hooks/useApp';
import ComponentSample from './ComponentSample';
import styles from './ComponentDeck.module.scss';

// Key bounds (left, top, width, height) in percentages of the square artwork.
const keys = [
  { name: 'Text', path: 'text', bounds: [17, 15, 16, 16] },
  { name: 'Grid', path: 'grid', bounds: [36, 12, 15, 17] },
  { name: 'ProgressCircle', path: 'progress-circle', bounds: [54, 10, 28, 30] },
  { name: 'Checkbox', path: 'checkbox', bounds: [13, 35, 22, 23] },
  { name: 'Avatar', path: 'avatar', bounds: [39, 34, 11, 10] },
  { name: 'Slider', path: 'slider', bounds: [38, 45, 45, 13] },
  { name: 'Rate', path: 'rate', bounds: [10, 60, 21, 20] },
  { name: 'Button', path: 'button', bounds: [34, 60, 21, 20] },
  { name: 'Toggle', path: 'toggle', bounds: [58, 59, 23, 22] }
] as const;

export type SampleName = (typeof keys)[number]['name'];

export default function ComponentDeck() {
  const {
    locales: { home }
  } = useApp();
  const [index, setIndex] = useState<number | null>(null);
  const [code, setCode] = useState(false);
  const [hover, setHover] = useState<SampleName | null>(null);
  const active = index === null ? null : keys[index];
  const close = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const isOpen = !!active;

  useEffect(() => {
    const demo = new URLSearchParams(window.location.search).get('demo');
    const initial = keys.findIndex(key => key.path === demo);
    if (initial >= 0) setIndex(initial);
  }, []);

  useEffect(() => {
    if (isOpen) {
      close.current?.focus({ preventScroll: true });
    } else if (trigger.current) {
      trigger.current.focus({ preventScroll: true });
      trigger.current = null;
    }
  }, [isOpen]);

  return (
    <div
      className={styles.deck}
      role="group"
      aria-label={home.deckHint}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          if (code) setCode(false);
          else setIndex(null);
        }
      }}
    >
      <div className={styles.instrument} hidden={isOpen}>
        {/* Trace the device rim so the black backdrop doesn't obscure the light page. */}
        <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
          <clipPath id="deck-outline" clipPathUnits="objectBoundingBox">
            <path
              transform={`scale(${1 / 1254})`}
              d="M61 1011L211 238Q225 191 279 173L1091 46Q1137 39 1155 76L1201 181Q1209 197 1203 227L1108 1071Q1096 1154 1019 1173L184 1177Q140 1178 118 1138L67 1047Q59 1033 61 1011Z"
            />
          </clipPath>
        </svg>
        <img
          src="/images/component-deck.webp"
          alt=""
          width={1254}
          height={1254}
          draggable={false}
        />
        {keys.map(({ name, bounds: [x, y, w, h] }, i) => (
          <button
            type="button"
            key={name}
            aria-label={name}
            className={styles.key}
            style={{ left: x + '%', top: y + '%', width: w + '%', height: h + '%' }}
            onMouseEnter={() => setHover(name)}
            onPointerMove={event => {
              if (event.pointerType !== 'mouse') return;
              const key = event.currentTarget;
              const { left, top } = key.getBoundingClientRect();
              key.style.setProperty('--light-x', event.clientX - left + 'px');
              key.style.setProperty('--light-y', event.clientY - top + 'px');
            }}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(name)}
            onBlur={() => setHover(null)}
            onClick={event => {
              trigger.current = event.currentTarget;
              setCode(false);
              setIndex(i);
            }}
          >
            {name === 'Avatar' && (
              <svg
                aria-hidden
                viewBox="-62 -71 124 142"
                stroke="currentColor"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                <path d="M54 -32L0 -63 -38 -41 38 41 0 63 -54 32M-54 32L-16 9 -54 -32V11M54 -32L16 -9 54 32V-11" />
              </svg>
            )}
          </button>
        ))}
        <div className={styles.hint}>
          <LuMousePointerClick aria-hidden />
          {hover ? '<' + hover + ' />' : home.deckHint}
        </div>
      </div>
      {active && (
        <div className={styles.panel} data-code={code}>
          <div className={styles.top}>
            <strong aria-live="polite">{active.name}</strong>
            <button
              type="button"
              ref={close}
              onClick={() => setIndex(null)}
              aria-label={home.backToDeck}
            >
              <LuX />
            </button>
          </div>
          <ComponentSample key={active.name} name={active.name} showCode={code} />
          <div className={styles.dock}>
            <button type="button" aria-pressed={code} onClick={() => setCode(!code)}>
              {code ? <LuImage /> : <LuCode />}
              {code ? home.preview : 'JSX'}
            </button>
            <div className={styles.nav}>
              <button
                type="button"
                aria-label={home.prevSample}
                onClick={() => setIndex((index + keys.length - 1) % keys.length)}
              >
                <LuChevronLeft />
              </button>
              <span dir="ltr">
                0{index + 1} <i>/</i> 0{keys.length}
              </span>
              <button
                type="button"
                aria-label={home.nextSample}
                onClick={() => setIndex((index + 1) % keys.length)}
              >
                <LuChevronRight />
              </button>
            </div>
            <Link aria-label={home.viewDocs} href={'/components/' + active.path}>
              {home.docs} <LuArrowUpRight />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
