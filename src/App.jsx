import { useState } from 'react';
import './App.css';
import { Type } from './components/Type';
import { Write } from './components/Write';
import { LETTERS } from './letters';
import { loadProgress, recordAttempt } from './progress';
import { TO_TYPE, TO_WRITE } from './words';

const MODES = {
  letters: { label: 'Letters', items: LETTERS, key: 'write', View: Write },
  words: { label: 'Words', items: TO_WRITE, key: 'write', View: Write },
  keyboard: { label: 'Keyboard', items: TO_TYPE, key: 'type', View: Type },
};

export default function App() {
  const [mode, setMode] = useState('letters');
  const [saved, setSaved] = useState(loadProgress);
  // Where each mode is up to. It starts at the first one not yet known.
  const [at, setAt] = useState(() => Object.fromEntries(Object.entries(MODES).map(([name, { items, key }]) =>
    [name, Math.max(0, items.findIndex((item) => !saved[`${key}:${item.id}`]?.mastered))])));
  const [turn, setTurn] = useState(0);

  const { items, key, View } = MODES[mode];
  const known = (item) => Boolean(saved[`${key}:${item.id}`]?.mastered);
  const index = at[mode];
  const item = items[index];

  const next = () => {
    const after = [...items.keys()].map((n) => (index + 1 + n) % items.length);
    setAt({ ...at, [mode]: after.find((n) => !known(items[n])) ?? after[0] });
    setTurn(turn + 1);
  };

  return (
    <div className="app">
      <header>
        <p className="name">benevis</p>
        <nav aria-label="What to practise">
          {Object.entries(MODES).map(([name, { label }]) => (
            <button key={name} type="button" className={`tab${mode === name ? ' on' : ''}`} aria-pressed={mode === name} onClick={() => setMode(name)}>
              {label}
            </button>
          ))}
        </nav>
      </header>
      <main>
        <View key={`${item.id}${turn}`} item={item} onNext={next} onResult={(score) => setSaved(recordAttempt(`${key}:${item.id}`, score))} />
      </main>
      <footer>
        <p>
          {items.filter(known).length} of {items.length} {mode === 'letters' ? 'letters' : 'words'} known.
          {item.lesson ? ` This one is from lesson ${item.lesson} of ` : ' '}
          {item.lesson ? <a href="https://jkcog.github.io/harf-bezan/">Harf Bezan</a> : null}
          {item.lesson ? '.' : ''}
        </p>
        <a href="https://jkcog.github.io/persian-resources/">More free Persian tools</a>
      </footer>
    </div>
  );
}
