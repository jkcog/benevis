import { describe, it, expect } from 'vitest';
import {
  LETTER_ORDER,
  SUPPORTED_LETTERS,
  letterPath,
  wordPath,
  getReferencePath,
} from './letterReferencePaths';

describe('letterPath', () => {
  it('returns a path for every supported letter', () => {
    for (const ch of LETTER_ORDER) {
      expect(letterPath(ch)).not.toBeNull();
      expect(letterPath(ch).length).toBeGreaterThan(1);
    }
  });

  it('returns null for an unsupported character', () => {
    expect(letterPath('x')).toBeNull();
  });

  it('letters sharing a dot family share the exact same base path', () => {
    expect(letterPath('ب')).toBe(letterPath('پ'));
    expect(letterPath('ب')).toBe(letterPath('ت'));
  });
});

describe('wordPath', () => {
  it('returns an empty path for a word with no supported letters', () => {
    expect(wordPath('xyz')).toEqual([]);
  });

  it('concatenates one sub-path per supported letter', () => {
    const points = wordPath('اب');
    expect(points.length).toBe(letterPath('ا').length + letterPath('ب').length);
  });

  it('skips unsupported characters without throwing', () => {
    expect(() => wordPath('ا ب')).not.toThrow();
  });
});

describe('getReferencePath', () => {
  it('delegates to letterPath for a single character', () => {
    expect(getReferencePath('ا')).toBe(letterPath('ا'));
  });

  it('delegates to wordPath for multiple characters', () => {
    expect(getReferencePath('اب')).toEqual(wordPath('اب'));
  });
});

describe('SUPPORTED_LETTERS', () => {
  it('has 33 entries, one per LETTER_ORDER item', () => {
    expect(SUPPORTED_LETTERS.size).toBe(LETTER_ORDER.length);
  });
});
