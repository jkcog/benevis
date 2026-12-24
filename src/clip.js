// Recordings are named after how the words sound: khāneh-ye mā is
// khaaneh-ye-maa.mp3. The same rule as in persian-resources.
const LONG = { ā: 'aa', ī: 'ii', ū: 'uu' };

export const clipName = (latin) =>
  latin
    .toLowerCase()
    .replace(/[āīū]/g, (c) => LONG[c])
    .replace(/[^a-z]+/g, '-')
    .replace(/^-|-$/g, '');
