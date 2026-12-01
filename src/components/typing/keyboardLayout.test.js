import { describe, it, expect } from 'vitest';
import { NUMBER_ROW, LETTER_ROWS, EXTRA_KEYS, ALL_ROWS } from './keyboardLayout';

describe('keyboard layout', () => {
  it('has 12 keys in the number row', () => {
    expect(NUMBER_ROW.length).toBe(12);
  });

  it('covers 31 of the 32 standard letters across the three letter rows, with no repeats', () => {
    const letters = LETTER_ROWS.flat()
      .map((k) => k.base)
      .filter((ch) => !['.', '/'].includes(ch));
    expect(new Set(letters).size).toBe(letters.length);
    expect(letters.length).toBe(31);
  });

  it('offers the one missing letter (ژ) as an extra on-screen key', () => {
    expect(EXTRA_KEYS.some((k) => k.char === 'ژ')).toBe(true);
  });

  it('bundles every row under ALL_ROWS', () => {
    expect(ALL_ROWS.length).toBe(1 + LETTER_ROWS.length);
  });
});
