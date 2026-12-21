import { useId } from 'react';

export default function GuideBook() {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  const cover = '#' + id + '-cover';
  return (
    <svg viewBox="0 0 440 304" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id + '-blue'} x1="0" y1="0" x2=".84" y2="1">
          <stop stopColor="#6caaff" />
          <stop offset=".46" stopColor="#2e7aff" />
          <stop offset="1" stopColor="#0646d8" />
        </linearGradient>
        <linearGradient id={id + '-binding'}>
          <stop stopColor="#1552cd" />
          <stop offset=".18" stopColor="#99c5ff" />
          <stop offset=".66" stopColor="#397de9" />
          <stop offset=".8" stopColor="#1556d7" />
          <stop offset=".9" stopColor="#7bacff" />
          <stop offset="1" stopColor="#5297ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + '-pages'}>
          <stop stopColor="#91aadd" />
          <stop offset=".12" stopColor="#e1ecff" />
          <stop offset=".74" stopColor="white" />
          <stop offset="1" stopColor="#c7d8fb" />
        </linearGradient>
        <linearGradient id={id + '-ribbon'} x2="0" y2="1">
          <stop stopColor="#af1734" />
          <stop offset=".34" stopColor="#ff818d" />
          <stop offset=".55" stopColor="#ff4a63" />
          <stop offset="1" stopColor="#e82741" />
        </linearGradient>
        <filter id={id + '-blur'} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <path
          id={id + '-cover'}
          d="M10 0H196Q208 0 208 12V244Q208 256 196 256H10Q0 256 0 246V10Q0 0 10 0Z"
        />
        <pattern id={id + '-grid'} width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M26 0H0V26" stroke="#fff" strokeWidth=".8" fill="none" />
        </pattern>
      </defs>
      <use
        href={cover}
        transform="matrix(.94 -.29 .48 .63 59 129)"
        fill="#092c8c"
        opacity=".28"
        filter={paint('blur')}
      />
      <use
        href={cover}
        transform="matrix(.94 -.29 .48 .63 59 119)"
        fill="#001f84"
        opacity=".4"
        filter={paint('blur')}
      />
      <use
        href={cover}
        transform="matrix(.94 -.29 .48 .63 59 113)"
        fill="#063ba8"
        stroke="#154395"
        strokeWidth="3"
      />
      <use href={cover} transform="matrix(.94 -.29 .48 .63 59 109)" fill="#3379f4" />
      <path d="M62 86Q54 101 63 114L184 272Q189 280 201 276L202 246Z" fill="#1548b5" />
      <path
        d="M194 244L372 189V211Q372 215 366 217L201 268Q190 271 188 264V251Z"
        fill={paint('pages')}
      />
      {[0, 4, 8, 13, 18].map(y => (
        <path
          key={y}
          d="M194 251L370 197"
          transform={`translate(0 ${y})`}
          stroke="#7190c7"
          opacity=".28"
        />
      ))}
      <path
        d="M295 231L320 223Q330 224 333 235L348 259L330 255L322 270L307 242Q304 234 295 231Z"
        fill={paint('ribbon')}
      />
      <path d="M306 232Q312 233 316 242L326 259" stroke="#fff" strokeOpacity=".22" fill="none" />
      <g transform="matrix(.94 -.29 .48 .63 59 82)">
        <use href={cover} y="8" fill="#1046b0" stroke="#174ea6" strokeWidth="2" />
        <use href={cover} y="5" fill="#2362d9" />
        <use href={cover} fill={paint('blue')} stroke="#80b8ff" strokeWidth="2" />
        <use href={cover} fill={paint('grid')} opacity=".25" />
        <rect width="30" height="256" rx="9" fill={paint('binding')} />
        <path
          d="M24 7H194Q201 7 201 15V242Q201 249 194 249H22"
          fill="none"
          stroke="white"
          strokeDasharray="2 3"
          strokeOpacity=".56"
        />
        <g transform="translate(114 125)" stroke="#fff" fill="none">
          <g opacity=".36">
            <circle r="74" />
            <circle r="66" strokeDasharray="2 4" />
            <path d="M-86 0H86M0 -88V88" strokeDasharray="4 4" />
            <path d="M-3 -74H3M-3 74H3M-74 -3V3M74 -3V3" strokeWidth="3" />
          </g>
          <g
            transform="scale(.77) translate(-57 -63)"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M111 31 57 0 19 22 95 104 57 126 3 95" />
            <path d="M3 95 41 72 3 31 3 74 M111 31 73 54 111 95 111 52" stroke="#b4dcff" />
          </g>
          <path d="M-22 98H22" strokeWidth="4" strokeLinecap="round" opacity=".78" />
        </g>
      </g>
    </svg>
  );
}
