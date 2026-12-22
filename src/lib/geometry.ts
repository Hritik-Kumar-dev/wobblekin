import type { Point } from './types.ts';

// Everything in the library is a list of points.

export type Rand = () => number;
export interface Box { x0: number; x1: number; y0: number; y1: number }
export type Span = [from: Point, to: Point, length: number];
type Segment = [from: Point, handle: Point, handle: Point, to: Point];

export function rng(text: string): Rand {
  let h = 1779033703;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 3432918353), (h = (h << 13) | (h >>> 19));
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Parse "10,20 30,40! 50,60" — a trailing ! makes that point a hard corner. */
export const parse = (text: string): Point[] =>
  text.trim().split(/\s+/).map((t) => {
    const sharp = t.endsWith('!');
    const [x, y] = t.replace('!', '').split(',').map(Number);
    return [x, y, sharp];
  });

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Cubic segments of a smooth curve through the points. */
export function segments(pts: Point[], closed: boolean): Segment[] {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const handle = (prev: Point, p: Point, next: Point, len: number, dir: 1 | -1): Point => {
    let vx = next[0] - prev[0];
    let vy = next[1] - prev[1];
    if (p[2]) [vx, vy] = dir > 0 ? [next[0] - p[0], next[1] - p[1]] : [p[0] - prev[0], p[1] - prev[1]];
    const m = Math.hypot(vx, vy) || 1;
    return [p[0] + (dir * vx * len) / m / 3, p[1] + (dir * vy * len) / m / 3];
  };
  const out: Segment[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const len = dist(b, c);
    out.push([b, handle(a, b, c, len, 1), handle(b, c, d, len, -1), c]);
  }
  return out;
}

const r1 = (n: number) => +n.toFixed(1) || 0;

/** Relative curves: about a third less code to paste than absolute ones. */
export function toPath(pts: Point[], closed: boolean): string {
  let [x, y] = [r1(pts[0][0]), r1(pts[0][1])];
  let d = `M${x} ${y}`;
  for (const [, c1, c2, e] of segments(pts, closed)) {
    const nums = [c1[0] - x, c1[1] - y, c2[0] - x, c2[1] - y, e[0] - x, e[1] - y].map(r1);
    d += 'c' + nums.map((n, i) => (i && n >= 0 ? ' ' : '') + String(n).replace(/^(-?)0\./, '$1.')).join('');
    x = r1(x + nums[4]);
    y = r1(y + nums[5]);
  }
  return closed ? `${d}z` : d;
}

/** Flatten to points roughly `step` apart, always keeping hard corners. */
export function flatten(pts: Point[], closed: boolean, step = 3): Point[] {
  const out: Point[] = [];
  for (const [a, c1, c2, e] of segments(pts, closed)) {
    const n = Math.max(1, Math.round(dist(a, e) / step));
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const u = 1 - t;
      const f = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * e[k];
      out.push([f(0), f(1), i === 0 && a[2]]);
    }
  }
  if (!closed) out.push(pts[pts.length - 1]);
  return out;
}

export function perimeter(pts: Point[], closed: boolean): number {
  let sum = closed ? dist(pts[pts.length - 1], pts[0]) : 0;
  for (let i = 1; i < pts.length; i++) sum += dist(pts[i - 1], pts[i]);
  return sum;
}

/** Push points around with a few low, seamless waves, the way a relaxed hand drifts. */
export function wobble(pts: Point[], closed: boolean, amount: number, rand: Rand): Point[] {
  const length = perimeter(pts, closed);
  const amp = Math.min(amount, (length / 90) * amount);
  const k1 = Math.max(1, Math.round(length / 95));
  const k2 = Math.max(2, Math.round(length / 34));
  const ph = [rand(), rand(), rand(), rand()].map((v) => v * Math.PI * 2);
  const n = closed ? pts.length : pts.length - 1 || 1;
  return pts.map(([x, y, s], i) => {
    const t = (i / n) * Math.PI * 2;
    return [
      x + amp * (Math.sin(k1 * t + ph[0]) + 0.45 * Math.sin(k2 * t + ph[1])),
      y + amp * (Math.sin(k1 * t + ph[2]) + 0.45 * Math.sin(k2 * t + ph[3])),
      s,
    ];
  });
}

export function inside(poly: Point[], x: number, y: number): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

export function bounds(pts: Point[]): Box {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

/** Slice a polygon with parallel lines. Returns rows of [start, end] point pairs. */
export function scan(poly: Point[], angle: number, gap: number): Span[][] {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const turned: Point[] = poly.map(([x, y]) => [x * c + y * s, y * c - x * s]);
  const back = (x: number, y: number): Point => [x * c - y * s, y * c + x * s];
  const { y0, y1 } = bounds(turned);
  const rows: Span[][] = [];
  for (let y = y0 + gap / 2; y < y1; y += gap) {
    const xs: number[] = [];
    turned.forEach((p, i) => {
      const q = turned[(i + 1) % turned.length];
      if (p[1] > y !== q[1] > y) xs.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
    });
    xs.sort((a, b) => a - b);
    const row: Span[] = [];
    for (let i = 0; i + 1 < xs.length; i += 2) row.push([back(xs[i], y), back(xs[i + 1], y), xs[i + 1] - xs[i]]);
    rows.push(row);
  }
  return rows;
}
