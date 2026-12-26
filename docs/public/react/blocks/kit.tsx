import type { ReactNode } from 'react';
import { Box, Card, Heading, Stack, Text } from 'rsuite';

export type BlockProps = { zh?: boolean };
export const money = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
export const language = (zh?: boolean) => (english: string, chinese: string) =>
  zh ? chinese : english;

// Tag, Badge and Avatar accept a CSS variable as their color, but cannot
// determine its contrast until the browser resolves the active theme.
function swatch(name: string, color: string, fallback = '#000') {
  return { color, style: { color: `var(--app-on-${name}, ${fallback})` } };
}

export const tones = {
  accent: swatch('accent', 'var(--accent)'),
  success: swatch('success', 'var(--rs-state-success)'),
  warning: swatch('warning', 'var(--rs-state-warning)'),
  error: swatch('error', 'var(--rs-state-error)'),
  info: swatch('info', 'var(--rs-state-info)')
};

// Keep categorical colors independent of success, warning and error states.
const categories = [
  tones.accent,
  swatch('series-2', 'var(--app-series-2, #139984)'),
  swatch('series-3', 'var(--app-series-3, #ed8f38)'),
  swatch('series-4', 'var(--app-series-4, #ca5ea2)'),
  swatch('series-5', 'var(--app-series-5, #258bdd)'),
  swatch('series-6', 'var(--app-series-6, #8461cc)', '#fff')
];
export const category = (index: number) => categories[index % categories.length];

export const initials = (name: string) =>
  name
    .split(' ')
    .map(s => s[0])
    .join('')
    .slice(0, 2);

export function BlockHeader({
  title,
  sub,
  children
}: {
  title: string;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <Stack wrap align="center" justify="space-between" spacing={10}>
      <Box>
        <Heading level={2}>{title}</Heading>
        {sub && (
          <Text muted size={13} mt={3}>
            {sub}
          </Text>
        )}
      </Box>
      {children}
    </Stack>
  );
}

export function Block({ children, css = '' }: { children: ReactNode; css?: string }) {
  return (
    <Box
      className="rb-frame"
      maxw={1080}
      mx="auto"
      w="100%"
      style={{ containerType: 'inline-size' }}
    >
      <style>{baseStyles + css}</style>
      <Card
        bordered
        className="rb"
        rounded="var(--app-block-radius, 18px)"
        p="var(--rb-padding, clamp(16px, 3cqi, 30px))"
        gap="var(--app-content-gap, 20px)"
      >
        {children}
      </Card>
    </Box>
  );
}

// Container queries keep the layout responsive inside a narrow panel as well as a full page.
const baseStyles = `
.rb {
  --edge: 1px solid var(--rs-border-primary);
  --paper: var(--rs-bg-card);
  --wash: color-mix(in srgb, var(--rs-text-primary) 4%, var(--paper));
  --muted: color-mix(in srgb, var(--rs-text-secondary) 82%, var(--rs-text-primary));
  --accent: var(--rs-primary-500);
  --accent-line: var(--app-accent-line, var(--accent));
  --success-line: var(--app-success-line, var(--rs-state-success));
  --tint: color-mix(in srgb, var(--accent-line) 9%, var(--paper));
  --accent-ink: var(--app-accent-ink, var(--rs-text-link));
  --success-ink: var(--app-success-ink, var(--rs-green-800));
  --rs-toggle-checked-bg: var(--accent-line);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.rs-theme-dark .rb { --success-ink: var(--app-success-ink, var(--rs-green-300)) }
.rs-theme-high-contrast .rb {
  --success-ink: var(--rs-text-primary);
  --app-on-success: #fff;
  --app-on-error: #fff;
}
.rb h2 { font-size:clamp(20px,3cqi,26px); letter-spacing:-.038em; line-height:1.3 }
.rb h3 { font-size:16px; line-height:1.4; letter-spacing:-.018em }
.rb :is(h2,h3,p) { margin:0 }
.rb :is(b,strong) { font-weight:600 }
.rb .rb-number { font-size:clamp(23px,3.8cqi,38px); line-height:1.2; letter-spacing:-.04em; font-weight:650 }
.rb svg { flex-shrink:0; vertical-align:middle }
.rb .rs-btn { gap:6px }
.rb .rs-text-muted,.rb .rs-stat-label { color:var(--muted) }
.rb .rs-tag { width:fit-content; white-space:nowrap }
.rb .rs-avatar { flex:none }
.rb .rs-input,.rb .rs-picker { max-width:100% }

.rb .rb-choice { justify-content:flex-start; gap:10px; text-align:start; white-space:normal; height:auto }
.rb-grid,.rb-split,.rb-three { display:grid; gap:16px; align-items:start; grid-template-columns:repeat(2,minmax(0,1fr)) }
.rb-split { grid-template-columns:minmax(0,1.45fr) minmax(0,1fr) }
.rb-three { grid-template-columns:repeat(3,minmax(0,1fr)) }
.rb-scroll { overflow:auto }
.rb-foot { padding-top:16px; border-top:var(--edge) }

.rb :focus-visible { outline:2px solid var(--accent-ink); outline-offset:3px }
@container(max-width:294px) {
  .rb { --rb-padding: 10px }
}
@container(max-width:610px) {
  .rb-grid,.rb-three,.rb-split { grid-template-columns:minmax(0,1fr) }
  .rb .rb-number { font-size:24px }
}
`;
