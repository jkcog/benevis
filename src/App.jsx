import { useState } from 'react';
import './App.css';
import { HandwritingPractice } from './components/handwriting/HandwritingPractice';
import { TypingPractice } from './components/typing/TypingPractice';

export default function App() {
  const [mode, setMode] = useState('write');

  return (
    <div className="app-shell">
      <a className="hub-link" href="https://jkcog.github.io/persian-resources/">
        ← Persian Learning Center
      </a>
      <header className="app-header">
        <h1>
          <span className="latin">Benevis</span> <span className="fa">بنویس</span>
        </h1>
        <p className="app-subtitle">Produce Persian script by hand, and on a keyboard.</p>
      </header>

      <nav className="mode-switcher" role="tablist" aria-label="Practice mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'write'}
          className={mode === 'write' ? 'active' : ''}
          onClick={() => setMode('write')}
        >
          Handwriting
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'type'}
          className={mode === 'type' ? 'active' : ''}
          onClick={() => setMode('type')}
        >
          Typing
        </button>
      </nav>

      <main>{mode === 'write' ? <HandwritingPractice /> : <TypingPractice />}</main>

      <footer className="app-footer">
        <p>
          Words come from{' '}
          <a href="https://github.com/jkcog/persian-core" target="_blank" rel="noreferrer">
            persian-core
          </a>
          &apos;s shared lexicon. For letter <em>recognition</em> (placing dots on pre-drawn
          skeletons), see{' '}
          <a href="https://jkcog.github.io/noghteh/" target="_blank" rel="noreferrer">
            noghteh
          </a>
          - benevis is its production-side complement.
        </p>
      </footer>
    </div>
  );
}
