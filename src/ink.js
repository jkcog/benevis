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
  const start = { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity };
  return points.reduce((x, p) => ({ l: Math.min(x.l, p.x), t: Math.min(x.t, p.y), r: Math.max(x.r, p.x), b: Math.max(x.b, p.y) }), start);
};

/**
 * Moves and resizes strokes to sit over the letters, for writing without a
 * guide. It lines up the bodies and leaves out the dots, so an extra dot can't
 * squash the rest to make itself fit.
 */
export function fit(strokes, letters, w, radius, em) {
  const pixels = piecesOf(letters, w, letters.length / w).filter((p) => { const x = boxOf(p, w); return Math.max(wide(x), tall(x)) >= 0.26 * em; });
  const t = pixels.map((p) => boxOf(p, w)).reduce(join);
  const all = box(strokes.flat());
  const big = strokes.filter((s) => { const x = box(s); return Math.max(wide(x), tall(x)) >= 0.3 * Math.max(tall(all), 0.3 * wide(all)); });
  const s = box((big.length ? big : strokes).flat());
  const scale = Math.max(wide(t) - radius * 2, tall(t) - radius * 2, 1) / Math.max(wide(s), tall(s), 1);
  const dx = (t.l + t.r) / 2 - ((s.l + s.r) / 2) * scale;
  const dy = (t.t + t.b) / 2 - ((s.t + s.b) / 2) * scale;
  return strokes.map((stroke) => stroke.map((p) => ({ x: p.x * scale + dx, y: p.y * scale + dy })));
}

const boxOf = (pixels, w) => {
  let [l, t, r, b] = [Infinity, Infinity, 0, 0];
  for (const i of pixels) {
    const x = i % w;
    const y = Math.floor(i / w);
    l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y);
  }
  return { l, t, r, b };
};
const join = (a, b) => ({ l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) });
const wide = (x) => x.r - x.l;
const tall = (x) => x.b - x.t;
const apart = (a, b) => Math.hypot((a.l + a.r - b.l - b.r) / 2, (a.t + a.b - b.t - b.b) / 2);

/**
 * Checks the dots. People often write two dots as a dash and three as a hat, so
 * this compares the size of each group of dots, not how many separate marks
 * there are. `em` is the size of the letters.
 */
function checkDots(pieces, inkPieces, onBody, w, em) {
  const groups = [];
  for (const box of pieces.map((p) => boxOf(p, w)).filter((b) => Math.max(wide(b), tall(b)) < 0.26 * em)) {
    const near = groups.find((g) => apart(g.box, box) < 0.36 * em);
    if (near) { near.box = join(near.box, box); near.count += 1; } else groups.push({ box, count: 1 });
  }

  let extra = 0;
  let bodies = 0;
  for (const piece of inkPieces) {
    const box = boxOf(piece, w);
    const small = Math.max(wide(box), tall(box)) < 0.45 * em;
    if (!small || piece.filter(onBody).length > piece.length / 2) { bodies += 1; continue; }
    const [group] = groups.filter((g) => apart(g.box, box) < 0.45 * em).sort((a, b) => apart(a.box, box) - apart(b.box, box));
    if (group) group.ink = group.ink ? join(group.ink, box) : box;
    else extra += 1;
  }

  // More separate lines than the word has: a second bar on ک, for example.
  const expected = pieces.length - groups.reduce((n, g) => n + g.count, 0);
  if (bodies > expected) extra += 1;

  let missing = 0;
  for (const { box, count, ink } of groups) {
    if (!ink) missing += count;
    else if (count > 1 && (wide(ink) < 0.55 * wide(box) || tall(ink) < 0.45 * tall(box))) missing += 1;
    else if (wide(ink) > Math.max(1.4 * wide(box), 0.235 * em) || tall(ink) > Math.max(1.4 * tall(box), 0.235 * em)) extra += 1;
  }
  return { missing, extra };
}

/**
 * Compares ink with letters. `loose` is how far off, in pixels, still counts,
 * and `em` is the size of the letters. Returns how much of the letters was
 * covered, how much ink strayed, and how many dots are missing or extra.
 */
export function mark(letters, ink, w, h, loose, em) {
  const toInk = distances(ink, w, h);
  const toLetters = distances(letters, w, h);
  const pieces = piecesOf(letters, w, h);
  const span = (p) => { const b = boxOf(p, w); return Math.max(wide(b), tall(b)); };
  const isDot = (p) => span(p) < 0.26 * em;

  const body = new Uint8Array(letters);
  pieces.filter(isDot).flat().forEach((i) => { body[i] = 0; });
  const toBody = distances(body, w, h);
  const { missing, extra } = checkDots(pieces, piecesOf(ink, w, h), (i) => toBody[i] <= loose * 0.6, w, em);
  // Marks that aren't dots: the hat of آ, and the second bar of گ.
  const lost = pieces.slice(1).filter((p) => !isDot(p) && p.filter((i) => toInk[i] <= loose * 0.6).length < p.length / 2).length;

  let drawn = 0;
  let strayed = 0;
  ink.forEach((v, i) => {
    if (!v) return;
    drawn += 1;
    if (toLetters[i] > loose) strayed += 1;
  });
  let size = 0;
  let covered = 0;
  body.forEach((v, i) => {
    if (!v) return;
    size += 1;
    if (toInk[i] <= loose) covered += 1;
  });

  const result = {
    covered: size ? covered / size : 0,
    strayed: drawn ? strayed / drawn : 0,
    missing: missing + lost,
    extra,
  };
  const right = result.covered >= 0.85 && result.strayed <= 0.12 && !result.missing && !extra;
  const score = Math.max(0, result.covered - result.strayed);
  return { ...result, right, score: right ? Math.max(score, 0.85) : Math.min(score, 0.84) };
}

/**
 * Marks writing done without a guide. Nobody's proportions are the font's, so
 * this tries a few sizes and places and keeps the kindest.
 */
export function markFree(strokes, letters, w, h, pen, em) {
  const start = fit(strokes, letters, w, pen / 2, em);
  const middle = box(start.flat());
  const [cx, cy] = [(middle.l + middle.r) / 2, (middle.t + middle.b) / 2];
  const attempt = ({ scale, dx, dy }) => {
    const moved = start.map((s) => s.map((p) => ({ x: cx + (p.x - cx) * scale + dx, y: cy + (p.y - cy) * scale + dy })));
    const result = mark(letters, paint(moved, pen / 2, w, h), w, h, pen * 1.3, em);
    return { result, at: { scale, dx, dy }, worth: Number(result.right) * 10 + result.score - (result.missing + result.extra) * 0.1 };
  };
  const best = (tries) => tries.reduce((a, b) => (b.worth > a.worth ? b : a));
  let found = best([1, 0.92, 1.08].map((scale) => attempt({ scale, dx: 0, dy: 0 })));
  const step = pen * 0.5;
  for (const [dx, dy] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
    if (found.result.right) break;
    found = best([found, attempt({ ...found.at, dx, dy })]);
  }
  return found.result;
}

/** One plain sentence about what to do next. */
export function advice({ right, covered, strayed, missing, extra }) {
  if (right) return 'That’s it.';
  if (covered < 0.4) return 'Keep going. Most of it is still to write.';
  if (missing) return missing === 1 ? 'Nearly. A dot or a mark is missing.' : `Nearly. ${missing} dots or marks are missing.`;
  if (extra) return 'Nearly. There’s a dot or a mark too many.';
  if (strayed > 0.12) return covered >= 0.85 ? 'All there, but some of your line is outside the letters.' : 'Stay closer to the shape.';
  return 'Nearly. Part of the line is missing.';
}
