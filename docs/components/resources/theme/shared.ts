import { decodeTheme, encodeTheme, type ThemeConfig } from './model';
const key = 'rsuite.block-theme';

export function themeHash(config?: ThemeConfig) {
  return config ? '#theme=' + encodeTheme(config) : '';
}
export function savedTheme() {
  try {
    const saved = localStorage.getItem(key);
    return saved ? decodeTheme(saved) : undefined;
  } catch {
    return undefined;
  }
}
export function rememberTheme(config: ThemeConfig) {
  try {
    localStorage.setItem(key, encodeTheme(config));
  } catch {
    /* The URL still carries the theme. */
  }
}
export function linkedTheme() {
  return location.hash.startsWith('#theme=') ? decodeTheme(location.hash.slice(7)) : undefined;
}
