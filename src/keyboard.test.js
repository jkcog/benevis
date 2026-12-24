import { describe, expect, it } from 'vitest';
import { LETTERS_ON_KEYS, progressOf, typed } from './keyboard';
import { LETTERS } from './letters';
import { TO_TYPE, TO_WRITE } from './words';

describe('the keyboard', () => {
  it('has every letter of every word, so nothing is impossible to type', () => {
    const missing = new Set(TO_TYPE.flatMap((w) => [...typed(w.text)]).filter((c) => !LETTERS_ON_KEYS.has(c)));
    expect([...missing]).toEqual([]);
  });

  it('follows along letter by letter', () => {
    expect(progressOf('سلام', '')).toEqual({ right: 0, wrong: false, done: false, next: 'س' });
    expect(progressOf('سلام', 'سل')).toEqual({ right: 2, wrong: false, done: false, next: 'ا' });
    expect(progressOf('سلام', 'سب')).toMatchObject({ right: 1, wrong: true, next: 'ل' });
    expect(progressOf('سلام', 'سلام')).toMatchObject({ done: true, next: null });
    expect(progressOf('سلام', 'سلامم')).toMatchObject({ done: false, wrong: true });
  });

  it('does not mind the invisible joiner or Arabic letters', () => {
    expect(progressOf('می\u200cخوام', 'ميخوام').done).toBe(true);
    expect(progressOf('کتاب', 'كتاب').done).toBe(true);
  });
});

describe('what there is to write', () => {
  it('has all 33 letters once', () => {
    expect(new Set(LETTERS.map((l) => l.text)).size).toBe(33);
  });

  it('starts with the words from lesson 1 of Harf Bezan', () => {
    expect(TO_WRITE[0].latin).toBe('mīkhām');
    expect(new Set(TO_WRITE.slice(0, 5).map((w) => w.lesson))).toEqual(new Set([1]));
    expect(new Set(TO_TYPE.map((w) => w.id)).size).toBe(TO_TYPE.length);
  });
});
