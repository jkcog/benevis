import { all } from 'persian-core';

// Words come in the order Harf Bezan teaches them, so people write what they
// can already say. The rest follow, shortest first.
const lesson = (e) => e.sources?.harfBezan ?? 'z';
const seen = new Set();
const LIST = all()
  .filter((e) => !/\s/.test(e.persian) && [...e.persian].length > 1 && !seen.has(e.persian) && seen.add(e.persian))
  .sort((a, b) => lesson(a).localeCompare(lesson(b)) || a.persian.length - b.persian.length)
  .map((e) => ({ text: e.persian, latin: e.canonical, meaning: e.gloss, lesson: e.sources?.harfBezan ? Number(e.sources.harfBezan.slice(1, 3)) : null }));

export const TO_WRITE = LIST.filter((w) => [...w.text].length <= 9).map((w) => ({ ...w, id: `word:${w.text}` }));
export const TO_TYPE = LIST.map((w) => ({ ...w, id: `type:${w.text}` }));
