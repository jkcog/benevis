import { describe, it, expect } from 'vitest';
import { editDistance, compareTyped, scoreTyping } from './typingScoring';

describe('editDistance', () => {
  it('is 0 for identical strings', () => {
    expect(editDistance('کتاب', 'کتاب')).toBe(0);
  });

  it('is the length of the longer string when the other is empty', () => {
    expect(editDistance('', 'کتاب')).toBe(4);
    expect(editDistance('کتاب', '')).toBe(4);
  });

  it('counts a single substitution as distance 1', () => {
    expect(editDistance('کتاب', 'کتاد')).toBe(1);
  });

  it('counts a single insertion/deletion as distance 1', () => {
    expect(editDistance('کتب', 'کتاب')).toBe(1);
  });
});

describe('compareTyped', () => {
  it('scores a perfect match as accuracy 1', () => {
    const result = compareTyped('کتاب', 'کتاب');
    expect(result.accuracy).toBe(1);
    expect(result.correctChars).toBe(4);
  });

  it('scores an empty attempt as accuracy 0', () => {
    const result = compareTyped('کتاب', '');
    expect(result.accuracy).toBe(0);
  });

  it('counts only the matching positions as correct', () => {
    // Only the 2nd character (ت vs ب) differs.
    const result = compareTyped('کتاب', 'کباب');
    expect(result.correctChars).toBe(3);
    expect(result.accuracy).toBe(0.75);
  });

  it('penalizes extra characters by lengthening the denominator', () => {
    const result = compareTyped('آب', 'آبب');
    expect(result.totalChars).toBe(2);
    expect(result.typedChars).toBe(3);
    expect(result.accuracy).toBeCloseTo(2 / 3);
  });

  it('records per-character detail', () => {
    const result = compareTyped('اب', 'اج');
    expect(result.perChar).toEqual([
      { expected: 'ا', actual: 'ا', correct: true },
      { expected: 'ب', actual: 'ج', correct: false },
    ]);
  });
});

describe('scoreTyping', () => {
  it('flags an exact match', () => {
    const result = scoreTyping('آب', 'آب', 2000);
    expect(result.exact).toBe(true);
    expect(result.accuracy).toBe(1);
  });

  it('computes cpm/wpm from elapsed time', () => {
    // 10 characters typed in exactly 1 minute -> 10 cpm, 2 wpm.
    const result = scoreTyping('aaaaaaaaaa', 'aaaaaaaaaa', 60000);
    expect(result.cpm).toBe(10);
    expect(result.wpm).toBe(2);
  });

  it('never divides by zero elapsed time', () => {
    expect(() => scoreTyping('آب', 'آب', 0)).not.toThrow();
    const result = scoreTyping('آب', 'آب', 0);
    expect(Number.isFinite(result.cpm)).toBe(true);
  });

  it('caps speed at a plausible ceiling instead of reporting an impossible rate for a paste', () => {
    // A paste (or Playwright's .fill()) can report ~0ms elapsed for a whole
    // word; without a floor this would read back as a six-figure cpm.
    const result = scoreTyping('بهترین', 'بهترین', 1);
    expect(result.cpm).toBeLessThanOrEqual(1500);
  });
});
