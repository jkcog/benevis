import { useRef, useEffect, useCallback } from 'react';

export const CANVAS_SIZE = 280;

/**
 * A plain canvas: draws the real Persian glyph(s) for `referenceText` as a
 * faint guide (using the browser's own font shaping, so it looks correct),
 * then lets the user draw strokes over it with mouse/touch/pen. The parent
 * owns `strokes` (an array of point arrays) so it can read them for
 * scoring and clear them between words.
 */
export const HandwritingCanvas = ({ referenceText, strokes, onStrokesChange }) => {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    // jsdom (used by the test suite) doesn't implement canvas 2D context.
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${Math.round(CANVAS_SIZE * 0.45)}px "Noto Naskh Arabic", "Vazirmatn", sans-serif`;
    ctx.fillStyle = '#cfc6ae';
    ctx.fillText(referenceText, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + CANVAS_SIZE * 0.03);
    ctx.restore();

    ctx.strokeStyle = '#1f5b61';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of strokes) {
      if (stroke.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i++) ctx.lineTo(stroke[i].x, stroke[i].y);
      ctx.stroke();
    }
  }, [referenceText, strokes]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  const pointFromEvent = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    canvasRef.current.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    onStrokesChange([...strokes, [pointFromEvent(e)]]);
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const point = pointFromEvent(e);
    const next = strokes.slice();
    next[next.length - 1] = [...next[next.length - 1], point];
    onStrokesChange(next);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      className="handwriting-canvas"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      role="img"
      aria-label={`Drawing area - trace ${referenceText}`}
    />
  );
};
