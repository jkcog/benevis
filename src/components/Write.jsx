import { useCallback, useEffect, useRef, useState } from 'react';
import { advice, fit, mark, paint } from '../ink';
import { Prompt } from './Prompt';

const W = 720;
const H = 540;
const FONT = (size) => `900 ${size}px Vazirmatn`;

/** Draws the word as large as fits, in the middle of the page. */
function drawWord(ctx, text) {
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = FONT(100);
  const m = ctx.measureText(text);
  const wide = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const size = Math.min(100 * Math.min((W * 0.86) / wide, (H * 0.8) / tall), 460);
  ctx.font = FONT(size);
  const fitted = ctx.measureText(text);
  const x = W / 2 + (fitted.actualBoundingBoxLeft - fitted.actualBoundingBoxRight) / 2;
  const y = H / 2 + (fitted.actualBoundingBoxAscent - fitted.actualBoundingBoxDescent) / 2;
  ctx.fillText(text, x, y);
  return size;
}

const pictureOf = (text) => {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const size = drawWord(ctx, text);
  const { data } = ctx.getImageData(0, 0, W, H);
  return { size, letters: Uint8Array.from({ length: W * H }, (_, i) => (data[i * 4 + 3] > 127 ? 1 : 0)) };
};

// The thickness of a stroke in this font, as a share of its size.
const penFor = (size) => Math.max(9, size * 0.075);

export const Write = ({ item, onResult, onNext }) => {
  const ref = useRef(null);
  const drawing = useRef(false);
  const [strokes, setStrokes] = useState([]);
  const [result, setResult] = useState(null);
  const [guide, setGuide] = useState(true);
  const [ready, setReady] = useState(false);
  const showGuide = guide || Boolean(result);

  useEffect(() => {
    let on = true;
    Promise.resolve(document.fonts?.load(FONT(100), item.text)).finally(() => { if (on) setReady(true); });
    return () => { on = false; };
  }, [item.text]);

  const draw = useCallback(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    // A canvas can't read light-dark(), so let the browser work each one out.
    const colour = (name) => {
      ref.current.style.color = `var(${name})`;
      return getComputedStyle(ref.current).color;
    };
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = colour('--paper-letter');
    ctx.globalAlpha = showGuide ? 1 : 0;
    const size = drawWord(ctx, item.text);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = result ? colour(result.right ? '--link' : '--neg') : colour('--ink');
    ctx.lineWidth = penFor(size) * 1.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of strokes) {
      ctx.beginPath();
      stroke.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      if (stroke.length === 1) ctx.lineTo(stroke[0].x + 0.1, stroke[0].y);
      ctx.stroke();
    }
  }, [strokes, result, item.text, showGuide]);

  useEffect(() => { if (ready) draw(); }, [draw, ready]);
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    query?.addEventListener?.('change', draw);
    return () => query?.removeEventListener?.('change', draw);
  }, [draw]);

  const at = (e) => {
    const r = ref.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const down = (e) => {
    e.preventDefault();
    if (result) return;
    ref.current.setPointerCapture?.(e.pointerId);
    drawing.current = true;
    const point = at(e);
    setStrokes((s) => [...s, [point]]);
  };
  const move = (e) => {
    if (!drawing.current) return;
    e.preventDefault();
    const points = (e.nativeEvent.getCoalescedEvents?.() ?? [e]).map(at);
    setStrokes((s) => [...s.slice(0, -1), [...s.at(-1), ...points]]);
  };
  const up = () => { drawing.current = false; };

  const check = () => {
    const { size, letters } = pictureOf(item.text);
    const pen = penFor(size);
    const placed = guide ? strokes : fit(strokes, letters, W, pen / 2);
    const now = mark(letters, paint(placed, pen / 2, W, H), W, H, guide ? pen * 0.75 : pen * 1.3);
    setResult(now);
    onResult(now.score);
  };
  const again = () => { setStrokes([]); setResult(null); };

  return (
    <>
      <Prompt item={item} />
      <canvas
        ref={ref} width={W} height={H} className="page"
        role="img" aria-label={`Writing area for ${item.text}`}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      />
      <p className="advice" role="status">
        {result ? advice(result) : guide ? 'Go over the shape with one finger, from right to left. Dots go on last.' : 'Write it from memory, any size you like.'}
      </p>
      <div className="actions">
        {result ? (
          <>
            <button type="button" className={result.right ? 'plain' : 'primary'} onClick={again}>Again</button>
            <button type="button" className={result.right ? 'primary' : 'plain'} onClick={onNext}>Next</button>
          </>
        ) : (
          <>
            <button type="button" className="plain" onClick={() => setStrokes((s) => s.slice(0, -1))} disabled={!strokes.length}>Undo</button>
            <button type="button" className="primary" onClick={check} disabled={!strokes.length}>Check</button>
          </>
        )}
      </div>
      <p className="row">
        <button type="button" className="text" onClick={() => { setGuide(!guide); again(); }}>{guide ? 'Hide the letters' : 'Show the letters'}</button>
        <button type="button" className="text" onClick={onNext}>Skip</button>
      </p>
    </>
  );
};
