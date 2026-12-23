import type { Skeleton, Vec } from './sculpt.ts';

const RAD = Math.PI / 180;
/** Where every joint is right now. Turns are in degrees, about x, then y, then z. */
export class Pose {
  bones: Skeleton;
  turns: Float32Array;
  moves: Float32Array;
  sizes: Float32Array;
  /** Three rows of four for each joint: from where a joint was made to where it is. */
  skin: Float32Array;
  #world: Float32Array;
  constructor(bones: Skeleton) {
    const n = bones.joints.length;
    this.bones = bones;
    [this.turns, this.moves, this.sizes] = [new Float32Array(n * 3), new Float32Array(n * 3), new Float32Array(n).fill(1)];
    [this.skin, this.#world] = [new Float32Array(n * 12), new Float32Array(n * 12)];
  }
  clear() {
    this.turns.fill(0);
    this.moves.fill(0);
    this.sizes.fill(1);
  }
  turn(name: string, x = 0, y = 0, z = 0) {
    const i = this.bones.of(name) * 3;
    this.turns[i] += x;
    this.turns[i + 1] += y;
    this.turns[i + 2] += z;
  }
  move(name: string, x = 0, y = 0, z = 0) {
    const i = this.bones.of(name) * 3;
    this.moves[i] += x;
    this.moves[i + 1] += y;
    this.moves[i + 2] += z;
  }
  scale(name: string, s: number) { this.sizes[this.bones.of(name)] *= s; }
  /** Turn a run of joints, each by what `fn` says for its place from 0 to 1. */
  chain(name: string, count: number, fn: (t: number, i: number) => [number, number, number]) {
    for (let i = 0; i < count; i++) this.turn(`${name}${i}`, ...fn(i / (count - 1 || 1), i));
  }
  solve() {
    const { joints } = this.bones;
    const [w, s] = [this.#world, this.skin];
    joints.forEach((j, i) => {
      const [a, b, c] = [this.turns[i * 3] * RAD, this.turns[i * 3 + 1] * RAD, this.turns[i * 3 + 2] * RAD];
      const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
      const k = this.sizes[i];
      const r = [cc * cb * k, (cc * sb * sa - sc * ca) * k, (cc * sb * ca + sc * sa) * k, sc * cb * k, (sc * sb * sa + cc * ca) * k, (sc * sb * ca - cc * sa) * k, -sb * k, cb * sa * k, cb * ca * k];
      const from = j.parent < 0 ? [0, 0, 0] : joints[j.parent].at;
      const d = [0, 1, 2].map((q) => j.at[q] - from[q] + this.moves[i * 3 + q]);
      const o = i * 12;
      if (j.parent < 0) for (let q = 0; q < 3; q++) { w.set(r.slice(q * 3, q * 3 + 3), o + q * 4); w[o + q * 4 + 3] = d[q]; }
      else {
        const p = j.parent * 12;
        for (let q = 0; q < 3; q++) {
          const [x, y, z] = [w[p + q * 4], w[p + q * 4 + 1], w[p + q * 4 + 2]];
          for (let e = 0; e < 3; e++) w[o + q * 4 + e] = x * r[e] + y * r[3 + e] + z * r[6 + e];
          w[o + q * 4 + 3] = x * d[0] + y * d[1] + z * d[2] + w[p + q * 4 + 3];
        }
      }
      for (let q = 0; q < 3; q++) {
        const [x, y, z] = [w[o + q * 4], w[o + q * 4 + 1], w[o + q * 4 + 2]];
        s[o + q * 4] = x;
        s[o + q * 4 + 1] = y;
        s[o + q * 4 + 2] = z;
        s[o + q * 4 + 3] = w[o + q * 4 + 3] - x * j.at[0] - y * j.at[1] - z * j.at[2];
      }
    });
  }
  /** Where a point that belongs to a joint has gone. */
  where(name: string, at?: Vec): Vec {
    const i = this.bones.of(name);
    const p = at ?? this.bones.joints[i].at;
    const o = i * 12;
    return [0, 1, 2].map((q) => this.skin[o + q * 4] * p[0] + this.skin[o + q * 4 + 1] * p[1] + this.skin[o + q * 4 + 2] * p[2] + this.skin[o + q * 4 + 3]) as Vec;
  }
  /** Which way a direction that belongs to a joint now points. */
  way(name: string, d: Vec): Vec {
    const o = this.bones.of(name) * 12;
    return [0, 1, 2].map((q) => this.skin[o + q * 4] * d[0] + this.skin[o + q * 4 + 1] * d[1] + this.skin[o + q * 4 + 2] * d[2]) as Vec;
  }
}
