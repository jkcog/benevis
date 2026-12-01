import { describe, it, expect } from 'vitest';
import { boundingBox, pathLength, resamplePath, scoreStroke } from './strokeScoring';

describe('boundingBox', () => {
  it('returns a zero box for an empty list', () => {
    expect(boundingBox([])).toEqual({ minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 });
  });

  it('computes min/max/width/height', () => {
    const box = boundingBox([{ x: 1, y: 5 }, { x: 4, y: 2 }, { x: -1, y: 3 }]);
    expect(box).toEqual({ minX: -1, minY: 2, maxX: 4, maxY: 5, width: 5, height: 3 });
  });
});

describe('pathLength', () => {
  it('is 0 for a single point', () => {
    expect(pathLength([{ x: 0, y: 0 }])).toBe(0);
  });

  it('sums segment lengths', () => {
    const points = [{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 4 }];
    expect(pathLength(points)).toBe(7);
  });
});

describe('resamplePath', () => {
  it('repeats the single point for a degenerate path', () => {
    const result = resamplePath([{ x: 2, y: 2 }], 5);
    expect(result).toHaveLength(5);
    expect(result.every((p) => p.x === 2 && p.y === 2)).toBe(true);
  });

  it('keeps the first and last point fixed', () => {
    const points = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
    const result = resamplePath(points, 4);
    expect(result[0]).toEqual({ x: 0, y: 0 });
    expect(result[3]).toEqual({ x: 10, y: 0 });
  });

  it('spaces points evenly along a straight line', () => {
    const points = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
    const result = resamplePath(points, 5);
    expect(result.map((p) => p.x)).toEqual([0, 2.5, 5, 7.5, 10]);
  });

  it('respects existing bends rather than cutting corners', () => {
    const points = [{ x: 0, y: 0 }, { x: 0, y: 10 }, { x: 10, y: 10 }];
    const result = resamplePath(points, 3);
    // Total length 20, middle sample at length 10 = the corner itself.
    expect(result[1]).toEqual({ x: 0, y: 10 });
  });
});

describe('scoreStroke', () => {
  it('scores an empty stroke as 0', () => {
    expect(scoreStroke([], [{ x: 0, y: 0 }]).score).toBe(0);
    expect(scoreStroke([{ x: 0, y: 0 }], []).score).toBe(0);
  });

  it('gives a near-perfect score to a stroke identical to the reference', () => {
    const reference = [{ x: 0, y: 0 }, { x: 5, y: 10 }, { x: 10, y: 0 }];
    const result = scoreStroke(reference, reference);
    expect(result.score).toBeGreaterThan(0.99);
    expect(result.bboxScore).toBeCloseTo(1, 5);
    expect(result.startScore).toBeCloseTo(1, 5);
    expect(result.endScore).toBeCloseTo(1, 5);
    expect(result.shapeScore).toBeCloseTo(1, 5);
  });

  it('is invariant to uniform translation and scale of the same shape', () => {
    const reference = [{ x: 0, y: 0 }, { x: 5, y: 10 }, { x: 10, y: 0 }];
    const shifted = reference.map((p) => ({ x: p.x * 2 + 100, y: p.y * 2 + 50 }));
    const result = scoreStroke(shifted, reference);
    expect(result.score).toBeGreaterThan(0.99);
  });

  it('scores a reversed-direction copy of the same shape lower on start/end', () => {
    const reference = [{ x: 0, y: 0 }, { x: 5, y: 10 }, { x: 10, y: 0 }];
    const reversed = [...reference].reverse();
    const result = scoreStroke(reversed, reference);
    expect(result.startScore).toBeLessThan(0.5);
    expect(result.endScore).toBeLessThan(0.5);
  });

  it('scores a very different shape lower than a close match', () => {
    const reference = [{ x: 0, y: 0 }, { x: 50, y: 0 }]; // a flat horizontal line
    const close = [{ x: 0, y: 2 }, { x: 50, y: -1 }];
    const farOff = [{ x: 0, y: 0 }, { x: 0, y: 50 }]; // a vertical line instead
    const closeResult = scoreStroke(close, reference);
    const farResult = scoreStroke(farOff, reference);
    expect(closeResult.score).toBeGreaterThan(farResult.score);
  });

  it('always returns scores within [0, 1]', () => {
    const reference = [{ x: 0, y: 0 }, { x: 5, y: 10 }, { x: 10, y: 0 }];
    const wild = [{ x: -500, y: 900 }, { x: 3, y: -200 }, { x: 10000, y: 1 }];
    const result = scoreStroke(wild, reference);
    for (const key of ['score', 'bboxScore', 'startScore', 'endScore', 'shapeScore']) {
      expect(result[key]).toBeGreaterThanOrEqual(0);
      expect(result[key]).toBeLessThanOrEqual(1);
    }
  });
});
