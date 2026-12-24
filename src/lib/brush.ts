import { band, bounds, flatten, inside, toPath, wobble } from './geometry.ts';
import type { Rand } from './geometry.ts';
import type { Mark, Point } from './types.ts';
import { open } from './motion.ts';

// What every style paints with: a path, a pass of the pen, and groups for the parts that move.

export type Attributes = Record<string, string | number>;

export const el = (d: string, attrs: Attributes) =>
  `<path d="${d}"${Object.entries(attrs).map(([k, v]) => ` ${k}="${v}"`).join('')}/>`;
export const n1 = (n: number) => +n.toFixed(1);
export const stroke = (color: string, width: number): Attributes => ({ fill: 'none', stroke: color, 'stroke-width': n1(width) });
export const middle = (k: Mark): Point => {
  if (!k.closed) return k.pts[k.pts.length >> 1];
  const b = bounds(k.pts);
  return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
};
/** The fill directly underneath a mark, so eyes stay visible on dark fur. */
export const beneath = (marks: Mark[], i: number): string => {
  const [x, y] = middle(marks[i]);
  for (let j = i - 1; j >= 0; j--) {
    const k = marks[j];
    if ((k.kind === 'shape' || k.kind === 'patch' || k.kind === 'dot') && inside(flatten(k.pts, true, 6), x, y)) return k.fill;
  }
  return '#ffffff';
};

/**
 * One pass of the pen. Long outlines are drawn in a few strokes with small lifts between
 * them (lifts = true), or in one go that runs slightly past its own start.
 */
export function pass(k: Mark, amount: number, rand: Rand, lifts = false): string {
  const pts = flatten(k.pts, k.closed, lifts ? 6 : 11);
  const moved = wobble(pts, k.closed, amount, rand);
  if (!k.closed || pts.length < 12) return toPath(moved, k.closed);
  const from = Math.floor(rand() * moved.length);
  const run = [...moved.slice(from), ...moved.slice(0, from)];
  if (lifts && run.length > 26) {
    const strokes = run.length > 60 ? 3 : 2;
    const cuts = Array.from({ length: strokes }, (_, i) => Math.round(((i + (i ? (rand() - 0.5) * 0.5 : 0)) / strokes) * run.length));
    return cuts.map((c, i) => {
      const part = run.slice(c, (cuts[i + 1] ?? run.length) - 1);
      return toPath(part.filter((p, j) => p[2] || j % 2 === 0 || j === part.length - 1), false);
    }).join('');
  }
  const [a, b] = run;
  const slip = amount * 1.2;
  const near = (p: Point, r: number): Point => [p[0] + r * (rand() - 0.5), p[1] + r * (rand() - 0.5), p[2]];
  return toPath([...run, near(a, slip), near(b, slip * 2)], false);
}

/** Paint the marks in order, with the ones that move together in a group of their own. */
export function sew<T extends { parts: Mark['parts'] }>(marks: T[], paint: (k: T, i: number) => string, cell = 1): string {
  let out = '';
  let now: Mark['parts'] = [];
  marks.forEach((k, i) => {
    const piece = paint(k, i);
    if (!piece) return;
    let same = 0;
    while (same < now.length && now[same] === k.parts[same]) same++;
    out += '</g>'.repeat(now.length - same) + k.parts.slice(same).map((p) => open(p, cell)).join('') + piece;
    now = k.parts;
  });
  return out + '</g>'.repeat(now.length);
}

/** Neighbouring marks that move as one. */
export function together(marks: Mark[]): { parts: Mark['parts']; marks: Mark[] }[] {
  const runs: { parts: Mark['parts']; marks: Mark[] }[] = [];
  for (const k of marks) {
    const last = runs[runs.length - 1];
    if (last && last.parts.length === k.parts.length && last.parts.every((p, i) => p === k.parts[i])) last.marks.push(k);
    else runs.push({ parts: k.parts, marks: [k] });
  }
  return runs;
}

export const slashes = (k: Mark, color: string, w: number) => {
  const [x, y] = middle(k);
  const h = (bounds(k.pts).y1 - bounds(k.pts).y0) * 0.45;
  return el([-1, 0, 1].map((i) => `M${n1(x + i * h * 1.1 + h * 0.35)} ${n1(y - h)}l${n1(-h * 0.7)} ${n1(h * 2)}`).join(''), stroke(color, w));
};

/** One straight stroke, in as few characters as it takes. */
export const hop = (a: Point, b: Point) => {
  const [x, y] = [n1(a[0]), n1(a[1])];
  const [dx, dy] = [n1(b[0] - x), n1(b[1] - y)];
  return `M${x} ${y}l${dx}${dy < 0 ? '' : ' '}${dy}`;
};
/** An outline of straight lines. */
export const facets = (poly: Point[]): string => {
  if (poly.length < 3) return '';
  let [x, y] = [n1(poly[0][0]), n1(poly[0][1])];
  let d = `M${x} ${y}l`;
  poly.slice(1).forEach((p, i) => {
    const [dx, dy] = [n1(p[0] - x), n1(p[1] - y)];
    d += `${i && dx >= 0 ? ' ' : ''}${dx}${dy < 0 ? '' : ' '}${dy}`;
    [x, y] = [n1(x + dx), n1(y + dy)];
  });
  return `${d}z`;
};

/** Bands of light, measured across the whole artboard, so that they line up from one shape to the next. */
export function gloss(k: Mark, tall?: number): string {
  const every = tall ? 330 : 128;
  const poly = flatten(k.pts, true, 4);
  const reaches = poly.map(([x, y]) => (x + y) * Math.SQRT1_2 - 62);
  const [near, far] = [Math.min(...reaches), Math.max(...reaches)];
  let d = '';
  for (let at = Math.floor(near / every) * every; at < far; at += every) {
    for (const [from, to] of tall ? [[0, 34], [44, 52]] : [[0, 25], [32, 37]]) {
      if (at + to > near && at + from < far) d += facets(band(poly, Math.PI / 4, at + from + 62, at + to + 62));
    }
  }
  return d;
}

/** The outline moved inwards by `by`, only where it faces `angle`: where the light lands on something round. */
export function gleam(k: Mark, by: number, angle: number, wide = 0.72): Point[] {
  const poly = flatten(k.pts, true, 3.5);
  const n = poly.length;
  const area = poly.reduce((sum, [x, y], i) => sum + x * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * y, 0);
  const side = area > 0 ? 1 : -1;
  const [lx, ly] = [Math.cos(angle), Math.sin(angle)];
  const moved = poly.map((p, i): [Point, boolean] => {
    const [a, b] = [poly[(i - 2 + n) % n], poly[(i + 2) % n]];
    const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [((b[1] - a[1]) / m) * side, (-(b[0] - a[0]) / m) * side]; // outwards
    const q: Point = [p[0] - nx * by, p[1] - ny * by];
    return [q, nx * lx + ny * ly > wide && inside(poly, q[0] - nx * by * 0.7, q[1] - ny * by * 0.7)];
  });
  let best: Point[] = [];
  let run: Point[] = [];
  for (let i = 0; i < n * 2; i++) {
    const [p, lit] = moved[i % n];
    if (!lit) run = [];
    else if (run.length < n) run.push(p);
    if (run.length > best.length) best = [...run];
  }
  return best;
}
