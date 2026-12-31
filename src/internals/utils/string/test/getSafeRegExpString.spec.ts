import { describe, expect, it } from 'vitest';
import { getSafeRegExpString } from '../getSafeRegExpString';

describe('internals/utils/getSafeRegExpString', () => {
  it('escapes all RegExp metacharacters including backslash and closing bracket', () => {
    const specials = '\\^$.|?*+()[]{}';
    const escaped = getSafeRegExpString(specials);
    const re = new RegExp(`^${escaped}$`);

    expect(re.test(specials)).toBe(true);
    expect(getSafeRegExpString('a[b]c\\d(e)+f')).toBe('a\\[b\\]c\\\\d\\(e\\)\\+f');
  });

  it('leaves plain strings unchanged', () => {
    expect(getSafeRegExpString('hello world')).toBe('hello world');
  });
});
