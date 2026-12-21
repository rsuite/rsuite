const ink = 'var(--rs-thumbnail-color-primary)';
const tint = 'var(--rs-thumbnail-bg-secondary)';
const paper = 'var(--rs-thumbnail-bg)';

export const Formik = () => (
  <svg
    width="80"
    height="80"
    viewBox="0 0 80 80"
    fill="none"
    stroke={ink}
    strokeWidth="2"
    strokeLinejoin="round"
  >
    <path d="m40 35 30 15-30 16-30-16Z" fill={tint} />
    <path d="m40 23 30 15-30 16-30-16Z" fill={paper} />
    <path d="m40 11 30 15-30 16-30-16Z" fill={ink} />
    <path d="m27 27 16-8 10 5m-17-1 8 4" stroke={paper} strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const ReactHookForm = () => (
  <svg
    width="80"
    height="80"
    viewBox="0 0 80 80"
    fill="none"
    stroke={ink}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="11" y="11" width="46" height="58" rx="5" fill={paper} />
    <rect x="18" y="20" width="32" height="8" rx="2" fill={tint} />
    <rect x="18" y="34" width="22" height="8" rx="2" fill={tint} />
    <path d="M19 53h15" strokeWidth="4" />
    <circle cx="57" cy="51" r="16" fill={ink} />
    <circle cx="57" cy="43" r="2.5" stroke={paper} />
    <path d="M57 46v8a6 6 0 0 1-12 0v-3l3 3" stroke={paper} />
  </svg>
);

export const FormResolvers = () => (
  <svg
    width="80"
    height="80"
    viewBox="0 0 80 80"
    fill="none"
    stroke={ink}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 19h5q6 0 6 6v30q0 6-6 6h-5m0-21h23" />
    {[13, 34, 55].map(y => (
      <rect key={y} x="8" y={y} width="14" height="12" rx="3" fill={tint} />
    ))}
    <circle cx="58" cy="40" r="14" fill={ink} />
    <path d="m51 40 5 5 9-10" stroke={paper} strokeWidth="3" />
  </svg>
);
