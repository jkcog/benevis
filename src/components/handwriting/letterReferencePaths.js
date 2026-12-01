// Hand-authored reference strokes used only for the honest scoring
// heuristic in strokeScoring.js - NOT for the visual reference glyph shown
// to the user (that's the real Persian font, rendered with the browser's
// own text shaping). These are deliberately rough: most letters that share
// the same "skeleton" (the base shape dots are added to) reuse one path,
// since the heuristic only judges the overall connecting shape, not dot
// placement. See the README's "Limits" section.
//
// Each base path is a short polyline in a 0..1 x 0..1 box; scoreStroke
// normalizes both sides before comparing, so absolute scale/position here
// doesn't matter, only the relative shape.

const BASE_PATHS = {
  ALEF: [{ x: 0.5, y: 0.05 }, { x: 0.5, y: 0.95 }],
  ALEF_MADDA: [{ x: 0.62, y: 0.05 }, { x: 0.5, y: 0.18 }, { x: 0.5, y: 0.95 }],
  BEH: [
    { x: 0.92, y: 0.55 },
    { x: 0.7, y: 0.72 },
    { x: 0.5, y: 0.78 },
    { x: 0.3, y: 0.72 },
    { x: 0.08, y: 0.5 },
  ],
  JIM: [
    { x: 0.88, y: 0.45 },
    { x: 0.65, y: 0.5 },
    { x: 0.5, y: 0.75 },
    { x: 0.3, y: 0.8 },
    { x: 0.15, y: 0.6 },
    { x: 0.2, y: 0.4 },
  ],
  DAL: [
    { x: 0.85, y: 0.35 },
    { x: 0.55, y: 0.35 },
    { x: 0.35, y: 0.55 },
    { x: 0.45, y: 0.75 },
    { x: 0.7, y: 0.65 },
  ],
  REH: [{ x: 0.85, y: 0.35 }, { x: 0.55, y: 0.45 }, { x: 0.3, y: 0.65 }, { x: 0.1, y: 0.78 }],
  SIN: [
    { x: 0.9, y: 0.6 },
    { x: 0.78, y: 0.45 },
    { x: 0.66, y: 0.6 },
    { x: 0.54, y: 0.45 },
    { x: 0.42, y: 0.6 },
    { x: 0.2, y: 0.6 },
  ],
  SAD: [
    { x: 0.88, y: 0.5 },
    { x: 0.65, y: 0.35 },
    { x: 0.45, y: 0.5 },
    { x: 0.55, y: 0.68 },
    { x: 0.3, y: 0.68 },
    { x: 0.1, y: 0.55 },
  ],
  TAH: [
    { x: 0.85, y: 0.6 },
    { x: 0.6, y: 0.75 },
    { x: 0.4, y: 0.6 },
    { x: 0.55, y: 0.45 },
    { x: 0.55, y: 0.1 },
  ],
  AIN: [
    { x: 0.85, y: 0.35 },
    { x: 0.6, y: 0.3 },
    { x: 0.55, y: 0.55 },
    { x: 0.75, y: 0.7 },
    { x: 0.6, y: 0.85 },
    { x: 0.35, y: 0.75 },
  ],
  FEH: [
    { x: 0.75, y: 0.35 },
    { x: 0.6, y: 0.3 },
    { x: 0.55, y: 0.45 },
    { x: 0.7, y: 0.55 },
    { x: 0.4, y: 0.65 },
    { x: 0.15, y: 0.6 },
  ],
  QAF: [
    { x: 0.75, y: 0.35 },
    { x: 0.6, y: 0.3 },
    { x: 0.55, y: 0.5 },
    { x: 0.65, y: 0.7 },
    { x: 0.4, y: 0.85 },
    { x: 0.15, y: 0.7 },
  ],
  KAF: [{ x: 0.85, y: 0.3 }, { x: 0.5, y: 0.5 }, { x: 0.35, y: 0.7 }, { x: 0.55, y: 0.78 }],
  GAF: [
    { x: 0.7, y: 0.15 },
    { x: 0.85, y: 0.3 },
    { x: 0.5, y: 0.5 },
    { x: 0.35, y: 0.7 },
    { x: 0.55, y: 0.78 },
  ],
  LAM: [{ x: 0.6, y: 0.05 }, { x: 0.55, y: 0.55 }, { x: 0.4, y: 0.75 }, { x: 0.2, y: 0.7 }],
  MIM: [
    { x: 0.65, y: 0.35 },
    { x: 0.5, y: 0.25 },
    { x: 0.4, y: 0.4 },
    { x: 0.55, y: 0.5 },
    { x: 0.5, y: 0.8 },
  ],
  NOON: [{ x: 0.9, y: 0.5 }, { x: 0.65, y: 0.72 }, { x: 0.4, y: 0.72 }, { x: 0.1, y: 0.5 }],
  VAV: [
    { x: 0.8, y: 0.4 },
    { x: 0.65, y: 0.3 },
    { x: 0.55, y: 0.45 },
    { x: 0.65, y: 0.58 },
    { x: 0.5, y: 0.75 },
  ],
  HEH: [
    { x: 0.85, y: 0.45 },
    { x: 0.65, y: 0.3 },
    { x: 0.45, y: 0.45 },
    { x: 0.55, y: 0.65 },
    { x: 0.35, y: 0.75 },
    { x: 0.15, y: 0.6 },
  ],
  YEH: [
    { x: 0.9, y: 0.5 },
    { x: 0.65, y: 0.68 },
    { x: 0.4, y: 0.68 },
    { x: 0.2, y: 0.5 },
    { x: 0.15, y: 0.75 },
  ],
};

// Every letter the practice set covers, mapped to the base shape it shares
// with its "family" (letters that differ only by dot placement).
export const LETTER_TO_BASE = {
  ا: 'ALEF',
  آ: 'ALEF_MADDA',
  ب: 'BEH',
  پ: 'BEH',
  ت: 'BEH',
  ث: 'BEH',
  ج: 'JIM',
  چ: 'JIM',
  ح: 'JIM',
  خ: 'JIM',
  د: 'DAL',
  ذ: 'DAL',
  ر: 'REH',
  ز: 'REH',
  ژ: 'REH',
  س: 'SIN',
  ش: 'SIN',
  ص: 'SAD',
  ض: 'SAD',
  ط: 'TAH',
  ظ: 'TAH',
  ع: 'AIN',
  غ: 'AIN',
  ف: 'FEH',
  ق: 'QAF',
  ک: 'KAF',
  گ: 'GAF',
  ل: 'LAM',
  م: 'MIM',
  ن: 'NOON',
  و: 'VAV',
  ه: 'HEH',
  ی: 'YEH',
};

export const LETTER_ORDER = Object.keys(LETTER_TO_BASE);

export const SUPPORTED_LETTERS = new Set(LETTER_ORDER);

/** The hand-authored reference path for a single supported letter, or null. */
export const letterPath = (ch) => {
  const base = LETTER_TO_BASE[ch];
  return base ? BASE_PATHS[base] : null;
};

/**
 * Builds a reference path for a whole word by laying each supported
 * letter's path out side by side, right to left (Persian reading order),
 * each scaled to its own slot. This is a rough approximation of a joined
 * word's shape, not a model of real letter-joining - unsupported
 * characters are skipped.
 */
export const wordPath = (word) => {
  const chars = [...word].filter((ch) => SUPPORTED_LETTERS.has(ch));
  if (chars.length === 0) return [];
  const slotWidth = 1 / chars.length;
  const points = [];
  chars.forEach((ch, i) => {
    const base = letterPath(ch);
    // Rightmost letter (index 0) gets the highest x range, reading right-to-left.
    const slotStart = 1 - (i + 1) * slotWidth;
    base.forEach((p) => {
      points.push({ x: slotStart + p.x * slotWidth, y: p.y });
    });
  });
  return points;
};

/** Reference path for either a single letter or a short word. */
export const getReferencePath = (text) => {
  const chars = [...text];
  if (chars.length === 1) return letterPath(chars[0]) || [];
  return wordPath(text);
};
