// Marks handwriting by comparing the ink with the real letters.
//
// A picture is a flat array of 0s and 1s, `w` wide and `h` tall. The letters
// come from the font, so joins and dots are exactly right for every word.

/** Distance from every pixel to the nearest 1, in pixels (roughly). */
export function distances(picture, w, h) {
  const far = w + h;
  const d = Float32Array.from(picture, (v) => (v ? 0 : far));
  const look = (i, j, cost) => { if (d[j] + cost < d[i]) d[i] = d[j] + cost; };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (x) look(i, i - 1, 1);
      if (y) look(i, i - w, 1);
      if (x && y) look(i, i - w - 1, 1.41);
      if (x < w - 1 && y) look(i, i - w + 1, 1.41);
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (x < w - 1) look(i, i + 1, 1);
      if (y < h - 1) look(i, i + w, 1);
      if (x < w - 1 && y < h - 1) look(i, i + w + 1, 1.41);
      if (x && y < h - 1) look(i, i + w - 1, 1.41);
    }
  }
  return d;
}

/** Separate pieces of a picture: the body of a word, and each of its dots. */
export function piecesOf(picture, w, h) {
  const seen = new Uint8Array(picture.length);
  const found = [];
  for (let start = 0; start < picture.length; start++) {
    if (!picture[start] || seen[start]) continue;
    const pixels = [start];
    seen[start] = 1;
    for (let k = 0; k < pixels.length; k++) {
      const i = pixels[k];
      const x = i % w;
      for (const j of [x && i - 1, x < w - 1 && i + 1, i - w, i + w]) {
        if (j > 0 && j < w * h && picture[j] && !seen[j]) { seen[j] = 1; pixels.push(j); }
      }
    }
    if (pixels.length > 12) found.push(pixels);
  }
  return found.sort((a, b) => b.length - a.length);
}

/** Draws strokes (lists of points) as a picture, with a round pen. */
export function paint(strokes, radius, w, h) {
  const picture = new Uint8Array(w * h);
  const stamp = (cx, cy) => {
    for (let y = Math.max(0, Math.ceil(cy - radius)); y <= Math.min(h - 1, cy + radius); y++) {
      for (let x = Math.max(0, Math.ceil(cx - radius)); x <= Math.min(w - 1, cx + radius); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= radius * radius) picture[y * w + x] = 1;
      }
    }
  };
  for (const stroke of strokes) {
    stroke.forEach((p, n) => {
      const from = stroke[n - 1] ?? p;
      const steps = Math.max(1, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / (radius / 2)));
      for (let s = 1; s <= steps; s++) stamp(from.x + ((p.x - from.x) * s) / steps, from.y + ((p.y - from.y) * s) / steps);
    });
  }
  return picture;
}

const box = (points) => {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const [x, y, right, bottom] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  return { x, y, w: right - x, h: bottom - y };
};

/** Moves and resizes strokes to sit over the letters, for writing without a guide. */
export function fit(strokes, letters, w, radius) {
  const target = [];
  letters.forEach((v, i) => { if (v) target.push({ x: i % w, y: Math.floor(i / w) }); });
  // reduce, because spreading this many numbers overflows the stack
  const t = target.reduce((b, p) => ({ l: Math.min(b.l, p.x), t: Math.min(b.t, p.y), r: Math.max(b.r, p.x), b: Math.max(b.b, p.y) }), { l: Infinity, t: Infinity, r: 0, b: 0 });
  const s = box(strokes.flat());
  const scale = Math.max(t.r - t.l - radius * 2, t.b - t.t - radius * 2, 1) / Math.max(s.w, s.h, 1);
  const dx = (t.l + t.r) / 2 - (s.x + s.w / 2) * scale;
  const dy = (t.t + t.b) / 2 - (s.y + s.h / 2) * scale;
  return strokes.map((stroke) => stroke.map((p) => ({ x: p.x * scale + dx, y: p.y * scale + dy })));
}

/**
 * Compares ink with letters. `loose` is how far off, in pixels, still counts.
 * Returns how much of the letters was covered, how much ink strayed, and how
 * many separate pieces (dots) were left out.
 */
export function mark(letters, ink, w, h, loose) {
  const toInk = distances(ink, w, h);
  const toLetters = distances(letters, w, h);
  const reached = (i) => toInk[i] <= loose;
  const parts = piecesOf(letters, w, h).map((pixels) => pixels.filter(reached).length / pixels.length);

  let drawn = 0;
  let strayed = 0;
  ink.forEach((v, i) => {
    if (!v) return;
    drawn += 1;
    if (toLetters[i] > loose) strayed += 1;
  });
  let size = 0;
  let covered = 0;
  letters.forEach((v, i) => {
    if (!v) return;
    size += 1;
    if (reached(i)) covered += 1;
  });

  const result = {
    covered: size ? covered / size : 0,
    strayed: drawn ? strayed / drawn : 0,
    missing: parts.slice(1).filter((p) => p < 0.5).length,
  };
  const right = result.covered >= 0.85 && result.strayed <= 0.12 && !result.missing;
  const score = Math.max(0, result.covered - result.strayed);
  return { ...result, right, score: right ? Math.max(score, 0.85) : Math.min(score, 0.84) };
}

/** One plain sentence about what to do next. */
export function advice({ right, covered, strayed, missing }) {
  if (right) return 'That’s it.';
  if (covered < 0.4) return 'Keep going. Most of it is still to write.';
  if (missing) return missing === 1 ? 'Nearly. A dot is missing.' : `Nearly. ${missing} dots or marks are missing.`;
  if (strayed > 0.12) return covered >= 0.85 ? 'All there, but some of your line is outside the letters.' : 'Stay closer to the shape.';
  return 'Nearly. Part of the line is missing.';
}
