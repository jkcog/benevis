import { describe, expect, it } from 'vitest';
import { advice, distances, mark, markFree, paint, piecesOf } from './ink';

const W = 120;
const H = 100;
// A bar with a dot under it: roughly ب.
const bar = [{ x: 100, y: 40 }, { x: 20, y: 40 }];
const dot = [{ x: 60, y: 75 }];
const letters = paint([bar, dot], 6, W, H);
const check = (strokes) => mark(letters, paint(strokes, 6, W, H), W, H, 5, 70);

describe('marking', () => {
  it('passes a careful trace', () => {
    const wobbly = bar.map((p, i) => ({ x: p.x, y: p.y + (i ? 3 : -2) }));
    expect(check([wobbly, dot])).toMatchObject({ right: true, missing: 0 });
  });

  it('notices a missing dot, however good the rest is', () => {
    const result = check([bar]);
    expect(result).toMatchObject({ right: false, missing: 1 });
    expect(result.score).toBeLessThan(0.85);
    expect(advice(result)).toMatch(/dot or a mark is missing/);
  });

  it('notices a dot that should not be there', () => {
    const result = check([bar, dot, [{ x: 60, y: 10 }]]);
    expect(result).toMatchObject({ right: false, extra: 1 });
    expect(advice(result)).toMatch(/too many/);
  });

  it('accepts two dots written as a dash, but not as one dot', () => {
    const two = paint([bar, [{ x: 50, y: 75 }], [{ x: 68, y: 75 }]], 6, W, H);
    const dash = paint([bar, [{ x: 50, y: 75 }, { x: 68, y: 75 }]], 4, W, H);
    const one = paint([bar, [{ x: 59, y: 75 }]], 4, W, H);
    expect(mark(two, dash, W, H, 5, 70).right).toBe(true);
    expect(mark(two, one, W, H, 5, 70)).toMatchObject({ right: false, missing: 1 });
  });

  it('does not pass a line that runs well past the letter', () => {
    const result = check([[{ x: 118, y: 40 }, { x: 2, y: 40 }, { x: 2, y: 5 }], dot]);
    expect(result.right).toBe(false);
    expect(advice(result)).toMatch(/outside/);
  });

  it('does not pass scribbling over everything', () => {
    const scribble = Array.from({ length: 20 }, (_, i) => [{ x: 0, y: i * 5 }, { x: 119, y: i * 5 }]);
    expect(check(scribble).right).toBe(false);
  });

  it('asks for more when little is drawn', () => {
    expect(advice(check([[{ x: 100, y: 40 }, { x: 85, y: 40 }]]))).toMatch(/Keep going/);
  });
});

describe('writing without a guide', () => {
  it('accepts the right shape at another size and place', () => {
    const small = [bar, dot].map((s) => s.map((p) => ({ x: p.x / 2 + 3, y: p.y / 2 + 40 })));
    expect(markFree(small, letters, W, H, 12, 70).right).toBe(true);
    expect(markFree(small.slice(0, 1), letters, W, H, 12, 70)).toMatchObject({ right: false, missing: 1 });
  });
});

describe('pictures', () => {
  it('finds the body and the dot as two pieces, body first', () => {
    const found = piecesOf(letters, W, H);
    expect(found).toHaveLength(2);
    expect(found[0].length).toBeGreaterThan(found[1].length);
  });

  it('measures distance to the nearest ink', () => {
    const d = distances(Uint8Array.from([1, 0, 0, 0]), 4, 1);
    expect([...d]).toEqual([0, 1, 2, 3]);
  });
});
