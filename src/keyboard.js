// The standard Persian keyboard, by the English key each letter sits on.
export const ROWS = [
  [['q', 'ض'], ['w', 'ص'], ['e', 'ث'], ['r', 'ق'], ['t', 'ف'], ['y', 'غ'], ['u', 'ع'], ['i', 'ه'], ['o', 'خ'], ['p', 'ح'], ['[', 'ج'], [']', 'چ']],
  [['a', 'ش'], ['s', 'س'], ['d', 'ی'], ['f', 'ب'], ['g', 'ل'], ['h', 'ا'], ['j', 'ت'], ['k', 'ن'], ['l', 'م'], [';', 'ک'], ["'", 'گ']],
  [['z', 'ظ'], ['x', 'ط'], ['c', 'ز'], ['v', 'ر'], ['b', 'ذ'], ['n', 'د'], ['m', 'پ'], [',', 'و']],
];
// These sit in different places on different keyboards.
export const EXTRA = ['آ', 'ژ', 'ئ'];
export const LETTERS_ON_KEYS = new Set([...ROWS.flat().map(([, letter]) => letter), ...EXTRA]);

// Arabic ي and ك look the same as the Persian letters, and some phones type
// them. The joiner in می‌خوام can't be seen, so it isn't asked for.
export const typed = (text) => text.normalize('NFC').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\s]/g, '');

/** How many letters are right from the start, and which one comes next. */
export function progressOf(target, text) {
  const want = [...typed(target)];
  const have = [...typed(text)];
  let right = 0;
  while (right < have.length && have[right] === want[right]) right += 1;
  return { right, wrong: right < have.length, done: right === want.length && have.length === want.length, next: want[right] ?? null };
}
