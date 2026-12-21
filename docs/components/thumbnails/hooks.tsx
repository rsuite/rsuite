import React from 'react';

const ink = 'var(--rs-thumbnail-color-primary)';
const tint = 'var(--rs-thumbnail-bg-secondary)';
const paper = 'var(--rs-thumbnail-bg)';

function Diagram({ children }: { children: React.ReactNode }) {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 80 80"
      fill="none"
      stroke={ink}
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {children}
    </svg>
  );
}

export const MediaQuery = () => (
  <Diagram>
    <rect x="8" y="14" width="56" height="39" rx="4" fill={tint} />
    <path d="M28 62h17m-10-9v9M16 33h25m-20-5-5 5 5 5m15-10 5 5-5 5" />
    <rect x="48" y="28" width="23" height="39" rx="4" fill={paper} />
    <path d="M57 61h5" strokeWidth="3" />
  </Diagram>
);

export const BreakpointValue = () => (
  <Diagram>
    <path d="M10 65h60M29 15v50M51 15v50" strokeDasharray="3 4" opacity=".5" />
    <path d="M10 60V49h19V34h22V19h19v41" fill={tint} stroke="none" />
    <path d="M10 49h19V34h22V19h19" strokeWidth="3" />
    <circle cx="29" cy="34" r="4" fill={paper} />
    <circle cx="51" cy="19" r="4" fill={paper} />
  </Diagram>
);

export const AsyncSearch = () => (
  <Diagram>
    <rect x="8" y="15" width="64" height="24" rx="6" fill={paper} />
    <circle cx="21" cy="26" r="5" />
    <path d="m25 30 4 4m36-7a6 6 0 1 1-6-6" />
    <path d="M14 49h41M14 58h26M14 67h33" opacity=".5" strokeWidth="4" />
  </Diagram>
);

export const Clipboard = () => (
  <Diagram>
    <rect x="18" y="15" width="44" height="54" rx="5" fill={tint} />
    <rect x="24" y="22" width="32" height="41" rx="2" fill={paper} stroke="none" />
    <path d="M30 22v-8h5a5 5 0 0 1 10 0h5v8Z" fill={paper} />
    <path d="m31 43 6 6 12-14" strokeWidth="3" />
  </Diagram>
);

export const LocaleSearch = () => (
  <Diagram>
    <circle cx="35" cy="35" r="25" fill={tint} />
    <ellipse cx="35" cy="35" rx="11" ry="25" />
    <path d="M10 35h50M13 24h44M13 46h44" />
    <circle cx="53" cy="51" r="12" fill={paper} strokeWidth="3" />
    <path d="m62 60 8 8" strokeWidth="5" />
  </Diagram>
);

export const DialogHook = () => (
  <Diagram>
    <rect x="8" y="15" width="64" height="50" rx="6" fill={paper} />
    <path d="M16 25h19" strokeWidth="4" />
    <path d="m58 22 6 6m0-6-6 6" />
    <path d="M16 36h45M16 43h29" opacity=".45" strokeWidth="3" />
    <rect x="29" y="52" width="15" height="7" rx="2" fill={tint} />
    <rect x="49" y="52" width="15" height="7" rx="2" fill={ink} />
  </Diagram>
);

export const ToasterHook = () => (
  <Diagram>
    <rect x="19" y="13" width="42" height="18" rx="4" fill={tint} opacity=".5" />
    <rect x="14" y="20" width="52" height="20" rx="4" fill={tint} />
    <rect x="8" y="28" width="64" height="24" rx="4" fill={paper} />
    <circle cx="21" cy="40" r="6" fill={ink} />
    <path d="m18 40 2 2 4-4" stroke={paper} strokeWidth="1.5" />
    <path d="M34 40h28" strokeWidth="3" />
    <path d="M40 58v11m-5-5 5 5 5-5" />
  </Diagram>
);
