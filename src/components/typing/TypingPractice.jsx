import { useState, useMemo, useCallback, useRef } from 'react';
import { OnScreenKeyboard } from './OnScreenKeyboard';
import { scoreTyping } from './typingScoring';
import { getTypingWords } from '../../wordSource';
import { recordAttempt, getItemProgress } from '../../progress';

export const TypingPractice = () => {
  const words = useMemo(() => getTypingWords(), []);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState(null);
  const startRef = useRef(null);

  const item = words[index];
  const progressId = `type:${item.id}`;
  const progress = getItemProgress(progressId);

  const noteFirstKeystroke = () => {
    if (startRef.current === null) startRef.current = Date.now();
  };

  const handleChange = (e) => {
    noteFirstKeystroke();
    setTyped(e.target.value);
  };

  const appendChar = (ch) => {
    noteFirstKeystroke();
    setTyped((t) => t + ch);
  };

  const backspace = () => setTyped((t) => t.slice(0, -1));
  const space = () => appendChar(' ');

  const check = useCallback(() => {
    const elapsed = startRef.current ? Date.now() - startRef.current : 0;
    const scored = scoreTyping(item.text, typed, elapsed);
    setResult(scored);
    recordAttempt(progressId, scored.accuracy);
  }, [item, typed, progressId]);

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % words.length);
    setTyped('');
    setResult(null);
    startRef.current = null;
  }, [words.length]);

  const clear = () => {
    setTyped('');
    setResult(null);
    startRef.current = null;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      check();
    }
  };

  return (
    <div className="practice-panel">
      <p className="mode-intro">
        Type the word shown below. Use your own keyboard if it has a Persian input method, or the
        on-screen keyboard beneath - it mirrors the standard Persian layout.
      </p>

      <div className="practice-prompt">
        <span className="practice-kind">Type this word</span>
        <h2 className="practice-target" dir="rtl" lang="fa">
          {item.text}
        </h2>
        {item.gloss && (
          <p className="practice-gloss">
            "{item.gloss}"{item.canonical ? ` · ${item.canonical}` : ''}
          </p>
        )}
      </div>

      <input
        className="typing-input"
        dir="rtl"
        lang="fa"
        value={typed}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="بنویسید…"
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
        aria-label="Type the Persian word shown above"
      />

      <div className="practice-actions">
        <button type="button" onClick={clear}>
          Clear
        </button>
        <button type="button" onClick={check} disabled={typed.length === 0}>
          Check
        </button>
        <button type="button" onClick={next}>
          Next
        </button>
      </div>

      {result && (
        <div className="practice-result" role="status">
          <p className="score-line">
            Accuracy: {Math.round(result.accuracy * 100)}%{result.exact ? ' · Exact match' : ''}
          </p>
          <p className="speed-line">
            {result.cpm} characters/min · ~{result.wpm} words/min
          </p>
        </div>
      )}

      <p className="practice-progress">
        Attempts: {progress.attempts} · Best: {Math.round(progress.bestScore * 100)}%
        {progress.mastered ? ' · Mastered' : ''}
      </p>

      <OnScreenKeyboard onKeyPress={appendChar} onBackspace={backspace} onSpace={space} />
    </div>
  );
};
