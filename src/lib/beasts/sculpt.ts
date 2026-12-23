import { rng } from '../geometry.ts';

// How a creature is made: soft volumes melted together into one skin, tubes swept along a line, and
// thousands of small cards for feathers, locks of hair and fins. Everything hangs on a skeleton.
// The creature faces +z, up is +y, and its left is +x.

export type Vec = [number, number, number];
export type Rgb = string | Vec;
/** Long work that stops for breath now and then, so that a page can go on between its steps. */
export type Steps<T = void> = Generator<void, T>;
/** All of it at once. */
export const atOnce = <T>(steps: Steps<T>): T => {
  let s = steps.next();
  while (!s.done) s = steps.next();
  return s.value;
};

export const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const times = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const size = (a: Vec) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: Vec): Vec => times(a, 1 / (size(a) || 1));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const blend = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rgb = (c: Rgb): Vec => (typeof c === 'string' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as Vec : c);
const dice = (x: number, y: number, z: number) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth chance, 0 to 1: the same place always gives the same number. */
export const mottle = (x: number, y: number, z = 0) => {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [u, v, w] = [smooth(0, 1, x - i), smooth(0, 1, y - j), smooth(0, 1, z - k)];
  const row = (b: number, c: number) => lerp(dice(i, j + b, k + c), dice(i + 1, j + b, k + c), u);
  return lerp(lerp(row(0, 0), row(1, 0), v), lerp(row(0, 1), row(1, 1), v), w);
};
/** How far a point is from a line through points on the flat. */
export const offLine = (x: number, y: number, pts: [number, number][]) => {
  let best = 1e9;
  let at = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [dx, dy] = [pts[i + 1][0] - ax, pts[i + 1][1] - ay];
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
    const d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
    if (d < best) [best, at] = [d, (i + t) / (pts.length - 1)];
  }
  return [best, at] as const;
};
/** Drop the part of a that points along n. */
export const along = (a: Vec, n: Vec): Vec => unit(sub(a, times(n, dot(a, n))));

/** What a surface is made of, for the shader. */
export const M = { skin: 0, scale: 1, feather: 2, fur: 3, lock: 4, eye: 5, fin: 6, web: 7, glow: 8, horn: 9, hide: 10, serpent: 11 } as const;
export type Matter = (typeof M)[keyof typeof M];

/* ── Skeleton ── */

export interface Joint { name: string; parent: number; at: Vec }
export class Skeleton {
  joints: Joint[] = [];
  #by = new Map<string, number>();
  add(name: string, at: Vec, parent?: string) {
    this.#by.set(name, this.joints.length);
    this.joints.push({ name, at, parent: parent === undefined ? -1 : this.of(parent) });
    return name;
  }
  of(name: string) {
    const i = this.#by.get(name);
    if (i === undefined) throw new Error(`No joint called "${name}"`);
    return i;
  }
  has(name: string) { return this.#by.has(name); }
  at(name: string) { return this.joints[this.of(name)].at; }
  /** A run of joints along a line: tail0, tail1, … */
  chain(name: string, line: Vec[], parent?: string) {
    line.forEach((at, i) => this.add(`${name}${i}`, at, i ? `${name}${i - 1}` : parent));
  }
}

/** Joints and how much each one pulls. */
export type Hold = [joint: number, weight: number][];

/* ── Mesh ── */

const STRIDE = 44;
/** Triangles of fur come last: `solid` is where they start. */
export interface Made { points: ArrayBuffer; tris: Uint32Array; count: number; solid: number }
export interface Corner { at: Vec; n: Vec; color: Vec; matter: Matter; hold: Hold; u?: number; v?: number; /** Fur length, or a value of its own for other matter. */ extra?: number; flow?: Vec; flex?: number }
export class Mesh {
  corners: Corner[] = [];
  tris: number[] = [];
  put(c: Corner) { return this.corners.push(c) - 1; }
  tri(a: number, b: number, c: number) { this.tris.push(a, b, c); }
  quad(a: number, b: number, c: number, d: number) { this.tris.push(a, b, c, a, c, d); }
  /** Everything as bytes for the graphics card. */
  *packed(): Steps<Made> {
    const points = new ArrayBuffer(this.corners.length * STRIDE);
    const [f, i, u] = [new Float32Array(points), new Int8Array(points), new Uint8Array(points)];
    const facing = (b: number, v: Vec) => { const l = 127 / (size(v) || 1); for (const j of [0, 1, 2] as const) i[b + j] = v[j] * l; };
    for (let k = 0; k < this.corners.length; k++) {
      if (k % 4000 === 3999) yield;
      const c = this.corners[k];
      const [w, b] = [k * (STRIDE / 4), k * STRIDE];
      for (const j of [0, 1, 2] as const) {
        f[w + j] = c.at[j];
        u[b + 24 + j] = clamp(c.color[j]) * 255;
      }
      f[w + 3] = c.u ?? 0;
      f[w + 4] = c.v ?? 0;
      facing(b + 20, c.n);
      i[b + 23] = c.matter;
      u[b + 27] = clamp(c.extra ?? 0) * 255;
      facing(b + 28, c.flow ?? [0, 0, 1]);
      i[b + 31] = clamp(c.flex ?? 0) * 127;
      const hold = c.hold.length > 1 ? [...c.hold].sort((p, q) => q[1] - p[1]).slice(0, 4) : c.hold;
      const all = hold.reduce((s, h) => s + h[1], 0) || 1;
      hold.forEach(([joint, weight], j) => {
        u[b + 32 + j] = joint;
        u[b + 36 + j] = Math.round((weight / all) * 255);
      });
    }
    yield;
    const [plain, furry]: [number[], number[]] = [[], []];
    for (let t = 0; t < this.tris.length; t += 3) (this.corners[this.tris[t]].matter === M.fur ? furry : plain).push(this.tris[t], this.tris[t + 1], this.tris[t + 2]);
    return { points, tris: new Uint32Array(plain.concat(furry)), count: this.tris.length, solid: plain.length };
  }
  pack() { return atOnce(this.packed()); }
}
export { STRIDE };

/* ── Volumes ── */

interface Volume {
  bone: number;
  color: Vec;
  k: number;
  matter: Matter;
  fur: number;
  cut: boolean;
  middle: Vec;
  reach: number;
  far(x: number, y: number, z: number): number;
}
export interface VolumeOptions { color?: Rgb; /** How far it melts into its neighbours. */ k?: number; matter?: Matter; /** Length of fur, 0 to 1. */ fur?: number; cut?: boolean; /** Turned by these angles, in degrees. */ rot?: Vec }

export class Clay {
  volumes: Volume[] = [];
  base: Required<Omit<VolumeOptions, 'rot' | 'cut'>> = { color: '#cccccc', k: 0.06, matter: M.fur, fur: 0.3 };
  skeleton: Skeleton;
  constructor(skeleton: Skeleton) { this.skeleton = skeleton; }
  #add(bone: string, o: VolumeOptions, middle: Vec, reach: number, far: Volume['far']) {
    const all = { ...this.base, ...o };
    this.volumes.push({ bone: this.skeleton.of(bone), color: rgb(all.color), k: all.k, matter: all.matter, fur: all.fur, cut: !!o.cut, middle, reach, far });
  }
  ball(bone: string, c: Vec, r: number | Vec, o: VolumeOptions = {}) {
    const [rx, ry, rz] = typeof r === 'number' ? [r, r, r] : r;
    const [a, b, g] = (o.rot ?? [0, 0, 0]).map((d) => (-d * Math.PI) / 180);
    const [ca, sa, cb, sb, cg, sg] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(g), Math.sin(g)];
    const [cx, cy, cz] = c;
    const turned = !!o.rot;
    const least = -Math.min(rx, ry, rz);
    this.#add(bone, o, c, Math.max(rx, ry, rz), (x, y, z) => {
      let px = x - cx;
      let py = y - cy;
      let pz = z - cz;
      if (turned) {
        let q = px * cg - py * sg;
        py = px * sg + py * cg;
        px = q * cb + pz * sb;
        pz = pz * cb - q * sb;
        q = py * ca - pz * sa;
        pz = py * sa + pz * ca;
        py = q;
      }
      px /= rx;
      py /= ry;
      pz /= rz;
      const k0 = Math.sqrt(px * px + py * py + pz * pz);
      px /= rx;
      py /= ry;
      pz /= rz;
      const k1 = Math.sqrt(px * px + py * py + pz * pz);
      return k1 < 1e-6 ? least : (k0 * (k0 - 1)) / k1;
    });
  }
  /** A limb between two points, thicker at one end if asked. */
  limb(bone: string, a: Vec, b: Vec, ra: number, rb = ra, o: VolumeOptions = {}) {
    const d = sub(b, a);
    const l2 = dot(d, d) || 1e-9;
    const [[ax, ay, az], [dx, dy, dz]] = [a, d];
    this.#add(bone, o, blend(a, b, 0.5), Math.sqrt(l2) / 2 + Math.max(ra, rb), (x, y, z) => {
      const px = x - ax;
      const py = y - ay;
      const pz = z - az;
      const t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / l2));
      const qx = px - dx * t;
      const qy = py - dy * t;
      const qz = pz - dz * t;
      return Math.sqrt(qx * qx + qy * qy + qz * qz) - ra - (rb - ra) * t;
    });
  }
  /** Any shape at all: `far` says how far a point is from it. */
  form(bone: string, middle: Vec, reach: number, far: (x: number, y: number, z: number) => number, o: VolumeOptions = {}) { this.#add(bone, o, middle, reach, far); }
  /** The same on both sides: `fn` gets 1 for the left and -1 for the right, and a way to mirror a point. */
  both(fn: (k: 1 | -1, side: 'L' | 'R', at: (x: number, y: number, z: number) => Vec) => void) {
    for (const k of [1, -1] as const) fn(k, k > 0 ? 'L' : 'R', (x, y, z) => [k * x, y, z]);
  }
  #field(list: Volume[], x: number, y: number, z: number) {
    let d = 1e3;
    for (const v of list) {
      const e = v.far(x, y, z);
      if (v.cut) {
        const h = Math.max(v.k - Math.abs(-e - d), 0) / v.k;
        d = Math.max(d, -e) + h * h * v.k * 0.25;
      } else {
        const h = Math.max(v.k - Math.abs(e - d), 0) / v.k;
        d = Math.min(d, e) - h * h * v.k * 0.25;
      }
    }
    return d;
  }
  /** Turn the volumes into one skin, on a grid this fine. `dress` may repaint each corner. */
  *skin(mesh: Mesh, h: number, dress?: (c: Corner) => void): Steps<readonly [number, number]> {
    const lo: Vec = [1e9, 1e9, 1e9];
    const hi: Vec = [-1e9, -1e9, -1e9];
    for (const v of this.volumes) if (!v.cut) for (const i of [0, 1, 2] as const) {
      lo[i] = Math.min(lo[i], v.middle[i] - v.reach - h * 3);
      hi[i] = Math.max(hi[i], v.middle[i] + v.reach + h * 3);
    }
    const [nx, ny, nz] = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / h) + 1);
    const field = new Float32Array(nx * ny * nz).fill(1);
    const B = 6;
    const half = (B * h * Math.sqrt(3)) / 2;
    const near = new Map<number, Volume[]>();
    const [bx, by] = [Math.ceil(nx / B), Math.ceil(ny / B)];
    // only the blocks that the skin passes through are worked out in full
    const live: Vec[] = [];
    let done = 0;
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      if (++done % 64 === 0) yield;
      const c: Vec = [lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h];
      const list = this.volumes.filter((v) => {
        const [x, y, z, r] = [c[0] - v.middle[0], c[1] - v.middle[1], c[2] - v.middle[2], v.reach + half + v.k + h * 2];
        // long limbs and flat discs reach far in one direction only, so ask them as well
        return x * x + y * y + z * z < r * r && v.far(c[0], c[1], c[2]) < v.k + half * 1.8 + 0.01;
      });
      if (!list.some((v) => !v.cut)) continue;
      near.set(((k / B) * by + j / B) * bx + i / B, list);
      // deep inside or well outside, one look is enough
      const mid = this.#field(list, c[0], c[1], c[2]);
      if (Math.abs(mid) > half * 1.5 + 0.02) {
        for (let z = k; z < Math.min(nz, k + B); z++) for (let y = j; y < Math.min(ny, j + B); y++) field.fill(mid, (z * ny + y) * nx + i, (z * ny + y) * nx + Math.min(nx, i + B));
        continue;
      }
      live.push([i, j, k]);
      for (let z = k; z < Math.min(nz, k + B); z++) for (let y = j; y < Math.min(ny, j + B); y++) for (let x = i; x < Math.min(nx, i + B); x++) {
        field[(z * ny + y) * nx + x] = this.#field(list, lo[0] + x * h, lo[1] + y * h, lo[2] + z * h);
      }
    }
    const listAt = (x: number, y: number, z: number) => near.get((Math.floor(z / B) * by + Math.floor(y / B)) * bx + Math.floor(x / B)) ?? this.volumes;
    // one corner in every cell the skin passes through, then a square across every edge that crosses it
    const at = new Int32Array(nx * ny * nz).fill(-1);
    const step = [1, nx, nx * ny];
    const corner = (x: number, y: number, z: number) => {
      const o = (z * ny + y) * nx + x;
      let [sx, sy, sz, n] = [0, 0, 0, 0];
      for (const [ax, dx, dy, dz] of EDGES) {
        const a = field[o + dx + dy * nx + dz * nx * ny];
        const b = field[o + dx + dy * nx + dz * nx * ny + step[ax]];
        if (a < 0 === b < 0) continue;
        const t = a / (a - b);
        sx += dx + (ax === 0 ? t : 0);
        sy += dy + (ax === 1 ? t : 0);
        sz += dz + (ax === 2 ? t : 0);
        n++;
      }
      if (!n) return -1;
      const p: Vec = [lo[0] + (x + sx / n) * h, lo[1] + (y + sy / n) * h, lo[2] + (z + sz / n) * h];
      const list = listAt(x, y, z);
      const e = h * 0.6;
      const [a, b, d, f] = [this.#field(list, p[0] + e, p[1] - e, p[2] - e), this.#field(list, p[0] - e, p[1] - e, p[2] + e), this.#field(list, p[0] - e, p[1] + e, p[2] - e), this.#field(list, p[0] + e, p[1] + e, p[2] + e)];
      const g = unit([a - b - d + f, d + f - a - b, b + f - a - d]);
      const color: Vec = [0, 0, 0];
      const hold = new Map<number, number>();
      let [sum, fur, best, matter] = [0, 0, 1e9, M.skin as Matter];
      for (const v of list) {
        const d = v.far(p[0], p[1], p[2]);
        if (v.cut) {
          if (d < h * 1.5) { sum += 3; for (const i of [0, 1, 2] as const) color[i] += v.color[i] * 3; }
          continue;
        }
        const w = Math.exp(-Math.max(0, d + h) / (v.k * 0.35 + h));
        // paint has a sharper edge than muscle
        const paint = Math.exp(-Math.max(0, d) / (v.k * 0.12 + h * 0.6));
        sum += paint;
        for (const i of [0, 1, 2] as const) color[i] += v.color[i] * paint;
        fur += v.fur * paint;
        hold.set(v.bone, (hold.get(v.bone) ?? 0) + w);
        if (d < best) [best, matter] = [d, v.matter];
      }
      const c: Corner = { at: p, n: g, color: times(color, 1 / (sum || 1)), matter, hold: [...hold], extra: matter === M.fur ? fur / (sum || 1) : 0, flex: 0 };
      dress?.(c);
      return mesh.put(c);
    };
    const cell = (x: number, y: number, z: number) => {
      const o = (z * ny + y) * nx + x;
      if (at[o] < 0) at[o] = corner(x, y, z);
      return at[o];
    };
    const first = mesh.tris.length;
    for (const [i0, j0, k0] of live) {
      if (++done % 24 === 0) yield;
      for (let z = Math.max(1, k0); z < Math.min(nz - 1, k0 + B); z++) for (let y = Math.max(1, j0); y < Math.min(ny - 1, j0 + B); y++) for (let x = Math.max(1, i0); x < Math.min(nx - 1, i0 + B); x++) {
        const o = (z * ny + y) * nx + x;
        const a = field[o];
        for (const ax of [0, 1, 2] as const) {
          const b = field[o + step[ax]];
          if (a < 0 === b < 0) continue;
          const [p, q] = [(ax + 1) % 3, (ax + 2) % 3];
          const [px, py, pz] = [Number(p === 0), Number(p === 1), Number(p === 2)];
          const [qx, qy, qz] = [Number(q === 0), Number(q === 1), Number(q === 2)];
          const i = cell(x, y, z);
          const j = cell(x - px, y - py, z - pz);
          const k = cell(x - px - qx, y - py - qy, z - pz - qz);
          const l = cell(x - qx, y - qy, z - qz);
          if (i < 0 || j < 0 || k < 0 || l < 0) continue;
          if (a < 0) mesh.quad(i, j, k, l);
          else mesh.quad(l, k, j, i);
        }
      }
    }
    return [first, mesh.tris.length];
  }
  /** How far a point is from the skin. */
  depth(p: Vec) { return this.#field(this.volumes, ...p); }
}
const EDGES: [axis: 0 | 1 | 2, x: number, y: number, z: number][] = ([0, 1, 2] as const).flatMap((ax) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => {
  const v = [0, 0, 0];
  v[(ax + 1) % 3] = a;
  v[(ax + 2) % 3] = b;
  return [ax, v[0], v[1], v[2]] as [0 | 1 | 2, number, number, number];
}));

/* ── Lines ── */

/** A smooth curve through points, sampled evenly. */
export function curve(pts: Vec[], n: number): Vec[] {
  const g = (i: number) => pts[clamp(i, 0, pts.length - 1)];
  const raw: Vec[] = [];
  const fine = 24;
  for (let i = 0; i + 1 < pts.length; i++) for (let s = 0; s < fine; s++) {
    const t = s / fine;
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    raw.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)) as Vec);
  }
  raw.push(pts[pts.length - 1]);
  const run = [0];
  for (let i = 1; i < raw.length; i++) run.push(run[i - 1] + size(sub(raw[i], raw[i - 1])));
  const all = run[run.length - 1];
  let k = 0;
  return Array.from({ length: n }, (_, i) => {
    const want = (i / (n - 1)) * all;
    while (k + 2 < run.length && run[k + 1] < want) k++;
    return blend(raw[k], raw[k + 1], clamp((want - run[k]) / (run[k + 1] - run[k] || 1)));
  });
}
/** A value along 0 to 1 from a list of stops. */
export const ramp = (stops: [number, number][], t: number) => {
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return lerp(stops[i - 1][1], stops[i][1], smooth(0, 1, (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])));
  return stops[stops.length - 1][1];
};
/** Share a point on a chain of joints between the nearest two. */
export const share = (s: Skeleton, name: string, count: number, t: number): Hold => {
  const p = clamp(t) * (count - 1);
  const i = Math.min(count - 2, Math.floor(p));
  return [[s.of(`${name}${i}`), 1 - (p - i)], [s.of(`${name}${i + 1}`), p - i]];
};

export interface TubeOptions {
  line: Vec[];
  /** Half width and half height at t. */
  wide(t: number): number;
  high?(t: number): number;
  hold(t: number): Hold;
  color(t: number, around: number): Vec;
  matter?: Matter;
  sides?: number;
  up?: Vec;
  /** Turns the left side of the body this way, by this much, from t on. */
  lay?: (t: number) => [side: Vec, much: number];
  extra?: (t: number, around: number) => number;
  /** Pushes the surface out or in. around runs 0 to 1 from the back, over the left side. */
  shape?: (t: number, around: number) => number;
  /** The same, but only front to back. */
  thin?: (t: number, around: number) => number;
  /** Pushes a part towards the back, in units. */
  bend?: (t: number, around: number) => number;
  /** Repeats of the pattern along and around. */
  weave?: [along: number, around: number];
}
/** A body swept along a line. `around` is 0 on its back and 0.5 on its belly. */
export const tube = (mesh: Mesh, o: TubeOptions) => atOnce(sweep(mesh, o));
/** The same, with pauses, for long ones. */
export function* sweep(mesh: Mesh, o: TubeOptions): Steps {
  const { line, sides = 24, matter = M.scale, up = [0, 1, 0] } = o;
  const n = line.length;
  let side: Vec = [1, 0, 0];
  const rows: number[][] = [];
  const places: Vec[][] = [];
  for (const [i, c] of line.entries()) {
    if (i % 100 === 99) yield;
    const t = i / (n - 1);
    const d = unit(sub(line[Math.min(n - 1, i + 1)], line[Math.max(0, i - 1)]));
    // carry the frame along, so the body never twists
    const s0 = i ? side : unit(cross(up, d));
    side = along(size(s0) < 0.1 ? [1, 0, 0] : s0, d);
    const laid = o.lay?.(t);
    if (laid?.[1]) side = unit(blend(side, along(laid[0], d), laid[1]));
    const top = cross(d, side);
    const [w, hi] = [o.wide(t), (o.high ?? o.wide)(t)];
    places.push(Array.from({ length: sides + 1 }, (_, j) => {
      const a = (j / sides) * Math.PI * 2;
      const k = o.shape?.(t, j / sides) ?? 1;
      return add(add(c, side, Math.sin(a) * w * k), top, Math.cos(a) * hi * k * (o.thin?.(t, j / sides) ?? 1) + (o.bend?.(t, j / sides) ?? 0));
    }));
  }
  for (const [i, ring] of places.entries()) {
    if (i % 60 === 59) yield;
    const t = i / (n - 1);
    rows.push(ring.map((at, j) => {
      const a = ring[(j + 1) % sides];
      const b = ring[(j - 1 + sides) % sides];
      const [p, q] = [places[Math.max(0, i - 1)][j], places[Math.min(n - 1, i + 1)][j]];
      let nrm = cross(sub(q, p), sub(a, b));
      if (size(nrm) < 1e-9) nrm = sub(at, line[i]);
      if (!o.bend && dot(nrm, sub(at, line[i])) < 0) nrm = times(nrm, -1);
      const around = j / sides;
      return mesh.put({ at, n: nrm, color: o.color(t, around), matter, hold: o.hold(t), u: t * (o.weave?.[0] ?? 1), v: around * (o.weave?.[1] ?? 1), extra: o.extra?.(t, around) ?? 0, flow: sub(q, p) });
    }));
  }
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j < sides; j++) mesh.quad(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]);
}

/* ── Cards: feathers, locks, fins ── */

export interface CardOptions {
  at: Vec;
  /** Which way it grows, and which way its face looks. */
  dir: Vec;
  face: Vec;
  len: number;
  wide: number;
  /** Bends towards its face (positive) or away, along its length. */
  curl?: number;
  /** Bends sideways. */
  sweep?: number;
  /** Follows this direction more and more towards the tip: gravity, wind. */
  drop?: Vec;
  /** From root to tip, or worked out along the way. */
  color: [Vec, Vec] | ((t: number) => Vec);
  matter: Matter;
  hold: Hold | ((t: number) => Hold);
  /** How much the wind moves the tip. */
  flex?: number;
  segments?: number;
  /** Raised middle, like a real feather. */
  arch?: number;
  extra?: number;
}
export function card(mesh: Mesh, o: CardOptions) {
  const n = o.segments ?? 5;
  let d = unit(o.dir);
  let f = along(o.face, d);
  let p = o.at;
  const s = o.len / n;
  let prev: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const side = cross(d, f);
    const color = typeof o.color === 'function' ? o.color(t) : blend(o.color[0], o.color[1], smooth(0.1, 0.95, t));
    const hold = typeof o.hold === 'function' ? o.hold(t) : o.hold;
    const arch = o.arch ?? 0.18;
    const row = [-1, 0, 1].map((k) => mesh.put({
      at: add(add(p, side, k * o.wide * 0.5), f, k ? 0 : arch * o.wide * 0.5), n: add(f, side, k * arch * 1.6), color, matter: o.matter, hold, u: k, v: t, extra: o.extra ?? 0.5, flow: d, flex: (o.flex ?? 0) * t * t,
    }));
    if (i) for (const k of [0, 1]) mesh.quad(prev[k], prev[k + 1], row[k + 1], row[k]);
    prev = row;
    p = add(p, d, s);
    let next = add(d, f, (o.curl ?? 0) / n);
    next = add(next, side, (o.sweep ?? 0) / n);
    if (o.drop) next = add(next, o.drop, t / n);
    d = unit(next);
    f = along(f, d);
  }
}

export interface SheetOptions {
  /** Points of the sheet: across from 0 to 1, and out from the root, 0 to 1. */
  at(u: number, v: number): Vec;
  hold(u: number, v: number): Hold;
  color(u: number, v: number): Vec;
  matter: Matter;
  across?: number;
  out?: number;
  flex?(u: number, v: number): number;
  extra?: number;
}
/** A thin skin stretched between two edges: a fin, or the web of a wing. */
export function sheet(mesh: Mesh, o: SheetOptions) {
  const [nu, nv] = [o.across ?? 14, o.out ?? 12];
  const rows: number[][] = [];
  for (let j = 0; j <= nv; j++) rows.push(Array.from({ length: nu + 1 }, (_, i) => {
    const [u, v] = [i / nu, j / nv];
    const e = 0.01;
    const du = sub(o.at(Math.min(1, u + e), v), o.at(Math.max(0, u - e), v));
    const dv = sub(o.at(u, Math.min(1, v + e)), o.at(u, Math.max(0, v - e)));
    const n = cross(du, dv);
    return mesh.put({ at: o.at(u, v), n: size(n) < 1e-12 ? [0, 0, 1] : n, color: o.color(u, v), matter: o.matter, hold: o.hold(u, v), u: u * 2 - 1, v, extra: o.extra ?? 0.2, flow: dv, flex: o.flex?.(u, v) ?? 0 });
  }));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) mesh.quad(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]);
}

/** Places spread evenly over part of a mesh, each with the skin's own hold. */
export function* scatter(mesh: Mesh, [from, to]: readonly [number, number], gap: number, seed: string, want: (c: Corner) => boolean, fn: (c: Corner, rand: () => number) => void): Steps<number> {
  const rand = rng(seed);
  const taken = new Map<number, Vec[]>();
  // two cells may share a number: the distance check below sorts that out
  const key = (p: Vec, dx = 0, dy = 0, dz = 0) => (Math.imul(Math.floor(p[0] / gap) + dx, 73856093) ^ Math.imul(Math.floor(p[1] / gap) + dy, 19349663) ^ Math.imul(Math.floor(p[2] / gap) + dz, 83492791)) | 0;
  const order: number[] = [];
  for (let t = from; t < to; t += 3) order.push(t);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const found: Corner[] = [];
  const looked = new Set<number>();
  for (const t of order) {
    // a corner belongs to several triangles: ask about it once
    if (looked.has(mesh.tris[t])) continue;
    looked.add(mesh.tris[t]);
    if (looked.size % 2000 === 0) yield;
    const c = mesh.corners[mesh.tris[t]];
    if (!want(c)) continue;
    let free = true;
    for (let x = -1; x <= 1 && free; x++) for (let y = -1; y <= 1 && free; y++) for (let z = -1; z <= 1 && free; z++) free = !taken.get(key(c.at, x, y, z))?.some((q) => (q[0] - c.at[0]) ** 2 + (q[1] - c.at[1]) ** 2 + (q[2] - c.at[2]) ** 2 < gap * gap);
    if (!free) continue;
    const k = key(c.at);
    taken.set(k, [...(taken.get(k) ?? []), c.at]);
    found.push(c);
  }
  for (const [i, c] of found.entries()) {
    if (i % 200 === 199) yield;
    fn(c, rand);
  }
  return found.length;
}

/** One scale lying on the skin: held at its root, with a ridge down the middle and a worn tip that stands clear. */
export function scute(mesh: Mesh, at: Vec, dir: Vec, n: Vec, o: { len: number; wide: number; high: number; lift?: number; color: Vec; tip?: Vec; hold: Hold; matter?: Matter; extra?: number }) {
  const d = along(dir, n);
  const s = cross(n, d);
  const rows = SCUTE.map(([v, w, h, up]) => [-1, 0, 1].map((k) => {
    const place = add(add(add(at, d, (v - 0.25) * o.len), s, k * w * o.wide * 0.5), n, (k ? h * 0.25 : h) * o.high - o.high * 0.35 + up * (o.lift ?? o.high));
    const shade = (k ? 0.62 : 1.06) * lerp(0.6, 1.08, smooth(0, 0.7, v));
    return mesh.put({ at: place, n: add(add(n, s, k * 0.75), d, (v - 0.4) * 0.5), color: times(blend(o.color, o.tip ?? o.color, v * v), shade), matter: o.matter ?? M.horn, hold: o.hold, u: k * 0.5 + 0.5, v, extra: o.extra ?? 0, flow: d });
  }));
  for (let i = 0; i < 3; i++) for (const j of [0, 1]) mesh.quad(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]);
}
/** Along, across, height of the ridge, and how far it stands off. */
const SCUTE = [[0, 0.72, 0.25, 0], [0.42, 1, 1, 0.25], [0.8, 0.66, 0.8, 0.7], [1.04, 0.12, 0.2, 1]] as const;

/** An eyeball that looks along `dir`: u is the distance from the middle of the iris. */
export function eyeball(mesh: Mesh, bone: number, c: Vec, r: number, dir: Vec, color: Rgb, slit: number, zoom = 1) {
  const f = unit(dir);
  const s = unit(cross([0, 1, 0], f));
  const up = cross(f, s);
  const [rows, sides] = [14, 24];
  let prev: number[] = [];
  for (let i = 0; i <= rows; i++) {
    const a = (i / rows) * Math.PI * 0.75;
    const row = Array.from({ length: sides + 1 }, (_, j) => {
      const b = (j / sides) * Math.PI * 2;
      const n = add(add(times(f, Math.cos(a)), s, Math.sin(a) * Math.cos(b)), up, Math.sin(a) * Math.sin(b));
      return mesh.put({ at: add(c, n, r), n, color: rgb(color), matter: M.eye, hold: [[bone, 1]], u: Math.sin(a) * Math.cos(b) * zoom, v: Math.sin(a) * Math.sin(b) * zoom, extra: slit, flow: f });
    });
    if (i) for (let j = 0; j < sides; j++) mesh.quad(prev[j], prev[j + 1], row[j + 1], row[j]);
    prev = row;
  }
}
/** A horn, a claw, a tooth: a tapering tube with a point. */
export const spike = (mesh: Mesh, bone: number, line: Vec[], r: number, color: Rgb, tip: Rgb = color, matter: Matter = M.horn) =>
  tube(mesh, { line: curve(line, 14), wide: (t) => r * Math.sqrt(Math.max(0, 1 - t)) * (1 - 0.35 * t) + 0.0005, hold: () => [[bone, 1]], color: (t) => blend(rgb(color), rgb(tip), t), matter, sides: 10, weave: [1, 1] });
