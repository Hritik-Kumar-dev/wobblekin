import type { MotionId, Part } from '../types.ts';

// The motions of motion.ts, worked out in numbers, with depth where it helps: wings fold, tails swing round.

/** Three rows of four: a turn, a stretch and a step. */
export type Bone = Float32Array;
interface Step { rx?: number; ry?: number; rz?: number; x?: number; y?: number; z?: number; sx?: number; sy?: number; s?: number }

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const part = (t: number) => t - Math.floor(t);
/** There and back again: 0 to 1 to 0, softly. */
const sway = (t: number, d: number) => {
  const p = part(t / d / 2) * 2;
  return ease(p < 1 ? p : 2 - p);
};
/** A value that passes through these stops, softly. */
const through = (t: number, stops: [number, number][]) => {
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], ease((t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1)));
  return stops[stops.length - 1][1];
};
const fade = (t: number) => through(t, [[0, 0], [0.25, 1], [0.6, 1], [1, 0]]);

const MOVES: Record<MotionId, (t: number, m: number, side: number, back: boolean) => Step> = {
  breathe: (t) => { const k = sway(t, 1.8); return { sx: 1 + 0.018 * k, sy: 1 - 0.03 * k }; },
  hop: (t, m) => {
    const p = part(t / 1.5);
    const y = through(p, [[0, 0], [0.08, 0], [0.26, 1], [0.43, 0], [1, 0]]);
    const s = through(p, [[0, 0], [0.08, 1], [0.26, -0.5], [0.43, 0.8], [0.52, 0], [1, 0]]);
    return { y: y * m * 2.4, sx: 1 + s * 0.05, sy: 1 - s * 0.08 };
  },
  waddle: (t) => { const k = sway(t, 0.7) * 2 - 1; return { rz: 2.6 * k, ry: 7 * k }; },
  sway: (t) => { const k = sway(t, 2.6) * 2 - 1; return { rz: 2.2 * k, rx: 2 * k }; },
  tilt: (t) => ({ rz: 3.5 * (sway(t, 1.7) * 2 - 1) }),
  float: (t, m) => { const k = sway(t, 2.4) * 2 - 1; return { y: m * k, rz: -1.2 * k, rx: 3 * k }; },
  swim: (t, m) => { const k = sway(t, 2) * 2 - 1; return { x: -m * k, rz: 1.6 * k, ry: 9 * k }; },
  rumble: (t, m) => ({ y: m * 0.35 * Math.sin((t * TAU) / 0.32), rz: 0.4 * Math.sin((t * TAU) / 0.21) }),
  pulse: (t) => ({ s: 1 + 0.07 * sway(t, 0.9) }),
  squish: (t) => { const k = sway(t, 0.95); return { sx: mix(0.98, 1.045, k), sy: mix(1.02, 0.94, k) }; },
  spin: (t) => ({ rz: -(t / 9) * 360 }),
  blink: (t) => { const p = part(t / 4.4); return { sy: p < 0.94 ? 1 : mix(1, 0.08, 1 - Math.abs(p - 0.965) / 0.035) }; },
  wag: (t, _m, side) => { const k = sway(t, 0.42) * 2 - 1; return { rz: 7 * k, ry: 16 * k * side }; },
  swing: (t, _m, side) => { const k = sway(t, 1.3) * 2 - 1; return { rz: 5 * k, ry: 6 * k * side }; },
  wave: (t) => ({ rz: 12 * (sway(t, 0.45) * 2 - 1) }),
  // wings fold back around the body instead of getting narrower
  flap: (t, _m, side) => ({ ry: side * mix(-14, 56, sway(t, 0.28)) }),
  beat: (t, _m, side) => { const k = sway(t, 0.16) * 2 - 1; return { rz: 8 * k, ry: 24 * k * side }; },
  roll: (t) => ({ rz: -(t / 1.6) * 360 }),
  flicker: (t) => { const k = sway(t, 0.22); return { sx: mix(1.04, 0.95, k), sy: mix(0.92, 1.1, k) }; },
  fall: (t, m) => { const p = part(t / 1.1); return { y: -mix(-0.6, 1, p) * m, s: fade(p) }; },
  rise: (t, m) => { const p = part(t / 2.8); return { y: mix(-0.6, 1, p) * m, s: fade(p) }; },
  drift: (t, m) => ({ x: m * (sway(t, 3.4) * 2 - 1) }),
  look: (t, m) => ({ x: m * through(part(t / 4.8), [[0, 0], [0.2, 0], [0.26, 1], [0.48, 1], [0.54, -1], [0.78, -1], [0.84, 0], [1, 0]]) }),
  twinkle: (t) => { const k = sway(t, 0.8); return { s: mix(1, 0.6, k), rz: 20 * k }; },
  glow: (t) => ({ s: mix(1, 0.92, sway(t, 1.1)) }),
};

/** Work out one part and put it on the end of a chain. `out` starts as whatever the chain has so far. */
export function bend(out: Bone, { motion, x, y, m, delay, back }: Part, side: number, t: number, gaze: readonly [number, number]) {
  // the mirrored half of a pair swings the other way
  const s = MOVES[motion](t - delay, m, side, !!back);
  const flip = back ? -1 : 1;
  const [px, py] = [x, -y];
  const [a, b, c] = [(s.rx ?? 0) * RAD, (s.ry ?? 0) * RAD * (motion === 'flap' ? 1 : flip), (s.rz ?? 0) * RAD * flip];
  const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  const all = s.s ?? 1;
  const [kx, ky, kz] = [(s.sx ?? 1) * all, (s.sy ?? 1) * all, all];
  let [mx, my] = [s.x ?? 0, s.y ?? 0];
  if (motion === 'blink') {
    mx += gaze[0];
    my += gaze[1];
  }
  // turn about x, then y, then z
  const r = [
    cc * cb * kx, (cc * sb * sa - sc * ca) * ky, (cc * sb * ca + sc * sa) * kz,
    sc * cb * kx, (sc * sb * sa + cc * ca) * ky, (sc * sb * ca - cc * sa) * kz,
    -sb * kx, cb * sa * ky, cb * ca * kz,
  ];
  const d = [px + mx - r[0] * px - r[1] * py, py + my - r[3] * px - r[4] * py, (s.z ?? 0) - r[6] * px - r[7] * py];
  const o = out.slice();
  for (let i = 0; i < 3; i++) {
    const [p, q, w] = [o[i * 4], o[i * 4 + 1], o[i * 4 + 2]];
    for (let j = 0; j < 3; j++) out[i * 4 + j] = p * r[j] + q * r[3 + j] + w * r[6 + j];
    out[i * 4 + 3] = p * d[0] + q * d[1] + w * d[2] + o[i * 4 + 3];
  }
}
