import { bounds, flatten, parse } from './geometry.js';

export const INK = '#231c35';

/**
 * Runs a character's drawing function and returns its marks:
 *   shape  outlined, filled form          patch  fill with no outline (bellies, spots)
 *   line   open ink stroke                dot    solid ink (eyes, noses)
 *   glint  highlight inside a dot         blush  cheek colour
 */
export function record(drawing, size = 200) {
  const marks = [];
  let m = [1, 0, 0, 1, 0, 0];
  const mul = (a, b) => [
    a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5],
  ];
  const place = (pts) => pts.map(([x, y, s]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5], !!s]);
  const add = (kind, pts, closed, fill, w) => marks.push({ kind, pts: place(pts), closed, fill, w });
  const within = (next, fn) => {
    const keep = m;
    m = mul(m, next);
    fn();
    m = keep;
  };
  const oval = (x, y, rx, ry, rot = 0) => {
    const [c, s] = [Math.cos((rot * Math.PI) / 180), Math.sin((rot * Math.PI) / 180)];
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 - 2;
      const [px, py] = [Math.cos(a) * rx, Math.sin(a) * ry];
      return [x + px * c - py * s, y + px * s + py * c];
    });
  };

  const pen = {
    // outlined forms
    o: (x, y, rx, ry, fill, rot) => add('shape', oval(x, y, rx, ry, rot), true, fill),
    b: (text, fill) => add('shape', parse(text), true, fill),
    // fills only
    po: (x, y, rx, ry, fill, rot) => add('patch', oval(x, y, rx, ry, rot), true, fill),
    pb: (text, fill) => add('patch', parse(text), true, fill),
    // ink
    l: (text, w = 1, color = INK) => add('line', parse(text), false, color, w),
    dot: (x, y, r, ry = r, rot = 0) => add('dot', oval(x, y, r, ry, rot), true, INK),
    bd: (text) => add('dot', parse(text), true, INK),
    glint: (x, y, r) => add('glint', oval(x, y, r, r), true, '#ffffff'),
    // groups
    mir: (fn) => (fn(), within([-1, 0, 0, 1, 200, 0], fn)),
    at: (x, y, rot, scale, fn) => {
      const [c, s] = [Math.cos((rot * Math.PI) / 180) * scale, Math.sin((rot * Math.PI) / 180) * scale];
      within([c, s, -s, c, x, y], fn);
    },
  };
  /** A sausage along a path: arms, legs, tails, tubes. w2 tapers the far end. */
  pen.limb = (text, w, fill, w2 = w) => {
    const line = flatten(parse(text), false, 14);
    const side = (dir) => line.map(([x, y], i) => {
      const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
      const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const r = (w + ((w2 - w) * i) / (line.length - 1)) / 2;
      return [x - ((b[1] - a[1]) / m) * r * dir, y + ((b[0] - a[0]) / m) * r * dir];
    });
    const cap = (i, j, r) => {
      const [a, b] = [line[i], line[j]];
      const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [a[0] - ((b[0] - a[0]) / m) * r, a[1] - ((b[1] - a[1]) / m) * r];
    };
    add('shape', [cap(0, 1, w / 2), ...side(-1), cap(line.length - 1, line.length - 2, w2 / 2), ...side(1).reverse()], true, fill);
  };
  pen.ring = (x, y, rx, ry = rx, w = 1, color = INK) => {
    const pts = oval(x, y, rx, ry);
    add('line', [...pts, pts[0], pts[1]], false, color, w);
  };
  /** Four hard corners: signs, screens, boxes. */
  pen.box = (x, y, w, h, fill, patch) => add(patch ? 'patch' : 'shape', [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]], true, fill);
  // little faces
  pen.eye = (x, y, r = 6) => {
    pen.dot(x, y, r, r * 1.15);
    if (r >= 5) pen.glint(x + r * 0.3, y - r * 0.4, r * 0.34);
  };
  pen.eyes = (x, y, gap, r) => (pen.eye(x - gap, y, r), pen.eye(x + gap, y, r));
  pen.shut = (x, y, w = 8, up = 1) => pen.l(`${x - w},${y} ${x},${y + w * 0.6 * up} ${x + w},${y}`);
  pen.smile = (x, y, w = 10, h = w * 0.55) => pen.l(`${x - w},${y} ${x},${y + h} ${x + w},${y}`);
  pen.snout = (x, y, w = 9) => pen.l(`${x - w},${y} ${x - w / 2},${y + w * 0.6} ${x},${y}! ${x + w / 2},${y + w * 0.6} ${x + w},${y}`);
  pen.laugh = (x, y, w = 12, h = w) => {
    pen.b(`${x - w},${y}! ${x},${y + w * 0.12} ${x + w},${y}! ${x + w * 0.6},${y + h * 0.8} ${x},${y + h} ${x - w * 0.6},${y + h * 0.8}`, '#8c2743');
    pen.po(x, y + h * 0.72, w * 0.42, h * 0.2, '#ff8fa6');
  };
  pen.blush = (x, y, gap, r = 7, fill = '#ff9bb3') => {
    for (const s of [-1, 1]) add('blush', oval(x + s * gap, y, r, r * 0.65), true, fill);
  };

  drawing(pen);
  return fit(marks, size);
}

/** Scale and centre so every drawing fills its artboard. */
function fit(marks, target) {
  const box = bounds(marks.flatMap((k) => k.pts));
  const longest = Math.max(box.x1 - box.x0, box.y1 - box.y0);
  const s = (target - 32) / longest;
  const [dx, dy] = [target / 2 - ((box.x0 + box.x1) / 2) * s, target / 2 - ((box.y0 + box.y1) / 2) * s];
  return marks.map((k) => ({ ...k, pts: k.pts.map(([x, y, c]) => [x * s + dx, y * s + dy, c]) }));
}
