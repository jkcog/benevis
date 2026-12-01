// Scoring for the typing-practice mode: character accuracy against a
// target word, plus simple speed stats from elapsed time.

/**
 * Levenshtein edit distance between two strings, counted over Unicode code
 * points (not UTF-16 units) so combining marks/presentation forms in
 * Persian text are each treated as one "character".
 */
export const editDistance = (a, b) => {
  const aChars = Array.from(a);
  const bChars = Array.from(b);
  const m = aChars.length;
  const n = bChars.length;
  const row = new Array(n + 1);
  for (let j = 0; j <= n; j++) row[j] = j;

  for (let i = 1; i <= m; i++) {
    let prevDiag = row[0];
    row[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = row[j];
      if (aChars[i - 1] === bChars[j - 1]) {
        row[j] = prevDiag;
      } else {
        row[j] = Math.min(prevDiag + 1, row[j] + 1, row[j - 1] + 1);
      }
      prevDiag = temp;
    }
  }
  return row[n];
};

/**
 * Compares what the user typed to the target word, character by character
 * at each shared position (not a full edit-distance alignment - typing a
 * single extra/missing character this way shows every later character as
 * wrong, same as most typing-trainer UIs), plus counts extra/missing
 * length. `accuracy` is a simple 0..1 fraction, honestly approximate for
 * anything beyond a plain substitution.
 */
export const compareTyped = (target, typed) => {
  const targetChars = Array.from(target);
  const typedChars = Array.from(typed);
  const length = Math.max(targetChars.length, typedChars.length, 1);
  let correct = 0;
  const perChar = [];
  for (let i = 0; i < Math.max(targetChars.length, typedChars.length); i++) {
    const expected = targetChars[i];
    const actual = typedChars[i];
    const isCorrect = expected !== undefined && actual !== undefined && expected === actual;
    if (isCorrect) correct += 1;
    perChar.push({ expected, actual, correct: isCorrect });
  }
  return {
    accuracy: correct / length,
    correctChars: correct,
    totalChars: targetChars.length,
    typedChars: typedChars.length,
    perChar,
  };
};

/**
 * Full score for one typing attempt: accuracy (see `compareTyped`) plus
 * speed derived from `elapsedMs` (time from first keystroke to submit).
 * Speed is informational only and never affects `accuracy`.
 */
export const scoreTyping = (target, typed, elapsedMs) => {
  const { accuracy, correctChars, totalChars, typedChars } = compareTyped(target, typed);
  const charCount = Array.from(typed).length;
  // A paste (or a near-instant fill) can report elapsedMs near 0, which would
  // otherwise divide by almost nothing and show an impossible speed like
  // "120000 characters/min". Floor elapsed time at a generous 40ms/character
  // (1500 cpm, well above any real typing speed) so speed stats stay honest
  // rather than reporting a number nobody could actually type at.
  const minPlausibleMs = Math.max(charCount * 40, 50);
  const minutes = Math.max(elapsedMs, minPlausibleMs) / 60000;
  const cpm = Math.round(charCount / minutes);
  // Persian has no universal "words" unit shorter than a whole word for a
  // short drill, so wpm here just divides CPM by a conventional 5, the same
  // convention Latin-script typing tests use.
  const wpm = Math.round(cpm / 5);
  return {
    accuracy,
    correctChars,
    totalChars,
    typedChars,
    exact: typed === target,
    cpm,
    wpm,
  };
};
