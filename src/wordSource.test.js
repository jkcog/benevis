import { describe, it, expect } from 'vitest';
import { getPracticeLetters, getHandwritingWords, getTypingWords } from './wordSource';

describe('getPracticeLetters', () => {
  it('returns 33 unique single-character letters', () => {
    const letters = getPracticeLetters();
    expect(letters.length).toBe(33);
    const texts = new Set(letters.map((l) => l.text));
    expect(texts.size).toBe(33);
    for (const l of letters) expect([...l.text].length).toBe(1);
  });
});

describe('getHandwritingWords', () => {
  it('only returns words within the requested length range', () => {
    const words = getHandwritingWords({ minLength: 2, maxLength: 3 });
    expect(words.length).toBeGreaterThan(0);
    for (const w of words) {
      const len = [...w.text].length;
      expect(len).toBeGreaterThanOrEqual(2);
      expect(len).toBeLessThanOrEqual(3);
    }
  });

  it('returns no duplicate word text', () => {
    const words = getHandwritingWords();
    const texts = words.map((w) => w.text);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it('carries a gloss and canonical transliteration from persian-core', () => {
    const words = getHandwritingWords();
    expect(words[0]).toHaveProperty('gloss');
    expect(words[0]).toHaveProperty('canonical');
    expect(words[0].id).toMatch(/^word:/);
  });

  it('is deterministic for a given seed', () => {
    const a = getHandwritingWords({ seed: 7 });
    const b = getHandwritingWords({ seed: 7 });
    expect(a.map((w) => w.text)).toEqual(b.map((w) => w.text));
  });
});

describe('getTypingWords', () => {
  it('returns words with no internal whitespace', () => {
    const words = getTypingWords();
    expect(words.length).toBeGreaterThan(0);
    for (const w of words) expect(/\s/.test(w.text)).toBe(false);
  });

  it('respects maxLength', () => {
    const words = getTypingWords({ maxLength: 4 });
    for (const w of words) expect([...w.text].length).toBeLessThanOrEqual(4);
  });
});
