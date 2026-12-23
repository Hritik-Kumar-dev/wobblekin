import { flatten } from '../geometry.ts';
import type { Mark, Part } from '../types.ts';
import { heightAt, swell } from './swell.ts';
import type { Swell } from './swell.ts';

/** How the outlines become a body: blown up, cut from card, or built from bricks. */
export type Build = 'puff' | 'card' | 'brick';
export interface Shape {
  build: Build;
  /** How far forms swell: 1 is round. */
  fat: number;
  /** Line weight, 1 is normal. */
  weight: number;
}
/** What a drawing is made of, whichever way it is shown. */
export interface Art {
  size: number;
  tall?: number;
  marks: readonly Mark[];
  /** Carries the whole body. */
  body?: Part;
}

/** What a corner belongs to, for the shader. */
export const SKIN = 0;
export const PAINT = 1;
export const EYE = 2;
export const SHINE = 3;
export const INKED = 4;
export const EDGE = 5;

export interface Model {
  /** 24 bytes a corner: place (3 floats), lean (3 bytes) and kind, colour and mark number, bone, closeness to the rim. */
  corners: ArrayBuffer;
  count: number;
  tris: Uint32Array;
  /** Moving parts from the outside in, and the side of its pivot each one hangs on. */
  bones: { part: Part; side: number }[][];
  box: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number };
}

class Mesh {
  place: number[] = [];
  small: number[] = [];
  bone: number[] = [];
  tris: number[] = [];
  add(x: number, y: number, z: number, nx: number, ny: number, nz: number, kind: number, rgb: number[], id: number, bone: number, near = 0) {
    const m = 127 / (Math.hypot(nx, ny, nz) || 1);
    // the page counts down, the world counts up
    this.place.push(x, -y, z);
    this.small.push(nx * m, -ny * m, nz * m, kind, rgb[0], rgb[1], rgb[2], id);
    this.bone.push(bone, near * 65535);
    return this.place.length / 3 - 1;
  }
  quad(a: number, b: number, c: number, d: number) {
    this.tris.push(a, b, c, a, c, d);
  }
  pack() {
    const count = this.place.length / 3;
    const corners = new ArrayBuffer(count * 24);
    const [f, i, u, s] = [new Float32Array(corners), new Int8Array(corners), new Uint8Array(corners), new Uint16Array(corners)];
    for (let v = 0; v < count; v++) {
      f.set(this.place.slice(v * 3, v * 3 + 3), v * 6);
      for (let k = 0; k < 4; k++) i[v * 24 + 12 + k] = this.small[v * 8 + k];
      for (let k = 4; k < 8; k++) u[v * 24 + 12 + k] = this.small[v * 8 + k];
      s[v * 12 + 10] = this.bone[v * 2];
      s[v * 12 + 11] = this.bone[v * 2 + 1];
    }
    return { corners, count, tris: new Uint32Array(this.tris) };
  }
}

const rgbOf = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** The height of everything drawn so far, seen from the front. */
class Relief {
  top: Float32Array;
  id: Uint8Array;
  x0: number; y0: number; cell: number; nx: number; ny: number;
  constructor(x0: number, y0: number, cell: number, nx: number, ny: number) {
    [this.x0, this.y0, this.cell, this.nx, this.ny] = [x0, y0, cell, nx, ny];
    this.top = new Float32Array(nx * ny).fill(NaN);
    this.id = new Uint8Array(nx * ny);
  }
  /** Height here, or NaN where nothing has been drawn. */
  at(x: number, y: number): number {
    const [u, v] = [(x - this.x0) / this.cell, (y - this.y0) / this.cell];
    const [i, j] = [Math.floor(u), Math.floor(v)];
    if (i < 0 || j < 0 || i + 1 >= this.nx || j + 1 >= this.ny) return NaN;
    const k = j * this.nx + i;
    const [a, b] = [u - i, v - j];
    let [sum, all] = [0, 0];
    for (const [q, w] of [[k, (1 - a) * (1 - b)], [k + 1, a * (1 - b)], [k + this.nx, (1 - a) * b], [k + this.nx + 1, a * b]]) {
      const t = this.top[q];
      if (t === t) {
        sum += t * w;
        all += w;
      }
    }
    return all > 0.3 ? sum / all : NaN;
  }
  owner(x: number, y: number) {
    const [i, j] = [Math.round((x - this.x0) / this.cell), Math.round((y - this.y0) / this.cell)];
    return i < 0 || j < 0 || i >= this.nx || j >= this.ny ? 0 : this.id[j * this.nx + i];
  }
  /** Which way the ground leans, a little blurred. */
  lean(x: number, y: number, t: number): [number, number] {
    const d = this.cell * 1.5;
    const near = (px: number, py: number) => {
      const v = this.at(px, py);
      return v === v ? v : t;
    };
    const cap = (v: number) => Math.max(-2.2, Math.min(2.2, v));
    return [cap((near(x + d, y) - near(x - d, y)) / (2 * d)), cap((near(x, y + d) - near(x, y - d)) / (2 * d))];
  }
  /** Every point of the grid inside a box. */
  *points(x0: number, y0: number, x1: number, y1: number): Generator<[k: number, x: number, y: number]> {
    const [i0, i1] = [Math.max(0, Math.ceil((x0 - this.x0) / this.cell)), Math.min(this.nx - 1, Math.floor((x1 - this.x0) / this.cell))];
    const [j0, j1] = [Math.max(0, Math.ceil((y0 - this.y0) / this.cell)), Math.min(this.ny - 1, Math.floor((y1 - this.y0) / this.cell))];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) yield [j * this.nx + i, this.x0 + i * this.cell, this.y0 + j * this.cell];
  }
}

/** Round at first, then flattening out towards a limit. */
const soft = (h: number, cap: number) => h / Math.cbrt(1 + (h / cap) ** 3);
const softSlope = (h: number, cap: number) => (1 + (h / cap) ** 3) ** (-4 / 3);

/** How proud each kind of mark stands: how much of its swell it keeps, and the most it may reach. */
const PROUD: Record<Mark['kind'], [keep: number, cap: number, kind: number]> = {
  shape: [1, 46, SKIN], patch: [0.14, 3.2, PAINT], blush: [0.1, 1.6, PAINT], dot: [0.6, 9, EYE], glint: [0.45, 2, SHINE], line: [1, 9, INKED],
};
export const BRICK = 200 / 44;

export function model(art: Art, { build, fat, weight }: Shape): Model {
  const mesh = new Mesh();
  const u = Math.max(1, Math.min(1.6, art.size / 260)); // coarser on big artboards
  const margin = 24 + (art.tall ? 8 * BRICK : 0); // whole bricks, so the shader can find their edges
  const room = { x0: -margin, y0: -margin, x1: art.size + margin, y1: (art.tall ?? art.size) + margin };
  const grain = build === 'brick' ? BRICK : 2 * u;
  const field = () => new Relief(room.x0, room.y0, grain, Math.ceil((room.x1 - room.x0) / grain) + 1, Math.ceil((room.y1 - room.y0) / grain) + 1);

  // bones: one for every chain of moving parts
  const bones: Model['bones'] = [];
  const known = new Map<Mark['parts'], number>();
  const spread: number[][] = [];
  const boneOf = (k: Mark) => {
    let b = known.get(k.parts);
    if (b === undefined) {
      const chain = art.body ? [art.body, ...k.parts] : [...k.parts];
      b = bones.findIndex((o) => o.length === chain.length && o.every((p, i) => p.part === chain[i]));
      if (b < 0) {
        b = bones.push(chain.map((part) => ({ part, side: 0 }))) - 1;
        spread.push([]);
      }
      known.set(k.parts, b);
    }
    return b;
  };

  // first look: which marks sit on another, and how much of each is later covered
  const swells = art.marks.map((k): Swell | null => (k.closed ? swell(k.pts, room, u) : null));
  const root = field();
  const under = new Float32Array(art.marks.length); // share that lies on earlier marks
  const total = new Float32Array(art.marks.length);
  const hidden = new Float32Array(art.marks.length);
  const from = new Int32Array(root.top.length).fill(-1);
  const eachPoint = (r: Relief, s: Swell, fn: (k: number, x: number, y: number, h: number) => void) => {
    for (const [k, x, y] of r.points(s.x0, s.y0, s.x0 + s.nx * s.cell, s.y0 + s.ny * s.cell)) {
      const h = heightAt(s, x, y);
      if (h >= 0) fn(k, x, y, h);
    }
  };
  const figure = (k: Mark) => k.parts.find((p) => p.who);
  const crew = art.marks.map(figure);
  art.marks.forEach((k, i) => {
    const s = swells[i];
    if (!s) return;
    let on = 0;
    eachPoint(root, s, (g) => {
      total[i]++;
      if (from[g] >= 0 && crew[from[g]] === crew[i]) on++;
    });
    under[i] = total[i] ? on / total[i] : 1;
    if (k.kind !== 'shape' || under[i] > 0.86) return;
    eachPoint(root, s, (g) => {
      if (from[g] >= 0) hidden[from[g]]++;
      from[g] = i;
    });
  });

  // then build, back to front
  const world = field();
  let local = world;
  let base = 0;
  let who: Part | undefined;
  /** A figure in a scene is a body of its own, standing on whatever is behind it. */
  const enter = (i: number) => {
    who = crew[i];
    base = 0;
    local = world;
    if (!who || build === 'card') return;
    let [sum, on, all] = [0, 0, 0];
    for (let j = i; j < art.marks.length && crew[j] === who; j++) {
      const s = swells[j];
      if (s) eachPoint(world, s, (g) => {
        all++;
        if (world.top[g] === world.top[g]) (on++, (sum += world.top[g]));
      });
    }
    base = on ? (sum / on) * Math.min(1, (on / all) * 1.3) + 3 : 0;
    if (build === 'brick') base = Math.round(base / BRICK) * BRICK;
    local = field();
  };

  art.marks.forEach((k, i) => {
    if (crew[i] !== who) enter(i);
    const bone = boneOf(k);
    const rgb = rgbOf(k.fill);
    const id = (i % 250) + 1;
    const [keep, most, kind] = PROUD[k.kind];
    spread[bone].push(...k.pts.map((p) => p[0]));

    if (k.kind === 'line') return line(k, bone, rgb);
    const s = swells[i];
    if (!s) return;
    const solid = k.kind === 'shape';
    const cap = solid ? (s.hard ? Math.min(12 * u, s.thick * 0.5) : most * u) : most;
    const much = keep * (solid ? fat : 1);
    const rise = (h: number) => much * soft(h, cap);
    const q = under[i];
    // the ground it lies on
    let [sum, on] = [0, 0];
    eachPoint(local, s, (g) => {
      if (local.top[g] === local.top[g]) (on++, (sum += local.top[g]));
    });
    const ground = on ? sum / on : 0;
    const high = rise(s.most);
    // sits on something: sink in. Partly covered by what comes later: step back. Otherwise a small step forward.
    const back = total[i] ? Math.min(1, (hidden[i] / total[i]) * 1.8) : 0;
    const z0 = q > 0.86 ? ground - high * 0.4 : q * q * ground * 0.6 + (solid ? high * (0.14 * Math.min(1, q * 4) - 0.75 * back) : 0);
    const lift = solid ? 0.7 : 0.35;

    if (build === 'card') return card(k, s, bone, rgb, id, kind);

    const front = (x: number, y: number, h: number): [z: number, free: number, t: number] => {
      const p = rise(h);
      const t = local.at(x, y);
      let z: number;
      let free = 1;
      if (t !== t) z = z0 + (solid ? p : p + 0.5);
      else if (solid) {
        const [a, b] = [z0 + p, t + lift + p * 0.35];
        const d = a - b;
        const m = Math.sqrt(d * d + 20);
        z = (a + b + m) / 2;
        free = (1 + d / m) / 2;
      } else {
        z = t + lift + p;
        free = 0;
      }
      if (local !== world) {
        const w = world.at(x, y);
        if (w === w && w + lift > z + base) {
          z = w + lift - base;
          free *= 0.5;
        }
      }
      return [z, free, t];
    };
    const store = (g: number, z: number, own: number) => {
      local.top[g] = z;
      local.id[g] = own;
      if (local !== world) {
        world.top[g] = z + base;
        world.id[g] = own;
      }
    };
    /** Marks with no outline count as part of what they are painted on. */
    const ownerAt = (x: number, y: number) => (solid ? id : local.owner(x, y));
    const heights: [number, number, number, number, number][] = [];
    eachPoint(local, s, (g, x, y, h) => heights.push([g, x, y, front(x, y, h)[0], ownerAt(x, y)]));

    if (build === 'brick') brick(k, heights, bone, rgb, id, kind, (z, x, y) => (solid && q < 0.86 ? z0 - rise(heightAt(s, x, y)) * 0.9 : z - BRICK));
    else puff();
    for (const [g, , , z, own] of heights) store(g, z, own);

    function puff() {
      const s = swells[i]!;
      const n = s.x.length;
      const start = mesh.place.length / 3;
      const own = solid ? id : local.owner(s.x[n >> 1], s.y[n >> 1]);
      const [zs, bs] = [new Float32Array(n), new Float32Array(n)];
      const whole = solid && q <= 0.86;
      for (let v = 0; v < n; v++) {
        const [x, y, h] = [s.x[v], s.y[v], s.up[v]];
        const [z, free, t] = front(x, y, h);
        zs[v] = z;
        const bend = much * softSlope(h, cap);
        // leaning with the form itself, or with what it lies on
        const m1 = Math.hypot(s.gx[v] * bend, s.gy[v] * bend, h) || 1;
        let [nx, ny, nz] = [(s.gx[v] * bend) / m1, (s.gy[v] * bend) / m1, h / m1 + (solid ? 0 : 1.4)]; // paint has soft edges
        if (free < 0.99 && t === t) {
          const [lx, ly] = local.lean(x, y, t);
          const tilt = solid ? 0.35 : 0.8;
          const m = Math.hypot(s.gx[v], s.gy[v], h) || 1;
          const [px, py] = [-lx + (s.gx[v] / m) * tilt, -ly + (s.gy[v] / m) * tilt];
          const m2 = Math.hypot(px, py, 1);
          nx = nx * free + (px / m2) * (1 - free);
          ny = ny * free + (py / m2) * (1 - free);
          nz = nz * free + (1 / m2) * (1 - free);
        }
        mesh.add(x, y, z + base, nx, ny, nz, kind, rgb, own, bone, 1 - Math.min(1, h / s.most));
        bs[v] = whole ? Math.min(z0 - rise(h) * 0.92, z - 0.4) : z - (solid ? 3 : 1.4);
      }
      for (const v of s.tris) mesh.tris.push(start + v);
      if (whole) {
        const behind = mesh.place.length / 3;
        for (let v = 0; v < n; v++) {
          const bend = much * softSlope(s.up[v], cap);
          mesh.add(s.x[v], s.y[v], bs[v] + base, s.gx[v] * bend, s.gy[v] * bend, -s.up[v] - 0.001, kind, rgb, own, bone, 1 - Math.min(1, s.up[v] / s.most));
        }
        for (const v of s.tris) mesh.tris.push(behind + v);
      }
      // close the gap between front and back along the outline
      for (let e = 0; e < s.rim.length; e += 2) {
        const [a, b] = [s.rim[e], s.rim[e + 1]];
        if (zs[a] - bs[a] < 0.45 && zs[b] - bs[b] < 0.45) continue;
        const side = (v: number, z: number) => mesh.add(s.x[v], s.y[v], z + base, s.gx[v], s.gy[v], 0.001, kind, rgb, own, bone, 1);
        mesh.quad(side(a, zs[a]), side(b, zs[b]), side(b, bs[b]), side(a, bs[a]));
      }
    }
  });

  /** Ink is a cord that lies on the drawing and hangs free past its edge. */
  function line(k: Mark, bone: number, rgb: number[]) {
    const r = 1.8 * k.w * (build === 'puff' ? weight : 1);
    const path = flatten(k.pts, false, build === 'brick' ? BRICK * 0.7 : Math.max(2.2, r * 0.7));
    const flat = Math.min(r, 3.4);
    let zs = path.map(([x, y]) => local.at(x, y));
    const owners = path.map(([x, y], i) => (zs[i] === zs[i] ? local.owner(x, y) : 0));
    // past the edge it keeps the height it left with
    let last = NaN;
    for (const step of [1, -1]) for (let i = step > 0 ? 0 : zs.length - 1; i >= 0 && i < zs.length; i += step) zs[i] === zs[i] ? (last = zs[i]) : (zs[i] = last);
    zs = zs.map((z) => (z === z ? z : 0));
    const calm = zs.map((z, i) => Math.max(z, ((zs[i - 1] ?? z) + z + (zs[i + 1] ?? z)) / 3));
    if (local !== world) calm.forEach((z, i) => {
      const w = world.at(path[i][0], path[i][1]);
      if (w - base > z) calm[i] = w - base;
    });
    const touched = new Map<number, [number, number]>();
    const press = (extra: number) => path.forEach(([x, y], i) => {
      const reach = Math.max(r, local.cell * 0.72);
      for (const [g, px, py] of local.points(x - reach, y - reach, x + reach, y + reach)) {
        if (Math.hypot(px - x, py - y) > reach) continue;
        touched.set(g, [calm[i] + extra, owners[i]]);
      }
    });
    if (build === 'card') {
      const deep = Math.max(...calm) + 1.6;
      calm.fill(deep);
    }
    if (build === 'brick') {
      press(BRICK * 0.34);
      brick(k, [...touched].map(([g, [z, own]]) => [g, local.x0 + (g % local.nx) * local.cell, local.y0 + Math.floor(g / local.nx) * local.cell, z, own]), bone, rgb, 0, INKED, (z) => z - BRICK);
    } else {
      press(flat * (build === 'card' ? 0.2 : 0.8));
      const sides = r > 6 ? 10 : 6;
      const deep = build === 'card' ? 0.7 : flat;
      const ring = (x: number, y: number, z: number, dx: number, dy: number, size: number, lean: number, own: number) => {
        const first = mesh.place.length / 3;
        for (let a = 0; a < sides; a++) {
          const [c, s] = [Math.cos((a / sides) * Math.PI * 2), Math.sin((a / sides) * Math.PI * 2)];
          mesh.add(x - dy * c * r * size, y + dx * c * r * size, z + base + s * deep * size, -dy * c + dx * lean, dx * c + dy * lean, s, INKED, rgb, own, bone);
        }
        return first;
      };
      let prev = -1;
      const join = (next: number) => {
        if (prev >= 0) for (let a = 0; a < sides; a++) mesh.quad(prev + a, prev + ((a + 1) % sides), next + ((a + 1) % sides), next + a);
        prev = next;
      };
      path.forEach(([x, y], i) => {
        const [p, n] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]];
        const m = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1;
        const [dx, dy] = [(n[0] - p[0]) / m, (n[1] - p[1]) / m];
        const z = calm[i] + deep * 0.45;
        const cap = (way: number) => { for (const t of way < 0 ? [0.98, 0.7] : [0.7, 0.98]) join(ring(x + dx * way * r * t, y + dy * way * r * t, z, dx, dy, Math.sqrt(1 - t * t), way * t, owners[i])); };
        if (!i) cap(-1);
        join(ring(x, y, z, dx, dy, 1, 0, owners[i]));
        if (i === path.length - 1) cap(1);
      });
    }
    for (const [g, [z, own]] of touched) {
      local.top[g] = Math.max(z, local.top[g] === local.top[g] ? local.top[g] : -1e9);
      local.id[g] = own;
      if (local !== world) {
        world.top[g] = local.top[g] + base;
        world.id[g] = own;
      }
    }
  }

  /** A flat piece of card, laid on top of whatever it touches. */
  function card(k: Mark, s: Swell, bone: number, rgb: number[], id: number, kind: number) {
    const small = k.kind !== 'shape';
    let under = -1e9;
    eachPoint(world, s, (g) => {
      if (world.top[g] > under) under = world.top[g];
    });
    if (under < -1e8) under = Math.max(-1e9, ...s.x.map((x, v) => world.at(x, s.y[v])).filter((z) => z === z));
    const z = under < -1e8 ? 0 : under + (small ? 1.1 : 4.6) * Math.sqrt(u);
    const deep = small ? 0.9 : 2.4;
    const n = s.x.length;
    const start = mesh.place.length / 3;
    const own = small ? world.owner(s.x[n >> 1], s.y[n >> 1]) : id;
    for (const [level, face] of [[z, 1], [z - deep, -1]]) for (let v = 0; v < n; v++) mesh.add(s.x[v], s.y[v], level, 0, 0, face, kind, rgb, own, bone, 1 - Math.min(1, s.up[v] / s.most));
    for (const v of s.tris) mesh.tris.push(start + v);
    for (const v of s.tris) mesh.tris.push(start + n + v);
    for (let e = 0; e < s.rim.length; e += 2) {
      const side = (v: number, level: number) => mesh.add(s.x[v], s.y[v], level, s.gx[v], s.gy[v], 0.001, kind === SKIN ? EDGE : kind, rgb, own, bone, 1);
      const [a, b] = [s.rim[e], s.rim[e + 1]];
      mesh.quad(side(a, z), side(b, z), side(b, z - deep), side(a, z - deep));
    }
    eachPoint(world, s, (g) => {
      world.top[g] = z;
      world.id[g] = own;
    });
  }

  /** Columns of bricks, showing only the faces that can be seen. */
  function brick(k: Mark, cells: [number, number, number, number, number][], bone: number, rgb: number[], id: number, kind: number, bottom: (z: number, x: number, y: number) => number) {
    const solid = k.kind === 'shape';
    if (!cells.length && k.closed) {
      // too small for the grid: one brick where its middle is
      const [mx, my] = [k.pts.reduce((a, p) => a + p[0], 0) / k.pts.length, k.pts.reduce((a, p) => a + p[1], 0) / k.pts.length];
      const [gx, gy] = [Math.round((mx - world.x0) / BRICK), Math.round((my - world.y0) / BRICK)];
      const [x, y] = [world.x0 + gx * BRICK, world.y0 + gy * BRICK];
      const t = local.at(x, y);
      if (k.kind === 'glint' && k.pts.length && Math.hypot(k.pts[0][0] - mx, k.pts[0][1] - my) < 1.6) return;
      cells.push([gy * world.nx + gx, x, y, t === t ? t : 0, local.owner(x, y)]);
    }
    const snap = (z: number) => Math.round(z / BRICK) * BRICK;
    const map = new Map<number, [number, number]>();
    for (const c of cells) {
      const t = local.at(c[1], c[2]);
      // paint is a thin tile, forms are whole bricks
      c[3] = solid ? Math.max(snap(c[3]), t === t ? snap(t) + (t > snap(t) ? BRICK : 0) : -1e9) : (t === t ? t : 0) + BRICK * (k.kind === 'line' ? 0.3 : k.kind === 'dot' ? 0.5 : 0.18);
      const low = solid ? Math.min(snap(bottom(c[3], c[1], c[2])), c[3] - BRICK) : c[3] - BRICK * 0.6;
      map.set(c[0], [c[3], low]);
    }
    const e = BRICK / 2;
    for (const [g, x, y, , own] of cells) {
      const [hi, lo] = map.get(g)!;
      const face = (pts: number[][], n: number[]) => {
        const [a, b, c, d] = pts.map((p) => mesh.add(p[0], p[1], p[2] + base, n[0], n[1], n[2], kind, rgb, solid ? id : own, bone));
        mesh.quad(a, b, c, d);
      };
      face([[x - e, y - e, hi], [x + e, y - e, hi], [x + e, y + e, hi], [x - e, y + e, hi]], [0, 0, 1]);
      face([[x - e, y - e, lo], [x + e, y - e, lo], [x + e, y + e, lo], [x - e, y + e, lo]], [0, 0, -1]);
      for (const [dx, dy, step] of [[1, 0, 1], [-1, 0, -1], [0, 1, world.nx], [0, -1, -world.nx]]) {
        const next = map.get(g + step);
        const wall = (a: number, b: number) => face([[x + dx * e - dy * e, y + dy * e - dx * e, a], [x + dx * e + dy * e, y + dy * e + dx * e, a], [x + dx * e + dy * e, y + dy * e + dx * e, b], [x + dx * e - dy * e, y + dy * e - dx * e, b]], [dx, dy, 0]);
        if (!next) wall(lo, hi);
        else {
          if (next[0] < hi) wall(Math.max(lo, next[0]), hi);
          if (next[1] > lo) wall(lo, Math.min(hi, next[1]));
        }
      }
    }
  }

  bones.forEach((chain, b) => {
    const mid = spread[b].reduce((sum, x) => sum + x, 0) / (spread[b].length || 1);
    for (const bone of chain) bone.side = Math.sign(mid - bone.part.x) || 1;
  });
  const box = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9 };
  for (let v = 0; v < mesh.place.length; v += 3) {
    const [x, y, z] = [mesh.place[v], -mesh.place[v + 1], mesh.place[v + 2]];
    if (x < box.x0) box.x0 = x;
    if (x > box.x1) box.x1 = x;
    if (y < box.y0) box.y0 = y;
    if (y > box.y1) box.y1 = y;
    if (z < box.z0) box.z0 = z;
    if (z > box.z1) box.z1 = z;
  }
  return { ...mesh.pack(), bones, box };
}
