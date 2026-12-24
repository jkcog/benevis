# Benevis · بنویس

Write Persian by hand, then type it. "Benevis" means "write!".

**[Try it live](https://jkcog.github.io/benevis/)**

<p>
  <img src="screenshots/trace.png" width="32%" alt="The letter be in grey, traced in red, with the message: Nearly. A dot is missing.">
  <img src="screenshots/word.png" width="32%" alt="The word mīkhām ready to trace">
  <img src="screenshots/keyboard.png" width="32%" alt="The word mīkhām being typed, with the next key marked on a Persian keyboard">
</p>

- **Letters:** all 33, in families that share a shape.
- **Words:** in the order [Harf Bezan](https://jkcog.github.io/harf-bezan/) teaches them, so you write what you can already say.
- **Keyboard:** the standard Persian layout. The next key is marked until you hide it.
- **From memory:** hide the letters and write at any size.

## How handwriting is marked
The word is drawn with the same font you see, so joins and dots are exact for every word. Your ink is then compared with it (`src/ink.js`):

- how much of the letters you covered,
- how much of your line is outside them,
- whether any dot or mark is missing, or extra. Two dots written as a dash and three as a hat are fine.

Writing from memory is marked more loosely, because nobody's proportions match the font. The real letters appear underneath, so any difference is easy to see.

It doesn't check the direction or order of your strokes, and it isn't handwriting recognition: it only knows the word it asked for.

## Run it locally
```
npm install
npm run dev
npm run test:ci
npm run lint
npm run build
```

## Layout
- `src/ink.js`: marking. No browser needed, so the tests use small drawn pictures.
- `src/keyboard.js`: the layout, and following along as someone types.
- `src/letters.js`, `src/words.js`: what there is to write. Words come from [persian-core](https://github.com/jkcog/persian-core).
- `src/progress.js`: saved as `benevis_progress`, `{ [itemId]: { attempts, bestScore, mastered } }`. The hub page reads this, so keep the shape.
- `src/look.css`: the look shared by all the tools. Keep it the same in each repo.
- The Listen button plays recordings from [persian-resources](https://github.com/jkcog/persian-resources), which is on the same site.
