import { useState, useMemo, useCallback } from 'react';
import { HandwritingCanvas, CANVAS_SIZE } from './HandwritingCanvas';
import { scoreStroke } from './strokeScoring';
import { getReferencePath } from './letterReferencePaths';
import { getPracticeLetters, getHandwritingWords } from '../../wordSource';
import { recordAttempt, getItemProgress } from '../../progress';

export const HandwritingPractice = () => {
  const items = useMemo(() => [...getPracticeLetters(), ...getHandwritingWords()], []);
  const [index, setIndex] = useState(0);
  const [strokes, setStrokes] = useState([]);
  const [result, setResult] = useState(null);

  const item = items[index];
  const progressId = `write:${item.id}`;
  const progress = getItemProgress(progressId);

  const referencePath = useMemo(() => {
    const path = getReferencePath(item.text);
    return path.map((p) => ({ x: p.x * CANVAS_SIZE, y: p.y * CANVAS_SIZE }));
  }, [item]);

  const allPoints = useMemo(() => strokes.flat(), [strokes]);

  const handleCheck = useCallback(() => {
    const scored = scoreStroke(allPoints, referencePath);
    setResult(scored);
    recordAttempt(progressId, scored.score);
  }, [allPoints, referencePath, progressId]);

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % items.length);
    setStrokes([]);
    setResult(null);
  }, [items.length]);

  const clear = useCallback(() => {
    setStrokes([]);
    setResult(null);
  }, []);

  return (
    <div className="practice-panel">
      <p className="mode-intro">
        Trace over the faint letter, matching how it connects to a letter before or after it.
        Grading here checks the overall shape and where your stroke starts/ends against a simple
        reference - it is not handwriting recognition. See the README for details.
      </p>

      <div className="practice-prompt">
        <span className="practice-kind">{item.id.startsWith('letter:') ? 'Letter' : 'Word'}</span>
        <h2 className="practice-target" dir="rtl" lang="fa">
          {item.text}
        </h2>
        {item.gloss && (
          <p className="practice-gloss">
            "{item.gloss}"{item.canonical ? ` · ${item.canonical}` : ''}
          </p>
        )}
      </div>

      <HandwritingCanvas referenceText={item.text} strokes={strokes} onStrokesChange={setStrokes} />

      <div className="practice-actions">
        <button type="button" onClick={clear}>
          Clear
        </button>
        <button type="button" onClick={handleCheck} disabled={allPoints.length < 2}>
          Check
        </button>
        <button type="button" onClick={next}>
          Next
        </button>
      </div>

      {result && (
        <div className="practice-result" role="status">
          <p className="score-line">Score: {Math.round(result.score * 100)}%</p>
          <ul className="score-breakdown">
            <li>Shape {Math.round(result.shapeScore * 100)}%</li>
            <li>Start point {Math.round(result.startScore * 100)}%</li>
            <li>End point {Math.round(result.endScore * 100)}%</li>
            <li>Proportions {Math.round(result.bboxScore * 100)}%</li>
          </ul>
        </div>
      )}

      <p className="practice-progress">
        Attempts: {progress.attempts} · Best: {Math.round(progress.bestScore * 100)}%
        {progress.mastered ? ' · Mastered' : ''}
      </p>
    </div>
  );
};
