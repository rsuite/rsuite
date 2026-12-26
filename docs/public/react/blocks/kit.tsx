import type { ReactNode } from 'react';
import { Box, Card, Heading, Stack, Text } from 'rsuite';

export type BlockProps = { zh?: boolean };
export const money = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
export const language = (zh?: boolean) => (english: string, chinese: string) =>
  zh ? chinese : english;
export const tones = ['#5b64ed', '#139984', '#ed8f38', '#ca5ea2', '#258bdd', '#8461cc'];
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
        rounded={18}
        p="var(--rb-padding, clamp(16px, 3cqi, 30px))"
        gap={20}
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
  --muted: var(--rs-text-secondary);
  --accent: var(--rs-primary-500);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.rb h2 { font-size:clamp(20px,3cqi,26px); letter-spacing:-.038em; line-height:1.3 }
.rb h3 { font-size:16px; line-height:1.4; letter-spacing:-.018em }
.rb :is(h2,h3,p) { margin:0 }
.rb :is(b,strong) { font-weight:600 }
.rb .rb-number { font-size:clamp(23px,3.8cqi,38px); line-height:1.2; letter-spacing:-.04em; font-weight:650 }
.rb svg { flex-shrink:0; vertical-align:middle }
.rb .rs-btn { gap:6px }
.rb .rs-tag { width:fit-content; white-space:nowrap }
.rb .rs-avatar { flex:none }
.rb .rs-input,.rb .rs-picker { max-width:100% }

.rb .rb-choice { justify-content:flex-start; gap:10px; text-align:start; white-space:normal; height:auto }
.rb-grid,.rb-split,.rb-three { display:grid; gap:16px; align-items:start; grid-template-columns:repeat(2,minmax(0,1fr)) }
.rb-split { grid-template-columns:minmax(0,1.45fr) minmax(0,1fr) }
.rb-three { grid-template-columns:repeat(3,minmax(0,1fr)) }
.rb-scroll { overflow:auto }
.rb-foot { padding-top:16px; border-top:var(--edge) }

.rb :focus-visible { outline:2px solid var(--rs-text-link); outline-offset:3px }
@container(max-width:294px) {
  .rb { --rb-padding: 10px }
}
@container(max-width:610px) {
  .rb-grid,.rb-three,.rb-split { grid-template-columns:minmax(0,1fr) }
  .rb .rb-number { font-size:24px }
}
`;
