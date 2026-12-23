import { bounds, flatten, perimeter } from '../geometry.ts';
import type { Box } from '../geometry.ts';
import type { Point } from '../types.ts';

/**
 * One closed outline, blown up like a balloon. `h` solves the equation of a stretched skin over the
 * outline, and its square root is a round cross-section: a circle becomes exactly a ball.
 */
export interface Swell {
  /** The grid it was worked out on. */
  x0: number; y0: number; cell: number; nx: number; ny: number;
  h: Float32Array;
  /** Corners of the mesh: where, how high, and which way the surface leans. */
  x: number[]; y: number[]; up: number[]; gx: number[]; gy: number[];
  /** Triangles, and the pairs of corners that run along the outline. */
  tris: number[];
  rim: number[];
  /** Half the width of the form, roughly, and its greatest height. */
  thick: number;
  most: number;
  /** Every corner is hard: a sign, a box, a star. */
  hard: boolean;
}

/** Cut a polygon to a box, one side at a time. */
function clip(pts: Point[], box: Box): Point[] {
  const sides: [axis: 0 | 1, at: number, dir: 1 | -1][] = [[0, box.x0, 1], [0, box.x1, -1], [1, box.y0, 1], [1, box.y1, -1]];
  for (const [axis, at, dir] of sides) {
    const out: Point[] = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      const [a, b] = [(p[axis] - at) * dir, (q[axis] - at) * dir];
      if (a >= 0) out.push(p);
      if (a >= 0 !== b >= 0) {
        const t = a / (a - b);
        out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, true]);
      }
    });
    pts = out;
    if (pts.length < 3) return [];
  }
  return pts;
}

type Cut = [at: number, nx: number, ny: number];
/** Where a line crosses the outline: the stretches of it that are inside. Overlaps count as inside. */
function stretches(poly: Point[], at: number, axis: 0 | 1): [Cut, Cut][] {
  const other = axis ? 0 : 1;
  const cuts: [Cut, number][] = [];
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = [poly[j], poly[i]];
    if (a[axis] > at === b[axis] > at) continue;
    const t = (at - a[axis]) / (b[axis] - a[axis]);
    const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    cuts.push([[a[other] + (b[other] - a[other]) * t, (b[1] - a[1]) / m, (a[0] - b[0]) / m], b[axis] > a[axis] ? 1 : -1]);
  }
  cuts.sort((p, q) => p[0][0] - q[0][0]);
  const out: [Cut, Cut][] = [];
  let turns = 0;
  let from: Cut | null = null;
  for (const [cut, way] of cuts) {
    if (!turns) from = cut;
    turns += way;
    if (!turns && from) out.push([from, cut]);
  }
  return out;
}

export function swell(pts: Point[], room: Box, coarse: number): Swell | null {
  const size = bounds(pts);
  const span = Math.max(size.x1 - size.x0, size.y1 - size.y0);
  let poly = flatten(pts, true, Math.max(0.25, Math.min(2.4 * coarse, span / 14)));
  if (size.x0 < room.x0 || size.x1 > room.x1 || size.y0 < room.y0 || size.y1 > room.y1) poly = clip(poly, room);
  if (poly.length < 3) return null;
  let area = 0;
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    area += p[0] * q[1] - q[0] * p[1];
  });
  const thick = Math.abs(area) / (perimeter(poly, true) || 1);
  if (!(thick > 0.05)) return null;
  const b = bounds(poly);
  const [w, d] = [b.x1 - b.x0, b.y1 - b.y0];
  const cell = Math.max(0.2, Math.min(3 * coarse, thick / 4.5), Math.sqrt((w * d) / 5200));
  const [x0, y0] = [b.x0 - cell * 0.63, b.y0 - cell * 0.57];
  const [nx, ny] = [Math.ceil((b.x1 - x0) / cell) + 2, Math.ceil((b.y1 - y0) / cell) + 2];
  const n = nx * ny;

  const inside = new Uint8Array(n);
  // crossings to the right of, and below, each point of the grid
  const right = new Map<number, Cut>();
  const below = new Map<number, Cut>();
  for (let j = 0; j < ny; j++) {
    for (const [a, z] of stretches(poly, y0 + j * cell, 1)) {
      const [i0, i1] = [Math.ceil((a[0] - x0) / cell), Math.floor((z[0] - x0) / cell)];
      if (i1 < i0) continue;
      inside.fill(1, j * nx + i0, j * nx + i1 + 1);
      right.set(j * nx + i0 - 1, a);
      right.set(j * nx + i1, z);
    }
  }
  for (let i = 0; i < nx; i++) {
    for (const [a, z] of stretches(poly, x0 + i * cell, 0)) {
      const [j0, j1] = [Math.ceil((a[0] - y0) / cell), Math.floor((z[0] - y0) / cell)];
      if (j1 < j0) continue;
      below.set((j0 - 1) * nx + i, a);
      below.set(j1 * nx + i, z);
    }
  }

  // relax the skin until it settles
  const h = new Float32Array(n);
  const nodes: number[] = [];
  for (let k = 0; k < n; k++) if (inside[k]) nodes.push(k);
  if (!nodes.length) return null;
  const arm = (k: number, step: number, cuts: Map<number, Cut>, edge: number, from: number) => {
    if (inside[k + step]) return 1;
    const c = cuts.get(edge);
    return c ? Math.max(0.06, Math.min(1, Math.abs(c[0] - from) / cell)) : 0.5;
  };
  const arms = new Float32Array(nodes.length * 4);
  const pull = new Float32Array(nodes.length * 5);
  nodes.forEach((k, q) => {
    const [x, y] = [x0 + (k % nx) * cell, y0 + Math.floor(k / nx) * cell];
    const [l, r, u, v] = [arm(k, -1, right, k - 1, x), arm(k, 1, right, k, x), arm(k, -nx, below, k - nx, y), arm(k, nx, below, k, y)];
    arms.set([l, r, u, v], q * 4);
    const own = 1 / (l * r) + 1 / (u * v);
    pull.set([1 / (l * (l + r)) / own, 1 / (r * (l + r)) / own, 1 / (u * (u + v)) / own, 1 / (v * (u + v)) / own, (2 * cell * cell) / own], q * 5);
  });
  const reach = Math.max(6, Math.min(70, (thick / cell) * 4));
  const over = 2 / (1 + Math.sin(Math.PI / reach));
  for (let turn = Math.ceil(reach * 2 + 8); turn > 0; turn--) {
    for (let q = 0; q < nodes.length; q++) {
      const k = nodes[q];
      const p = q * 5;
      const want = pull[p] * h[k - 1] + pull[p + 1] * h[k + 1] + pull[p + 2] * h[k - nx] + pull[p + 3] * h[k + nx] + pull[p + 4];
      h[k] += over * (want - h[k]);
    }
  }

  const s: Swell = { x0, y0, cell, nx, ny, h, x: [], y: [], up: [], gx: [], gy: [], tris: [], rim: [], thick, most: 0, hard: pts.every((p) => p[2]) };
  const put = (x: number, y: number, up: number, gx: number, gy: number) => {
    s.gx.push(gx);
    s.gy.push(gy);
    s.up.push(up);
    s.y.push(y);
    return s.x.push(x) - 1;
  };
  const at = new Int32Array(n);
  nodes.forEach((k, q) => {
    const [l, r, u, v] = arms.subarray(q * 4, q * 4 + 4);
    const up = Math.sqrt(Math.max(0, h[k]));
    s.most = Math.max(s.most, up);
    // the way down, from the neighbours on both sides
    at[k] = put(x0 + (k % nx) * cell, y0 + Math.floor(k / nx) * cell, up, (h[k - 1] - h[k + 1]) / (cell * (l + r)) / 2, (h[k - nx] - h[k + nx]) / (cell * (u + v)) / 2);
  });
  const onRight = new Map<number, number>();
  const onBelow = new Map<number, number>();
  /** The corner where the outline crosses one edge of the grid. */
  const crossing = (k: number, across: boolean) => {
    const known = across ? onRight : onBelow;
    let v = known.get(k);
    if (v === undefined) {
      const [cx, cy] = [x0 + (k % nx) * cell, y0 + Math.floor(k / nx) * cell];
      const [p, ox, oy] = (across ? right : below).get(k) ?? [(across ? cx : cy) + cell / 2, across ? 1 : 0, across ? 0 : 1];
      // the outline's own direction, turned to face out
      const out = (inside[k] ? 1 : -1) * Math.sign((across ? ox : oy) || 1) * s.most;
      known.set(k, (v = across ? put(p, cy, 0, ox * out, oy * out) : put(cx, p, 0, ox * out, oy * out)));
    }
    return v;
  };
  // hard corners of the outline, by the cell they fall in
  const corners = new Map<number, Point>();
  for (const p of poly) if (p[2]) corners.set(Math.floor((p[1] - y0) / cell) * nx + Math.floor((p[0] - x0) / cell), p);

  for (let j = 0; j + 1 < ny; j++) {
    for (let i = 0; i + 1 < nx; i++) {
      const k = j * nx + i;
      const ring = [k, k + 1, k + nx + 1, k + nx];
      const count = inside[ring[0]] + inside[ring[1]] + inside[ring[2]] + inside[ring[3]];
      if (!count) continue;
      if (count === 4) {
        const [a, c, d, e] = ring.map((r) => at[r]);
        // split the square along the flatter diagonal
        if (Math.abs(s.up[a] - s.up[d]) < Math.abs(s.up[c] - s.up[e])) s.tris.push(a, c, d, a, d, e);
        else s.tris.push(a, c, e, c, d, e);
        continue;
      }
      const edges: [number, boolean][] = [[k, true], [k + 1, false], [k + nx, true], [k, false]];
      if (count === 2 && inside[ring[0]] === inside[ring[2]]) {
        // two opposite corners: two separate bits of the form
        for (let c = 0; c < 4; c++) {
          if (!inside[ring[c]]) continue;
          const [a, z] = [crossing(...edges[(c + 3) % 4]), crossing(...edges[c])];
          s.tris.push(a, at[ring[c]], z);
          s.rim.push(z, a);
        }
        continue;
      }
      const shape: number[] = [];
      let first = 0;
      while (!(inside[ring[first]] && !inside[ring[(first + 1) % 4]])) first++;
      const leave = crossing(...edges[first]);
      let enter = leave;
      for (let c = 1; c <= 4; c++) {
        const e = (first + c) % 4;
        if (inside[ring[e]]) shape.push(at[ring[e]]);
        else if (inside[ring[(e + 1) % 4]]) shape.push((enter = crossing(...edges[e])));
      }
      const hard = corners.get(k);
      const [ga, gb] = [s.gx[leave] + s.gx[enter], s.gy[leave] + s.gy[enter]];
      const m = s.most / (Math.hypot(ga, gb) || 1);
      if (hard) {
        const tip = put(hard[0], hard[1], 0, ga * m, gb * m);
        s.rim.push(leave, tip, tip, enter);
        const all = [enter, ...shape.filter((v) => v !== enter), leave];
        for (let c = 0; c + 1 < all.length; c++) s.tris.push(tip, all[c], all[c + 1]);
      } else {
        s.rim.push(leave, enter);
        const all = [enter, ...shape.filter((v) => v !== enter), leave];
        for (let c = 1; c + 1 < all.length; c++) s.tris.push(all[0], all[c], all[c + 1]);
      }
    }
  }
  return s;
}

/** Height at any point, or -1 outside. */
export function heightAt(s: Swell, x: number, y: number): number {
  const [u, v] = [(x - s.x0) / s.cell, (y - s.y0) / s.cell];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  if (i < 0 || j < 0 || i + 1 >= s.nx || j + 1 >= s.ny) return -1;
  const k = j * s.nx + i;
  const [a, b] = [u - i, v - j];
  const h = (s.h[k] * (1 - a) + s.h[k + 1] * a) * (1 - b) + (s.h[k + s.nx] * (1 - a) + s.h[k + s.nx + 1] * a) * b;
  return h > 0.001 ? Math.sqrt(h) : -1;
}
