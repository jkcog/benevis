# Benevis بنویس

A Persian script **writing and typing** trainer. "Benevis" (بنویس) means "write!" -
it's the production-side complement to [noghteh](https://jkcog.github.io/noghteh/),
which teaches letter *recognition* by having you place dots on pre-drawn letter
skeletons. Benevis instead has you actually produce the script: drawing joined
cursive letters by hand, and typing Persian on a real keyboard layout.

- **Handwriting mode** - trace a letter or short word on a canvas with your
  mouse, finger or stylus, and get a simple, honest score for how closely your
  stroke matches a reference shape.
- **Typing mode** - see a word, type it using your system's Persian input
  method or the on-screen Persian keyboard, and get live accuracy and speed
  stats.

Both modes draw their letters and words from
[persian-core](https://github.com/jkcog/persian-core)'s shared ~615-entry
lexicon, the same vocabulary source used across the Persian Learning Center's
other apps.

## 🚀 Live Demo

[![Test & Deploy](https://github.com/jkcog/benevis/actions/workflows/deploy.yaml/badge.svg)](https://github.com/jkcog/benevis/actions)
<br />
<br />
**[Try benevis here](https://jkcog.github.io/benevis/)**
<br />

## Screenshots

Tracing a letter by hand, with an honest shape/start/end score:

<img src="screenshots/handwriting.png" width="420" alt="Handwriting mode: a drawn vertical stroke over the faint reference letter alef, with a 100% score breakdown shown below">

<br />

Typing a word, with the on-screen Persian keyboard as a fallback input method:

<img src="screenshots/typing-result.png" width="420" alt="Typing mode: the word behtarin typed correctly, showing 100% accuracy and speed stats, with the full on-screen Persian keyboard below">

<br />

## How to use it

| What                         | How                                                                 |
| ---------------------------- | -------------------------------------------------------------------- |
| Switch modes                 | **Handwriting** / **Typing** tabs at the top                         |
| Draw a letter or word        | Trace over the faint reference glyph on the canvas with mouse/touch/pen |
| Check your drawing           | **Check** scores your strokes against the reference; **Clear** erases; **Next** moves on |
| Type a word                  | Use your OS's Persian keyboard input, or click letters on the on-screen keyboard shown below the typing box |
| See your progress            | Attempts and best score for the current item are shown under each practice panel |

Progress is saved to your browser's local storage (`benevis_progress`) as you
go, so it's there next time you open the app - and so the wider Persian
Learning Center gateway can show it alongside your progress in the other apps.

## Limits

Read these before trusting the handwriting score as more than a rough nudge:

- **The handwriting grading is not handwriting recognition or OCR.** It never
  tries to identify what letter you drew. It compares your stroke to a small,
  hand-authored reference path for the letter/word you were asked to draw,
  using plain geometry: where your stroke starts and ends, the aspect ratio
  of its bounding box, and how a handful of resampled points along your path
  compare to the same number of points along the reference. That's it - no
  model, no training data, no claim of precision beyond that.
- Letters that only differ by their dots (ب/پ/ت/ث, ج/چ/ح/خ, and similar
  families) share the *same* reference shape, since the heuristic only judges
  the connecting base-line shape - dots are shown for reference but aren't
  scored.
- Word-level reference shapes are built by placing each letter's shape
  side by side; this is a rough approximation of how letters actually join
  in Persian cursive, not a real joining model, so grading on words is looser
  than on single letters.
- The on-screen keyboard mirrors the standard Persian (Iran) keyboard layout
  for its base (unshifted) letters, which is consistent across most
  Windows/Linux "Persian" keyboards. Its *shifted* layer is much less
  standardized across operating systems (mostly diacritics and punctuation),
  so only the handful of shifted keys that are consistent everywhere (the
  number row, and `/` → `؟`) are shown as shifted. ژ has no single agreed-on
  physical key across layouts, so it's offered as an extra on-screen button
  rather than placed somewhere it might not really be on your own keyboard.
- Typing accuracy is a simple per-position character comparison (plus a
  length penalty for extra/missing characters), not a full diff - typing one
  character too many or too few will show everything after it as "wrong",
  the same way most typing trainers work.

## Technical stack

- **Framework:** React 19 + Vite
- **Vocabulary:** [persian-core](https://github.com/jkcog/persian-core)'s
  shared lexicon (no separate word list maintained here)
- **Testing:** Vitest + React Testing Library - covering the stroke-scoring
  heuristic, the typing-accuracy scoring, progress persistence, the keyboard
  layout data, and the lexicon wrapper
- **CI/CD:** GitHub Actions - lint, test and build on every push/PR, then
  deploy `dist/` to `gh-pages` on push to `main`
- **Persistence:** `localStorage` under the `benevis_progress` key, shape
  `{ [itemId]: { attempts, bestScore, mastered } }`

## Related apps

- [**noghteh**](https://jkcog.github.io/noghteh/) - the recognition-side
  complement: place dots on pre-drawn letter skeletons to learn where dots go
  and how letters change shape by position.
- [**persian-core**](https://github.com/jkcog/persian-core) - the shared
  transliteration and lexicon library both apps read from.

## Development

```
npm install
npm run dev        # local dev server
npm run lint        # eslint
npm run test         # vitest, watch mode
npm run test:ci      # vitest, single run
npm run build        # production build to dist/
```
