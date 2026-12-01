// Honest, simple scoring for the handwriting mode.
//
// This is deliberately NOT handwriting recognition / OCR. It never tries to
// identify what letter was drawn. It only compares a drawn stroke to a
// hand-authored reference stroke for the letter/word the user was *asked*
// to draw, using plain geometry: where the stroke starts and ends, how its
// bounding box is shaped, and a coarse resampled-point comparison of the
// overall path. See the README's "Limits" section.

/** Bounding box of a list of {x, y} points. */
export const boundingBox = (points) => {
  if (!points || points.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
};

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Total arc length of a polyline. */
export const pathLength = (points) => {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += dist(points[i - 1], points[i]);
  return total;
};

/**
 * Resamples a polyline to exactly `count` points, evenly spaced by arc
 * length. Degenerate paths (0 or 1 point, or zero length) resample to a
 * repeated single point rather than throwing.
 */
export const resamplePath = (points, count) => {
  if (!points || points.length === 0) {
    return Array.from({ length: count }, () => ({ x: 0, y: 0 }));
  }
  if (points.length === 1 || pathLength(points) === 0) {
    const p = points[0];
    return Array.from({ length: count }, () => ({ x: p.x, y: p.y }));
  }

  const total = pathLength(points);
  const step = total / (count - 1);
  const result = [points[0]];
  let segIndex = 1;
  let segStart = points[0];
  let segStartDist = 0;

  for (let i = 1; i < count - 1; i++) {
    const targetDist = step * i;
    while (
      segIndex < points.length - 1 &&
      segStartDist + dist(segStart, points[segIndex]) < targetDist
    ) {
      segStartDist += dist(segStart, points[segIndex]);
      segStart = points[segIndex];
      segIndex += 1;
    }
    const segEnd = points[segIndex];
    const segLen = dist(segStart, segEnd);
    const t = segLen === 0 ? 0 : (targetDist - segStartDist) / segLen;
    result.push({
      x: segStart.x + (segEnd.x - segStart.x) * t,
      y: segStart.y + (segEnd.y - segStart.y) * t,
    });
  }

  result.push(points[points.length - 1]);
  return result;
};

/** Scales/translates points into the unit square [0,1]x[0,1], preserving aspect ratio. */
const normalizeIntoUnitSquare = (points) => {
  const box = boundingBox(points);
  const scale = Math.max(box.width, box.height) || 1;
  const cx = box.minX + box.width / 2;
  const cy = box.minY + box.height / 2;
  return points.map((p) => ({
    x: (p.x - cx) / scale + 0.5,
    y: (p.y - cy) / scale + 0.5,
  }));
};

const clamp01 = (n) => Math.max(0, Math.min(1, n));

/**
 * Compares a user-drawn stroke (array of {x, y} points, in any coordinate
 * space) against a reference stroke in the same coordinate space, and
 * returns sub-scores plus an overall score, all in [0, 1].
 *
 *  - bboxScore: how close the drawn bounding box's aspect ratio is to the
 *    reference's (a tall narrow scribble scores low against a wide flat
 *    letter, regardless of exact shape).
 *  - startScore / endScore: how close the first/last drawn point lands to
 *    the reference's first/last point, once both strokes are normalized
 *    into the same unit square (so position, not absolute size, matters).
 *  - shapeScore: both strokes are resampled to the same number of evenly
 *    spaced points and compared point-by-point after normalizing; this is
 *    a coarse "does the overall path travel through similar places"
 *    check, not a stroke-order or feature match.
 */
export const scoreStroke = (userPoints, referencePoints, { samples = 16 } = {}) => {
  if (!userPoints || userPoints.length === 0 || !referencePoints || referencePoints.length === 0) {
    return { score: 0, bboxScore: 0, startScore: 0, endScore: 0, shapeScore: 0 };
  }

  const userBox = boundingBox(userPoints);
  const refBox = boundingBox(referencePoints);
  const userAspect = userBox.width / (userBox.height || 1e-6);
  const refAspect = refBox.width / (refBox.height || 1e-6);
  const aspectDiff = Math.abs(Math.log((userAspect || 1e-6) / (refAspect || 1e-6)));
  const bboxScore = clamp01(1 - aspectDiff / 2);

  const userNorm = normalizeIntoUnitSquare(userPoints);
  const refNorm = normalizeIntoUnitSquare(referencePoints);

  const maxDist = Math.SQRT2; // farthest two points can be apart in the unit square
  const startScore = clamp01(1 - dist(userNorm[0], refNorm[0]) / maxDist);
  const endScore = clamp01(
    1 - dist(userNorm[userNorm.length - 1], refNorm[refNorm.length - 1]) / maxDist,
  );

  const userSampled = resamplePath(userNorm, samples);
  const refSampled = resamplePath(refNorm, samples);
  let sumDist = 0;
  for (let i = 0; i < samples; i++) sumDist += dist(userSampled[i], refSampled[i]);
  const avgDist = sumDist / samples;
  const shapeScore = clamp01(1 - avgDist / maxDist);

  const score = clamp01(0.2 * bboxScore + 0.2 * startScore + 0.2 * endScore + 0.4 * shapeScore);

  return { score, bboxScore, startScore, endScore, shapeScore };
};
