// [letter, name, how it sounds], in families that share a shape.
export const LETTERS = [
  ['ا', 'alef', 'ā, or a seat for a short vowel'], ['آ', 'ā with a hat', 'always ā'],
  ['ب', 'be', 'b'], ['پ', 'pe', 'p'], ['ت', 'te', 't'], ['ث', 'se', 's'],
  ['ن', 'nūn', 'n'], ['ی', 'ye', 'ī or y'],
  ['ج', 'jīm', 'j'], ['چ', 'che', 'ch'], ['ح', 'he', 'h'], ['خ', 'khe', 'kh'],
  ['د', 'dāl', 'd'], ['ذ', 'zāl', 'z'], ['ر', 're', 'r'], ['ز', 'ze', 'z'], ['ژ', 'zhe', 'zh'], ['و', 'vāv', 'v, ū or o'],
  ['س', 'sīn', 's'], ['ش', 'shīn', 'sh'], ['ص', 'sād', 's'], ['ض', 'zād', 'z'],
  ['ط', 'tā', 't'], ['ظ', 'zā', 'z'], ['ع', 'eyn', 'a tiny catch'], ['غ', 'gheyn', 'gh'],
  ['ف', 'fe', 'f'], ['ق', 'ghāf', 'gh'], ['ک', 'kāf', 'k'], ['گ', 'gāf', 'g'],
  ['ل', 'lām', 'l'], ['م', 'mīm', 'm'], ['ه', 'he', 'h'],
].map(([text, name, sound]) => ({ id: `letter:${text}`, text, latin: name, meaning: `sounds like ${sound}` }));
