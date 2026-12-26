import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import tinycolor from 'tinycolor2';
import type { CustomProviderProps } from 'rsuite';
import { createScale } from '../../../utils/palette';

export const colors = {
  brand: '#3498FF',
  success: '#4CAF50',
  warning: '#FFB300',
  error: '#F44336',
  info: '#2196F3'
};
export const densities = {
  compact: { size: 'sm', rowHeight: 36, headerHeight: 36, gap: 12 },
  default: { size: 'md', rowHeight: 46, headerHeight: 40, gap: 16 },
  comfortable: { size: 'lg', rowHeight: 56, headerHeight: 48, gap: 24 }
} as const;
const fonts = {
  system: '',
  sans: 'Arial, Helvetica, sans-serif',
  serif: 'Georgia, serif',
  mono: 'var(--rs-font-family-monospace)'
};
const shadows = {
  none: 'none',
  subtle: '0 1px 3px var(--rs-shadow-color)',
  default: '0 4px 6px var(--rs-shadow-color)',
  strong: '0 12px 28px var(--rs-shadow-color-deep)'
};
export interface ThemeConfig {
  version: 1;
  mode: NonNullable<CustomProviderProps['theme']>;
  density: keyof typeof densities;
  shadow: keyof typeof shadows;
  font: keyof typeof fonts;
  weight: number;
  fontSize: number;
  radius: number;
  colors: typeof colors;
}
export const defaults: ThemeConfig = {
  version: 1,
  mode: 'light',
  density: 'default',
  shadow: 'default',
  font: 'system',
  fontSize: 14,
  weight: 400,
  radius: 6,
  colors
};
export const presets: Record<string, ThemeConfig> = {
  default: defaults,
  iris: {
    ...defaults,
    radius: 12,
    shadow: 'subtle',
    density: 'comfortable',
    colors: {
      brand: '#7951DF',
      success: '#15956D',
      warning: '#EC9521',
      error: '#DC4267',
      info: '#4979DE'
    }
  },
  grove: {
    ...defaults,
    radius: 8,
    shadow: 'none',
    weight: 500,
    colors: {
      brand: '#07816C',
      success: '#44831C',
      warning: '#BF811A',
      error: '#C84738',
      info: '#147EAD'
    }
  },
  sunset: {
    ...defaults,
    radius: 14,
    shadow: 'strong',
    font: 'serif',
    fontSize: 15,
    colors: {
      brand: '#DA542E',
      success: '#63843A',
      warning: '#DC9012',
      error: '#BE2544',
      info: '#3476AE'
    }
  },
  compact: {
    ...defaults,
    density: 'compact',
    radius: 4,
    shadow: 'subtle',
    fontSize: 13,
    colors: { ...colors, brand: '#3053BC' }
  },
  minimal: { ...defaults, radius: 2, shadow: 'none', colors: { ...colors, brand: '#475569' } }
};

export function parseTheme(value: unknown): ThemeConfig {
  const c = value as ThemeConfig;
  const validKey = (obj: object, key: string) => typeof key === 'string' && Object.hasOwn(obj, key);
  const inRange = (n: number, min: number, max: number) =>
    Number.isInteger(n) && n >= min && n <= max;
  if (
    !c ||
    c.version !== 1 ||
    !['light', 'dark', 'high-contrast'].includes(c.mode) ||
    !validKey(densities, c.density) ||
    !validKey(fonts, c.font) ||
    !validKey(shadows, c.shadow) ||
    !inRange(c.radius, 0, 16) ||
    !inRange(c.fontSize, 12, 18) ||
    ![400, 500, 600].includes(c.weight) ||
    !c.colors ||
    Object.keys(colors).some(
      k => typeof c.colors[k] !== 'string' || !/^#[a-f0-9]{6}$/i.test(c.colors[k])
    )
  ) {
    throw Error('Invalid theme');
  }
  const { mode, density, shadow, font, weight, fontSize, radius } = c;
  const clean = { ...colors };
  for (const key of Object.keys(colors)) clean[key] = c.colors[key].toUpperCase();
  return { version: 1, mode, density, shadow, font, fontSize, weight, radius, colors: clean };
}

export const encodeTheme = (c: ThemeConfig) => compressToEncodedURIComponent(JSON.stringify(c));
export function decodeTheme(hash: string) {
  if (!hash || hash.length > 1024) throw Error('Invalid link');
  return parseTheme(JSON.parse(decompressFromEncodedURIComponent(hash)));
}

export function componentDefaults(c: ThemeConfig): CustomProviderProps['components'] {
  const { size, rowHeight, headerHeight } = densities[c.density];
  const control = { defaultProps: { size } };
  return {
    Button: control,
    Input: control,
    SelectPicker: control,
    CheckPicker: control,
    DatePicker: control,
    DateRangePicker: control,
    CheckTreePicker: control,
    Table: { defaultProps: { rowHeight, headerHeight } }
  };
}

const foreground = (color: string) => tinycolor.mostReadable(color, ['#000', '#fff']).toHexString();

// Preserve the chosen color for fills. Text on a tinted surface needs
// more contrast than a line drawn directly on the card.
function readableColor(color: string, dark: boolean, minRatio: number, tint?: string) {
  const paper = dark ? '#1a1d24' : '#fff';
  const surface = tint ? tinycolor.mix(paper, tint, 14) : paper;
  const ink = dark ? '#fff' : '#111113';
  for (let amount = 0; amount < 100; amount += 5) {
    const candidate = tinycolor.mix(color, ink, amount);
    if (tinycolor.readability(candidate, surface) >= minRatio) return candidate.toHexString();
  }
  return ink;
}

export function variables(c: ThemeConfig) {
  const vars: Record<string, string> = {
    '--rs-radius-md': c.radius + 'px',
    '--rs-radius-sm': Math.round((c.radius * 2) / 3) + 'px',
    '--rs-radius-lg': Math.round((c.radius * 4) / 3) + 'px',
    '--rs-font-size-sm': c.fontSize + 'px',
    '--rs-font-size-base': 'var(--rs-font-size-sm)',
    '--app-block-radius': c.radius * 1.5 + 'px',
    '--app-content-gap': densities[c.density].gap + 'px',
    '--rs-shadow-md': shadows[c.shadow]
  };
  if (c.font !== 'system') vars['--rs-font-family-base'] = fonts[c.font];
  // Let RSuite supply the entire high-contrast palette, including focus outlines.
  if (c.mode === 'high-contrast') return vars;
  const scale = createScale(c.colors.brand);
  for (const step of scale) vars[step.cssName] = step.hex;
  const dark = c.mode === 'dark';
  // The first series is the brand itself. Space the other hues around it
  // so a change of brand cannot make two adjacent slices indistinguishable.
  const { h, s } = tinycolor(c.colors.brand).toHsl();
  [120, 240, 60, 180, 300].forEach((offset, i) => {
    const hue = (s < 0.1 ? 210 : h) + offset;
    const color = tinycolor({ h: hue % 360, s: 0.56, l: dark ? 0.62 : 0.46 }).toHexString();
    vars['--app-series-' + (i + 2)] = color;
    vars['--app-on-series-' + (i + 2)] = foreground(color);
  });
  for (const [role, color] of Object.entries(c.colors)) {
    if (role === 'brand') continue;
    const prefix = '--rs-message-' + role + '-';
    const bg = tinycolor.mix(dark ? '#101014' : '#fff', color, dark ? 18 : 12).toHexString();
    const text = dark ? '#fff' : '#111113';
    // Pale colors on light surfaces and deep colors on dark surfaces need a stronger icon.
    const icon =
      tinycolor.readability(color, bg) >= 3 ? color : tinycolor.mix(color, text, 55).toHexString();
    vars['--rs-state-' + role] = color;
    vars['--app-on-' + role] = foreground(color);
    vars[prefix + 'bg'] = bg;
    vars[prefix + 'text'] = text;
    vars[prefix + 'header'] = text;
    vars[prefix + 'icon'] = icon;
    vars[prefix + 'border'] = color;
    vars[prefix + 'icon-border'] = bg;
  }
  vars['--rs-btn-primary-bg'] = 'var(--rs-primary-500)';
  vars['--rs-btn-primary-hover-bg'] = dark ? 'var(--rs-primary-400)' : 'var(--rs-primary-600)';
  vars['--rs-btn-primary-active-bg'] = dark ? 'var(--rs-primary-300)' : 'var(--rs-primary-700)';
  const onAccent = foreground(c.colors.brand);
  vars['--app-on-accent'] = onAccent;
  const { brand, success, warning, error } = c.colors;
  const accentLine = readableColor(brand, dark, 3);
  vars['--app-accent-line'] = accentLine;
  vars['--app-accent-ink'] = readableColor(brand, dark, 4.5, accentLine);
  vars['--app-success-line'] = readableColor(success, dark, 3);
  vars['--app-success-ink'] = readableColor(success, dark, 4.5, success);
  vars['--app-warning-line'] = readableColor(warning, dark, 3);
  vars['--rs-text-error'] = readableColor(error, dark, 4.5, error);
  vars['--rs-btn-link-text'] = 'var(--app-accent-ink)';
  if (tinycolor.readability(accentLine, '#fff') < 3) {
    vars['--rs-toggle-checked-thumb'] = '#000';
  }
  vars['--rs-btn-primary-text-fallback'] = onAccent;
  return vars;
}
export function themeCSS(c: ThemeConfig) {
  const scope =
    c.mode === 'light' ? ':root' : '.rs-theme-' + c.mode + ', [data-theme="' + c.mode + '"]';
  const declarations = Object.entries(variables(c))
    .map(([key, value]) => '  ' + key + ': ' + value + ';')
    .join('\n');
  const { rowHeight, headerHeight } = densities[c.density];
  const table =
    '\n.rs-table {\n  --rs-table-cell-padding-y: ' +
    (rowHeight - 20) / 2 +
    'px;\n  --rs-table-header-padding: ' +
    (headerHeight - 20) / 2 +
    'px;\n}\n';
  return scope + ' {\n' + declarations + '\n}\n\nbody { font-weight: ' + c.weight + '; }\n' + table;
}
export function themeFiles(c: ThemeConfig, zh = false) {
  const css = themeCSS(c);
  const props = JSON.stringify(componentDefaults(c), null, 2);
  return {
    css,
    scss:
      '@mixin app-theme {\n' +
      css
        .trim()
        .split('\n')
        .map(line => '  ' + line)
        .join('\n') +
      '\n}\n\n@include app-theme;\n',
    json: JSON.stringify(c, null, 2),
    tsx: `'use client';

import * as React from 'react';
import { CustomProvider } from 'rsuite';
${zh ? "import zhCN from 'rsuite/locales/zh_CN';\n" : ''}import 'rsuite/dist/rsuite.css';
import './theme.css';

const components = ${props} as const;

export default function AppTheme({ children }: { children: React.ReactNode }) {
  return <CustomProvider theme="${c.mode}"${zh ? ' locale={zhCN}' : ''} components={components}>{children}</CustomProvider>;
}
`
  };
}
