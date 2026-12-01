// The standard Persian (Iran) keyboard layout, used both to draw the
// reference diagram and to drive the clickable on-screen keyboard.
//
// The letter positions below (rows 2-4) are the widely published Persian
// standard layout - the same letter sits under the same QWERTY key on
// essentially every Windows/Linux "Persian" keyboard. The *shifted* layer
// is far less standardized across operating systems (it's mostly Arabic
// diacritics and punctuation, and placements vary), so this only claims a
// shifted mapping for the handful of keys that are consistent everywhere
// (the number row, and `/` -> `؟`). Don't take the rest as gospel for
// every OS - see the README's "Limits" section.

export const NUMBER_ROW = [
  { key: '1', base: '۱', shift: '!' },
  { key: '2', base: '۲', shift: '@' },
  { key: '3', base: '۳', shift: '#' },
  { key: '4', base: '۴', shift: '$' },
  { key: '5', base: '۵', shift: '%' },
  { key: '6', base: '۶', shift: '^' },
  { key: '7', base: '۷', shift: '&' },
  { key: '8', base: '۸', shift: '*' },
  { key: '9', base: '۹', shift: '(' },
  { key: '0', base: '۰', shift: ')' },
  { key: '-', base: '-', shift: '_' },
  { key: '=', base: '=', shift: '+' },
];

export const LETTER_ROWS = [
  [
    { key: 'q', base: 'ض' },
    { key: 'w', base: 'ص' },
    { key: 'e', base: 'ث' },
    { key: 'r', base: 'ق' },
    { key: 't', base: 'ف' },
    { key: 'y', base: 'غ' },
    { key: 'u', base: 'ع' },
    { key: 'i', base: 'ه' },
    { key: 'o', base: 'خ' },
    { key: 'p', base: 'ح' },
    { key: '[', base: 'ج' },
    { key: ']', base: 'چ' },
  ],
  [
    { key: 'a', base: 'ش' },
    { key: 's', base: 'س' },
    { key: 'd', base: 'ی' },
    { key: 'f', base: 'ب' },
    { key: 'g', base: 'ل' },
    { key: 'h', base: 'ا' },
    { key: 'j', base: 'ت' },
    { key: 'k', base: 'ن' },
    { key: 'l', base: 'م' },
    { key: ';', base: 'ک' },
    { key: "'", base: 'گ' },
  ],
  [
    { key: 'z', base: 'ظ' },
    { key: 'x', base: 'ط' },
    { key: 'c', base: 'ز' },
    { key: 'v', base: 'ر' },
    { key: 'b', base: 'ذ' },
    { key: 'n', base: 'د' },
    { key: 'm', base: 'پ' },
    { key: ',', base: 'و' },
    { key: '.', base: '.' },
    { key: '/', base: '/', shift: '؟' },
  ],
];

// ژ has no agreed-on physical key across the OSes that ship a "Persian"
// layout, so it's offered here purely as an extra button on the on-screen
// keyboard (the fallback input method), not placed on a key it might not
// really occupy on the user's own keyboard.
export const EXTRA_KEYS = [{ char: 'ژ', note: 'no single standard key - see Limits' }];

export const ALL_ROWS = [NUMBER_ROW, ...LETTER_ROWS];
