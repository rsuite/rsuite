import React, { useEffect, useId, useRef } from 'react';
import styles from './CTASection.module.scss';

// Outlines in the original 2172 × 724 artwork, ordered from back to front.
// Travel is relative to the assembled position, in the same viewBox coordinates.
const parts = {
  screw: {
    from: -304,
    to: 166,
    d: 'M127 642Q136 633 157 642Q179 649 178 664Q176 676 157 673L145 703Q157 706 145 715Q135 722 117 710Q104 698 120 689L132 690L143 667Q121 659 127 642Z'
  },
  bearing: {
    from: -218,
    to: 112,
    d: 'M0 471C70 516 190 542 256 552Q258 574 240 611C223 659 49 610 0 582Z'
  },
  plate: {
    from: -157,
    to: 57,
    d: 'M0 305C106 365 185 391 280 376Q371 446 371 495L351 542Q345 560 304 556C182 543 62 506 0 469Z'
  },
  knob: {
    from: 0,
    to: -14,
    d: 'M0 0H307Q418 91 404 151L354 267Q343 298 303 300C194 314 53 235 0 191Z'
  },
  base: {
    from: -244,
    to: 163,
    d: 'M1823 638L1891 548Q1897 538 1912 537L1925 533L1965 536V597H2022V547L2067 552L2078 558L2085 550L2133 554L2140 564Q2165 571 2160 593L2144 619L2137 724H1853L1843 668Q1820 666 1823 638Z'
  },
  housing: {
    from: -145,
    to: 47,
    d: 'M1836 462L1849 410L1920 308Q1926 298 1945 298L1980 298L1989 287L2026 289L2029 299L2132 303Q2154 306 2172 348V394L2119 486Q2108 509 2060 504L1861 482Q1836 480 1836 462Z'
  },
  cap: {
    from: 0,
    to: -8,
    d: 'M1820 247L1840 163Q1845 149 1934 33Q1950 17 1975 13L2086 0H2172V206L2155 235Q2140 258 2070 260L2051 289H2031L2026 263L1978 266L1966 292H1943L1937 267L1843 270Q1816 269 1820 247Z'
  }
};

function translate(from: number, to: number) {
  return { transform: `translateY(calc(${from}px + var(--open) * ${to - from}px))` };
}

// The spring runs from the underside of the glass housing to the contact on the base.
const coils = Array.from({ length: 16 }, (_, i) => {
  const position = (state: 'from' | 'to') => {
    const top = 486 + parts.housing[state];
    const bottom = 594 + parts.base[state];
    return top + (bottom - top) * (i / 15);
  };
  return translate(position('from'), position('to'));
});

function Part({
  name,
  children,
  overlay
}: {
  name: keyof typeof parts;
  children?: React.ReactNode;
  overlay?: React.ReactNode;
}) {
  const id = useId();
  const { from, to, d } = parts[name];
  return (
    <g style={translate(from, to)}>
      {children}
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <image
        href="/images/component-parts.webp"
        width="2172"
        height="724"
        clipPath={`url(#${id})`}
      />
      {overlay}
    </g>
  );
}

export default function ComponentParts() {
  const art = useRef<HTMLDivElement>(null);
  const metal = useId();
  const light = useId();
  const glow = useId();
  const steel = useId();
  const shade = useId();

  useEffect(() => {
    const element = art.current;
    if (!element || !('IntersectionObserver' in window)) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;

    function update() {
      const { top, height } = element.getBoundingClientRect();
      const viewport = window.innerHeight;
      // Keep the pieces together on entry, then separate as the assembly comes into view.
      const travel = Math.min(Math.max(height, 360), viewport * 0.9);
      const progress = Math.min(1, Math.max(0, (viewport - top - travel * 0.38) / (travel * 0.62)));
      const open = (progress * progress * (3 - 2 * progress)).toFixed(4);
      if (element.style.getPropertyValue('--open') !== open)
        element.style.setProperty('--open', open);
    }

    function stop() {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    }

    function sync() {
      if (visible && !reduced.matches) {
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
      } else {
        stop();
        if (reduced.matches) element.style.removeProperty('--open');
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin: '160px 0px' }
    );
    observer.observe(element);
    reduced.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', sync);
      stop();
    };
  }, []);

  return (
    <div className={styles.art} ref={art} aria-hidden="true">
      <svg viewBox="0 0 432 900" preserveAspectRatio="xMinYMin meet">
        <linearGradient id={steel} x1="0" y1="0" x2=".85" y2=".5">
          <stop stopColor="#515766" />
          <stop offset=".3" stopColor="#0a0b0f" />
          <stop offset=".75" stopColor="#202330" />
          <stop offset="1" stopColor="#08090d" />
        </linearGradient>
        <Part name="screw" />
        <Part name="bearing">
          <ellipse
            cx="102"
            cy="528"
            rx="157"
            ry="52"
            transform="rotate(17 102 528)"
            fill={`url(#${steel})`}
            stroke="#444348"
          />
          <ellipse
            cx="92"
            cy="522"
            rx="97"
            ry="33"
            transform="rotate(17 92 522)"
            fill="#020205"
            stroke="#71727b"
          />
        </Part>
        <Part name="plate">
          <path d="M0 290Q126 280 280 376L292 396L0 335Z" fill={`url(#${steel})`} />
        </Part>
        <linearGradient id={light} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#0643de" />
          <stop offset=".55" stopColor="#008cff" />
          <stop offset=".95" stopColor="#61f6ff" />
        </linearGradient>
        <filter id={glow} x="-40%" y="-70%" width="180%" height="240%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <g style={translate(-68, 23)} fill="none">
          <ellipse
            cx="105"
            cy="278"
            rx="210"
            ry="61"
            transform="rotate(20 105 278)"
            stroke="#005aff"
            strokeWidth="24"
            filter={`url(#${glow})`}
          />
          <ellipse
            cx="105"
            cy="278"
            rx="210"
            ry="61"
            transform="rotate(20 105 278)"
            stroke="#003ade"
            strokeWidth="16"
          />
          <ellipse
            cx="105"
            cy="278"
            rx="210"
            ry="61"
            transform="rotate(20 105 278)"
            stroke={`url(#${light})`}
            strokeWidth="9"
          />
        </g>
        <Part name="knob" />
      </svg>
      <svg viewBox="1740 0 432 900" preserveAspectRatio="xMaxYMin meet">
        <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--home-surface)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--home-surface)" />
        </linearGradient>
        <Part
          name="base"
          overlay={<rect x="1800" y="650" width="372" height="75" fill={`url(#${shade})`} />}
        >
          <path d="M1964 540L2025 546V602H1964Z" fill="#101013" />
        </Part>
        <linearGradient id={metal}>
          <stop stopColor="#555" />
          <stop offset=".1" stopColor="#c7ccd6" />
          <stop offset=".33" stopColor="#59595d" />
          <stop offset=".68" stopColor="#ccc" />
          <stop offset=".9" stopColor="white" />
          <stop offset="1" stopColor="#555" />
        </linearGradient>
        {/* Keep the wire gauge constant as the space between coils changes. */}
        <g fill="none" stroke={`url(#${metal})`} strokeWidth="3.1">
          {coils.map((style, i) => (
            <path key={i} d="M1968 0C1968 -14 2020 -9 2020 2S1968 10 1968 0Z" style={style} />
          ))}
        </g>
        <Part name="housing" />
        <Part name="cap" />
      </svg>
    </div>
  );
}
