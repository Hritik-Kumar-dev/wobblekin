import { rgb } from './sculpt.ts';
import type { Rgb, Vec } from './sculpt.ts';

/** flame, spark, petal, bubble, snow, mist, ring, star */
export const DUST = { flame: 0, spark: 1, petal: 2, bubble: 3, snow: 4, mist: 5, ring: 6, star: 7 } as const;
interface Speck { kind: number; at: Vec; v: Vec; size: number; grow: number; tone: Vec; strength: number; age: number; life: number; seed: number; turn: number; spin: number; rise: number; drag: number; wild: number; streak: number }
export interface SpeckOptions {
  at: Vec; v?: Vec; size: number;
  /** Size at the end, as a share of the start. */
  grow?: number;
  color: Rgb;
  strength?: number; life: number;
  /** Lift or fall. */
  rise?: number; drag?: number;
  /** How much the air throws it about. */
  wild?: number;
  streak?: number; spin?: number;
}
const MOST = 2600;
export const any = (a = 1, b?: number) => (b === undefined ? (Math.random() - 0.5) * 2 * a : a + Math.random() * (b - a));
export const jitter = (p: Vec, r: number): Vec => [p[0] + any(r), p[1] + any(r), p[2] + any(r)];

/** Everything loose in the air. */
export class Dust {
  specks: Speck[] = [];
  data = new Float32Array(MOST * 16);
  count = 0;
  #owed = new Map<string, number>();
  /** How much the device can take, 0 to 1. */
  share = 1;
  add(kind: keyof typeof DUST, o: SpeckOptions) {
    if (this.specks.length >= MOST) return;
    this.specks.push({ kind: DUST[kind], at: [...o.at], v: o.v ? [...o.v] : [0, 0, 0], size: o.size, grow: o.grow ?? 1, tone: rgb(o.color), strength: o.strength ?? 1, age: 0, life: o.life * any(0.75, 1.25), seed: Math.random(), turn: kind === 'flame' ? any(0.35) : any(Math.PI), spin: any(o.spin ?? 0), rise: o.rise ?? 0, drag: o.drag ?? 1, wild: o.wild ?? 0, streak: o.streak ?? 0 });
  }
  /** Call `fn` this many times a second, on average. */
  every(name: string, rate: number, dt: number, fn: () => void) {
    let owed = (this.#owed.get(name) ?? Math.random()) + rate * dt * this.share;
    for (; owed >= 1; owed--) fn();
    this.#owed.set(name, owed);
  }
  step(dt: number, t: number) {
    this.specks = this.specks.filter((s) => (s.age += dt) < s.life);
    for (const s of this.specks) {
      const k = Math.exp(-s.drag * dt);
      const [x, y, z] = s.at;
      if (s.wild) {
        // swirling air
        s.v[0] += (Math.sin(y * 4.1 + t * 1.7 + s.seed * 9) + Math.sin(z * 6.3 - t * 2.3)) * s.wild * dt;
        s.v[1] += (Math.sin(z * 4.7 + t * 1.3) + Math.sin(x * 5.9 + t * 2.1 + s.seed * 5)) * s.wild * dt * 0.6;
        s.v[2] += (Math.sin(x * 4.3 - t * 1.9 + s.seed * 7) + Math.sin(y * 6.1 + t)) * s.wild * dt;
      }
      s.v[1] += s.rise * dt;
      for (let i = 0; i < 3; i++) {
        s.v[i] *= k;
        s.at[i] += s.v[i] * dt;
      }
      s.turn += s.spin * dt;
    }
  }
  pack() {
    this.count = Math.min(MOST, this.specks.length);
    // smoke first, so light shines over it
    this.specks.sort((a, b) => Number(b.kind === DUST.mist) - Number(a.kind === DUST.mist));
    for (let i = 0; i < this.count; i++) {
      const s = this.specks[i];
      const a = s.age / s.life;
      const fade = Math.min(1, a * 8) * Math.min(1, (1 - a) * 3);
      this.data.set([...s.at, s.size * (1 + (s.grow - 1) * a), ...s.tone, s.strength * fade, s.kind, a, s.seed, s.turn, ...s.v, s.streak], i * 16);
    }
    return this.data.subarray(0, this.count * 16);
  }
}
