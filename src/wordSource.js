// Wraps persian-core's lexicon as the one shared vocabulary source for
// both practice modes, instead of inventing a parallel word list.

import { all, normalizeKey } from 'persian-core';
import { SUPPORTED_LETTERS, LETTER_ORDER } from './components/handwriting/letterReferencePaths';

const LEXICON = all();

const isSupportedByHandwriting = (persian) =>
  [...normalizeKey(persian)].every((ch) => SUPPORTED_LETTERS.has(ch) || ch === ' ');

// A small, seeded shuffle so the same session doesn't always start with the
// same handful of words, without needing a real RNG dependency.
const seededShuffle = (items, seed) => {
  const arr = [...items];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/** Every letter the handwriting mode practices, in alphabet order. */
export const getPracticeLetters = () => LETTER_ORDER.map((ch) => ({ id: `letter:${ch}`, text: ch }));

/**
 * Short lexicon words made entirely of the letters the handwriting mode
 * knows how to score (word-level reference paths only approximate joining,
 * so very long words aren't offered here).
 */
export const getHandwritingWords = ({ minLength = 2, maxLength = 4, seed = 1 } = {}) => {
  const seen = new Set();
  const words = LEXICON.filter((entry) => {
    const len = [...entry.persian].length;
    if (len < minLength || len > maxLength) return false;
    if (!isSupportedByHandwriting(entry.persian)) return false;
    if (seen.has(entry.persian)) return false;
    seen.add(entry.persian);
    return true;
  }).map((entry) => ({
    id: `word:${entry.persian}`,
    text: entry.persian,
    gloss: entry.gloss,
    canonical: entry.canonical,
  }));
  return seededShuffle(words, seed);
};

/** Lexicon words for the typing drill - any reasonable word length. */
export const getTypingWords = ({ maxLength = 10, seed = 1 } = {}) => {
  const seen = new Set();
  const words = LEXICON.filter((entry) => {
    const len = [...entry.persian].length;
    if (len < 2 || len > maxLength) return false;
    if (/\s/.test(entry.persian)) return false;
    if (seen.has(entry.persian)) return false;
    seen.add(entry.persian);
    return true;
  }).map((entry) => ({
    id: `type:${entry.persian}`,
    text: entry.persian,
    gloss: entry.gloss,
    canonical: entry.canonical,
  }));
  return seededShuffle(words, seed);
};
