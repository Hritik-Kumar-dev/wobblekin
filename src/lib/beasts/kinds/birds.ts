import { beast } from '../beast.ts';
import type { Mood } from '../beast.ts';
import { any, jitter } from '../dust.ts';
import type { Pose } from '../pose.ts';
import { Clay, M, add, along, blend, card, clamp, curve, eyeball, lerp, mottle, ramp, rgb, scatter, share, smooth, spike, times, tube, unit } from '../sculpt.ts';
import type { Corner, Hold, Mesh, Rgb, Skeleton, Steps, Vec } from '../sculpt.ts';

type Tip = { joint: string; at: Vec };
const flip = (s: number) => (p: Vec): Vec => [p[0] * s, p[1], p[2]];

type Tone = (t: number, rand: number) => Vec;
interface WingTones { long: Tone; coverts: Tone; small: Tone }
interface WingShape { reach: number; long: number; width: number; /** How far apart the tips of the hand feathers stand. */ fingers: number }
/** A spread wing, feathered the way a real one is: ten long feathers fanned from the hand, more along the arm, then four rows laid over their roots and round the front edge. */
function wing(mesh: Mesh, s: Skeleton, side: 1 | -1, tones: WingTones, { reach, long, width, fingers }: WingShape, tips: Tip[] = []) {
  const name = side > 0 ? 'L' : 'R';
  const m = flip(side);
  const arm: Vec[] = ([[0.12, 0.19, -0.04], [0.46, 0.36, -0.1], [0.92, 0.36, -0.06], [1.2, 0.52, -0.05]] as Vec[]).map(([x, y, z]) => [0.12 + (x - 0.12) * reach, 0.19 + (y - 0.19) * reach, z]);
  s.add(`shoulder${name}`, m(arm[0]), 'chest');
  s.add(`elbow${name}`, m(arm[1]), `shoulder${name}`);
  s.add(`wrist${name}`, m(arm[2]), `elbow${name}`);
  s.add(`hand${name}`, m(arm[3]), `wrist${name}`);
  const joints = ['shoulder', 'elbow', 'wrist', 'hand'].map((j) => s.of(j + name));
  const N = 60;
  const bone = curve(arm, N);
  const holdAt = (t: number): Hold => {
    const p = clamp(t) * 2.999;
    const i = Math.min(2, Math.floor(p));
    const k = smooth(0.55, 1, p - i);
    return i === 2 ? [[joints[2], 1 - k * 0.7], [joints[3], k * 0.7]] : [[joints[i], 1 - k], [joints[i + 1], k]];
  };
  const on = (t: number) => { const p = clamp(t) * (N - 1); const i = Math.min(N - 2, Math.floor(p)); return blend(bone[i], bone[i + 1], p - i); };
  const run = (t: number) => { const i = Math.min(N - 2, Math.floor(clamp(t) * (N - 1))); return unit(add(bone[i + 1], bone[i], -1)); };
  /** t runs from the body to the wing tip; the fan turns from hanging down to pointing out. */
  const fan = (t: number, open = 1): Vec => {
    const a = (lerp(-100, -100 + 172 * open, Math.pow(t, 1.5)) * Math.PI) / 180;
    return [Math.cos(a), Math.sin(a), -0.1];
  };
  const [thick, deep] = [(t: number) => lerp(0.03, 0.008, Math.pow(t, 0.8)) * reach, (t: number) => lerp(0.05, 0.014, t) * reach];
  tube(mesh, { line: bone.map(m), wide: thick, high: deep, hold: holdAt, color: () => tones.small(0, 0.5), matter: M.skin, sides: 12, lay: () => [[0, 0, 1], 1] });
  const row = (count: number, from: number, to: number, len: (t: number) => number, wide: (t: number) => number, z: number, tone: Tone, flex: number, curl: number, o: { mark?: boolean; droop?: number } = {}) => {
    for (let i = 0; i < count; i++) {
      const t = lerp(from, to, i / (count - 1));
      const hold = holdAt(t);
      for (const face of z > 0.004 ? [1, -1] : [1]) {
        const r = (mottle(i * 7.31 + 0.5, face * 3.7 + 9.5, z * 900 + 1.5) - 0.12) * 1.3;
        const p = add(on(t), fan(t), (o.droop ?? 0) * reach);
        const l = len(t) * lerp(0.94, 1.06, r);
        card(mesh, {
          at: m([p[0], p[1], p[2] + face * z - i * 0.0009]), dir: m(add(fan(t), [r - 0.5, 0.5 - r, 0], z > 0.004 ? 0.22 : 0.05)), face: [0, 0, face], len: l, wide: wide(t) * width, curl: -0.2 * face * curl, sweep: -0.32 * side * face * curl * lerp(0.3, 1, t),
          color: (v) => tone(v, r), matter: M.feather, hold, flex, segments: l > 0.4 ? 10 : 5, arch: 0.24, extra: r,
        });
      }
      if (o.mark) tips.push({ joint: t > 0.66 ? `wrist${name}` : t > 0.33 ? `elbow${name}` : `shoulder${name}`, at: m(add(on(t), fan(t), len(t) * 0.82)) });
    }
  };
  // the hand: slim feathers that part like fingers
  row(10, 0.7, 1, (t) => long * lerp(0.9, 1.12, Math.sin((t - 0.7) * 7.4)), (t) => lerp(0.115, 0.115 - 0.035 * fingers, (t - 0.7) / 0.3), 0, tones.long, 0.55, 1, { mark: true });
  // the arm: broad ones that overlap into a sail
  row(17, 0.05, 0.69, (t) => long * lerp(0.5, 0.86, t * 1.4), () => 0.122, 0.002, tones.long, 0.4, 0.7, { mark: true });
  // Coverts, each row shorter than the one it lies on. No two feathers quite line up.
  const lengths = [0.55, 0.42, 0.31, 0.225, 0.155];
  lengths.forEach((l, j) => row(26 + j * 7, 0.02, 0.985, (t) => long * l * lerp(0.82, 1.04, t), () => 0.092 - j * 0.0095, 0.0065 + j * 0.0055, j < 2 ? tones.coverts : tones.small, 0.24 / (j + 1), 0.75));
  // small feathers turning over the front edge
  for (let j = 0; j < 7; j++) for (let i = 0; i < 84; i++) {
    const r = mottle(i * 5.13 + 0.5, j * 4.7 + 0.5, side + 2.5);
    const t = clamp((i + (j % 2) / 2 + (r - 0.5) * 0.7) / 85);
    const a = (j / 6) * Math.PI * 1.1 - Math.PI * 0.55; // 0 is the front edge
    const d = run(t);
    const lead = along([0, 1, 0], d);
    const n = unit(add(times(lead, Math.cos(a)), [0, 0, 1], Math.sin(a)));
    const p = add(add(on(t), lead, Math.cos(a) * deep(t)), [0, 0, 1], Math.sin(a) * thick(t));
    const back = Math.min(1, Math.abs(a) / 1.2);
    const way = along(add(times(d, lerp(0.9, 0.3, back)), fan(t), lerp(0.4, 1, back)), n);
    const l = lerp(0.045, 0.088, back) * lerp(1.1, 0.7, t) * reach * lerp(0.8, 1.2, r);
    card(mesh, { at: m(p), dir: m(add(add(way, n, 0.07), [r - 0.5, 0.5 - r, 0], 0.35)), face: m(n), len: l, wide: l * 0.56, curl: -0.25, color: (v) => tones.small(v, r), matter: M.feather, hold: holdAt(t), segments: 3, arch: 0.35, extra: r });
  }
}

/** Beat both wings: the arm leads, the hand follows. */
function flap(p: Pose, m: Mood, rate: number, deep: number, rest: number) {
  const w = m.t * rate;
  for (const [n, s] of [['L', 1], ['R', -1]] as const) {
    const a = Math.sin(w);
    p.turn(`shoulder${n}`, a * -6, s * (12 - Math.cos(w) * 13 * deep), s * (rest + a * 20 * deep));
    p.turn(`elbow${n}`, 0, s * Math.cos(w - 0.5) * -11 * deep, s * (-9 + Math.sin(w - 0.75) * 11 * deep));
    p.turn(`wrist${n}`, 0, s * Math.cos(w - 0.9) * -9 * deep, s * (-14 + Math.sin(w - 1.3) * 12 * deep));
    p.turn(`hand${n}`, 0, 0, s * (-8 + Math.sin(w - 1.8) * 9 * deep));
  }
}
/** A neck that follows the pointer a little at every joint, and a head that finishes the job. */
function gaze(p: Pose, m: Mood, neck: number, turn = 0, far = 46) {
  const [yaw, nod] = [m.x * far + turn, -m.y * 24];
  p.chain('neck', neck, () => [(nod * 0.35) / neck, (yaw * 0.5) / neck, 0]);
  p.turn('head', nod * 0.65, yaw * 0.5, -m.x * 7);
}

interface BodyTones { back: Rgb; breast: Rgb; throat: Rgb; crown: Rgb }
interface BodyShape { plump: number; /** Size of the skull. */ skull: number; /** Height where the colour of the throat gives way to the breast. */ bib: number; /** Narrow, pointed feathers on the neck, like an eagle's. */ hackles: boolean; brow: number; /** 1 for a long neck, less to bring the head down to the shoulders. */ neck: number }
/** Body, neck and head of a bird held upright, dressed in small feathers. */
function* torso(mesh: Mesh, s: Skeleton, c: BodyTones, o: BodyShape): Steps<(x: number, y: number, z: number) => Vec> {
  s.add('root', [0, 0, 0]);
  s.add('hip', [0, -0.22, -0.13], 'root');
  s.add('chest', [0, 0.1, 0.02], 'root');
  const Y = (y: number) => 0.29 + (y - 0.29) * o.neck;
  const neck: Vec[] = [[0, Y(0.29), 0.06], [0, Y(0.42), 0.045], [0, Y(0.54), 0.035], [0, Y(0.63), 0.06]];
  s.chain('neck', neck, 'chest');
  s.add('head', [0, Y(0.7) - 0.02, 0.1], 'neck3');
  const clay = new Clay(s);
  clay.base = { matter: M.skin, fur: 0, k: 0.12, color: c.breast };
  const p = o.plump;
  clay.ball('chest', [0, 0.11, 0.045], [0.16 * p, 0.2, 0.165 * p], { rot: [16, 0, 0] });
  clay.ball('hip', [0, -0.11, -0.04], [0.135 * p, 0.2, 0.135 * p], { rot: [26, 0, 0] });
  clay.limb('hip', [0, -0.24, -0.13], [0, -0.42, -0.25], 0.075, 0.028);
  clay.both((_k, _n, m) => {
    // where the wing leaves the body, and the thigh
    clay.ball('chest', m(0.105, 0.19, -0.01), [0.06, 0.085, 0.075], { k: 0.08 });
    clay.ball('hip', m(0.078 * p, -0.2, 0.012), [0.058, 0.12, 0.072], { k: 0.05, rot: [-8, 0, 0] });
    clay.limb('hip', m(0.08 * p, -0.27, 0.02), m(0.084 * p, -0.36, 0.03), 0.042, 0.022, { k: 0.04 });
  });
  const wide = [0.112, 0.082, 0.063, 0.056];
  neck.forEach((at, i) => { if (i) clay.limb(`neck${i - 1}`, neck[i - 1], at, wide[i - 1], wide[i], { k: 0.09 }); });
  const h = o.skull;
  const e = (x: number, y: number, z: number): Vec => [x * h, Y(0.7) + y * h, 0.1 + z * h];
  const head = new Clay(s);
  head.base = { matter: M.skin, fur: 0, k: 0.04, color: c.crown };
  head.limb('neck3', [0, Y(0.6), 0.05], e(0, -0.02, -0.02), 0.057, 0.055 * h);
  head.ball('head', e(0, 0.006, -0.008), [0.063 * h, 0.062 * h, 0.082 * h]);
  head.ball('head', e(0, -0.012, 0.055), [0.044 * h, 0.044 * h, 0.05 * h]);
  for (const k of [1, -1]) {
    head.limb('head', e(k * 0.027, 0.036, 0.078), e(k * 0.056, 0.03, 0.015), 0.011 * h * o.brow, 0.01 * h * o.brow, { k: 0.016 });
    head.ball('head', e(k * 0.056, 0.012, 0.046), 0.018 * h, { cut: true, k: 0.012 });
  }
  const tone = (at: Vec, n: Vec): Vec => {
    const front = smooth(-0.3, 0.3, n[2] + 0.1 + (mottle(at[0] * 20, at[1] * 20) - 0.5) * 0.3);
    const low = blend(rgb(c.back), blend(rgb(c.breast), rgb(c.throat), smooth(o.bib - 0.04, o.bib + 0.04, at[1] + (mottle(at[0] * 30, 3) - 0.5) * 0.05)), front);
    return blend(low, blend(rgb(c.throat), rgb(c.crown), smooth(Y(0.62), Y(0.72), at[1] + n[1] * 0.04)), smooth(Y(0.34), Y(0.46), at[1]));
  };
  const dress = (part: readonly [number, number], gap: number, seed: string, want: (y: number) => boolean, l: number, slim: number, flow: (q: Corner) => Vec) => scatter(mesh, part, gap, seed, (q) => want(q.at[1]) && Math.hypot(Math.abs(q.at[0]) - 0.053 * h, q.at[1] - Y(0.7) - 0.012 * h, q.at[2] - 0.1 - 0.046 * h) > 0.02 * h, (q, rand) => {
    const [r, long] = [rand(), l * lerp(0.82, 1.2, rand())];
    const c0 = times(tone(q.at, q.n), lerp(0.84, 1.12, r));
    card(mesh, { at: add(q.at, q.n, 0.001), dir: add(add(along(flow(q), q.n), q.n, 0.13), [rand() - 0.5, rand() - 0.5, 0], 0.42), face: q.n, len: long, wide: long * slim, curl: -0.28, color: [times(c0, 0.6), c0], matter: M.feather, hold: q.hold, segments: 3, arch: 0.35, extra: r, flex: 0.02 });
  });
  const under = yield* clay.skin(mesh, 0.0165, (q) => { q.color = times(tone(q.at, q.n), 0.6); });
  const cap = yield* head.skin(mesh, 0.0075, (q) => { q.color = times(tone(q.at, q.n), 0.75); });
  const down = (q: Corner): Vec => [q.n[0] * 0.2, -1, -0.32];
  yield* dress(under, 0.0205, 'body', (y) => y < Y(0.34), 0.084, 0.52, down);
  yield* dress(under, 0.0185, 'neck', (y) => y >= Y(0.34) && y < Y(0.62), o.hackles ? 0.088 : 0.056, o.hackles ? 0.3 : 0.6, (q) => [q.n[0] * 0.25, -1, -0.12]);
  yield* dress(cap, 0.0092, 'head', () => true, o.hackles ? 0.03 : 0.026, 0.5, (q) => [q.at[0] * 1.5, -0.12 - 0.5 * smooth(0.02, -0.05, q.at[1] - Y(0.7)), -1]);
  return e;
}
/** A round eye under a rim of bare skin. */
function* eyes(mesh: Mesh, s: Skeleton, at: Vec, r: number, color: Rgb, rim: Rgb, zoom: number): Steps {
  for (const k of [1, -1]) {
    const [c, see]: Vec[] = [[at[0] * k, at[1], at[2]], unit([k * 0.9, 0.02, 0.44])];
    eyeball(mesh, s.of('head'), c, r, see, color, 0, zoom);
    const lid = new Clay(s);
    lid.base = { color: rim, k: r * 0.2, matter: M.skin, fur: 0 };
    lid.ball('head', c, r * 1.13);
    lid.ball('head', add(c, see, r * 0.98), [r * 0.88, r * 0.74, r * 0.88], { cut: true, k: r * 0.15, color: rim });
    yield* lid.skin(mesh, r * 0.14, (q) => { q.extra = 0.6; });
  }
}
/** Half of a beak: deep at the root, bending down to a point if it hooks. */
const beak = (mesh: Mesh, s: Skeleton, joint: string, line: Vec[], wide: number, high: number, cere: Rgb, horn: Rgb, tip: Rgb, from: number) => tube(mesh, {
  line: curve(line, 34), sides: 22, matter: M.skin, up: [0, 1, 0], extra: () => 0.92, hold: () => [[s.of(joint), 1]],
  wide: (t) => wide * Math.pow(1 - t, 0.62) + 0.0006, high: (t) => high * Math.pow(1 - t, 0.55) * (1 + 0.1 * smooth(0.1, 0.3, t)) + 0.0006,
  // narrow along the top, sharp along the cutting edge
  shape: (_t, a) => 1 - 0.1 * smooth(0.1, 0, Math.min(a, 1 - a)),
  color: (t) => blend(rgb(cere), blend(rgb(horn), rgb(tip), smooth(0.25, 0.85, t)), smooth(from - 0.03, from + 0.03, t)),
});
/** Scaly toes with a curved claw on each, gripping nothing. */
const foot = (mesh: Mesh, s: Skeleton, knee: Vec, heel: Vec, r: number, skin: Rgb, claw: Rgb) => {
  const hold = (): Hold => [[s.of('hip'), 1]];
  const color = (t: number, a: number) => times(rgb(skin), 0.82 + 0.24 * mottle(t * 22, a * 9));
  tube(mesh, { line: curve([knee, blend(knee, heel, 0.5), heel], 16), wide: (t) => r * lerp(1.15, 0.9, t), hold, color, sides: 12, weave: [13, 5] });
  for (const [a, l] of [[-0.62, 0.9], [0, 1.1], [0.62, 0.9], [Math.PI, 0.75]] as const) {
    const d: Vec = [Math.sin(a), 0, Math.cos(a)];
    const q = add(add(heel, d, r * 4.4 * l), [0, -r * 2.6, 0]);
    tube(mesh, { line: curve([heel, add(add(heel, d, r * 2.6 * l), [0, -r * 0.5, 0]), q], 14), wide: (t) => r * (0.82 - 0.24 * t + 0.1 * Math.sin(t * 19)), hold, color, sides: 10, weave: [11, 4] });
    spike(mesh, s.of('hip'), [q, add(add(q, d, r * 1.1), [0, -r * 1.3, 0]), add(add(q, d, r * 0.5), [0, -r * 3.2, 0])], r * 0.55, claw, '#0c0908');
  }
};

/** A long plume that trails behind, on a chain of joints of its own. */
function plume(mesh: Mesh, s: Skeleton, name: string, line: Vec[], o: { wide: number; color: [Vec, Vec]; eye?: [Vec, Vec, Vec]; barbs?: number; barb?: number; /** How far the barbs stand out. */ spread?: number; face?: Vec; parent?: string }) {
  const n = 9;
  const path = curve(line, n);
  s.chain(name, path, o.parent ?? 'hip');
  const fine = curve(line, 46);
  const hold = (t: number) => share(s, name, n, t);
  const face = o.face ?? [0, 0.12, 1];
  tube(mesh, { line: fine, wide: (t) => lerp(0.0085, 0.002, t), hold, color: (t) => blend(o.color[0], o.color[1], t), matter: M.horn, sides: 6 });
  const count = o.barbs ?? 34;
  for (let i = 0; i < count; i++) {
    const t = 0.02 + (0.97 * i) / (count - 1);
    const at = fine[Math.round(t * 45)];
    const d = unit(add(fine[Math.min(45, Math.round(t * 45) + 1)], fine[Math.max(0, Math.round(t * 45) - 1)], -1));
    const f = along(face, d);
    const across = unit([d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]]);
    const l = (o.barb ?? 0.2) * ramp([[0, 0.5], [0.35, 0.8], [0.8, 1.1], [1, 1.25]], t);
    const shade = 0.8 + 0.35 * mottle(i * 3.3, 4.5);
    for (const k of [1, -1]) card(mesh, { at, dir: add(d, across, k * (o.spread ?? 0.42)), face: add(f, across, k * 0.25), len: l, wide: o.wide * 0.5 * ramp([[0, 0.7], [0.8, 1], [1, 0.8]], t), sweep: k * -0.35, curl: -0.18, color: [times(blend(o.color[0], o.color[1], t), 0.75 * shade), times(blend(o.color[0], o.color[1], 0.35 + t * 0.65), shade)], matter: M.feather, hold: hold(t), flex: 0.35, segments: 5, extra: ((i * 29 + (k > 0 ? 50 : 0)) % 100) / 100, arch: 0.3 });
  }
  if (o.eye) {
    const [a, b] = [fine[45], unit(add(fine[45], fine[42], -1))];
    const f = along(face, b);
    const across = unit([b[1] * f[2] - b[2] * f[1], b[2] * f[0] - b[0] * f[2], b[0] * f[1] - b[1] * f[0]]);
    // the end opens into a small fan, with a bright heart
    for (let i = 0; i < 15; i++) {
      const k = (i - 7) / 7;
      card(mesh, { at: add(a, f, 0.012 - Math.abs(k) * 0.008), dir: add(b, across, k * 1.5), face: f, len: 0.4 - Math.abs(k) * 0.16, wide: 0.05, sweep: k * -0.9, color: [o.eye[1], o.eye[0]], matter: M.feather, hold: hold(1), segments: 7, arch: 0.3, flex: 0.3, extra: i / 15 });
    }
    card(mesh, { at: add(add(a, b, 0.05), f, 0.03), dir: b, face: f, len: 0.17, wide: 0.075, color: [o.eye[2], times(o.eye[1], 0.6)], matter: M.feather, hold: hold(1), segments: 4, arch: 0.4, flex: 0.2, extra: 0.4 });
  }
}

/* ── Phoenix ── */

const phoenixTips: Tip[] = [];
const plumes = 7;
export const phoenix = /*#__PURE__*/ beast({
  id: 'phoenix', name: 'Phoenix', about: 'An eagle\'s wings and skull, feathers that burn at the tips, plumes on joints of their own and a fire that never goes out.', act: 'Burst into flame', lasts: 1.9, heat: 0.38,
  view: { at: [0, -0.08, 0], far: 8.3, turn: -16, tip: 4 },
  coats: [
    { name: 'Ember', colors: { long: '#4a120c', tip: '#e07018', short: '#8f2410', small: '#6e1810', back: '#5c150f', breast: '#b8481a', throat: '#a83212', crown: '#8a1f10', gold: '#e0a040', plume: '#7a1a0e', beak: '#2e2622', eye: '#f0a020', fire: '#ff7a1a', spark: '#ffb347' }, scene: { high: '#4c4654', low: '#1a1518', glow: '#74402c', key: '#fff0de', rim: '#ff9a58', bright: 1.05, lights: 0.4 } },
    { name: 'Frost', colors: { long: '#12264a', tip: '#8fd4ee', short: '#2a5690', small: '#1a3868', back: '#182e58', breast: '#6aa4c8', throat: '#3f7cae', crown: '#27568c', gold: '#d4ecf4', plume: '#1c4684', beak: '#2a3038', eye: '#a8f4ff', fire: '#3fb4ff', spark: '#a8ecff' }, scene: { high: '#33465f', low: '#101826', glow: '#2f6494', key: '#eef6ff', rim: '#8cd2ff', bright: 1.05, lights: 0.4 } },
    { name: 'Void', colors: { long: '#260c40', tip: '#d860b4', short: '#582080', small: '#36124f', back: '#2c0e48', breast: '#8c3a98', throat: '#6e2a88', crown: '#4a1a6e', gold: '#eab0dc', plume: '#4e1a78', beak: '#241c2c', eye: '#ffd1fb', fire: '#d13cff', spark: '#ff9af0' }, scene: { high: '#3c2a52', low: '#170f26', glow: '#68349a', key: '#f7eeff', rim: '#ff8ce4', bright: 1.05, lights: 0.4 } },
  ],
  *build(mesh, s, c) {
    const tips: Tip[] = [];
    const e = yield* torso(mesh, s, { back: c.back, breast: c.breast, throat: c.throat, crown: c.crown }, { plump: 1, skull: 1.06, bib: 0.3, hackles: true, brow: 1.25, neck: 0.86 });
    const [long, tip, short, small, gold] = [c.long, c.tip, c.short, c.small, c.gold].map(rgb);
    const tones: WingTones = {
      // dark at the root, faint bars across, alight at the end
      long: (v, r) => times(blend(blend(long, short, smooth(0.25, 0.7, v)), tip, smooth(0.62, 1, v)), (0.84 + 0.3 * r) * (1 - 0.22 * smooth(0.3, 0.8, Math.sin(v * 34)) * smooth(0.75, 0.5, v))),
      coverts: (v, r) => times(blend(blend(small, short, smooth(0.2, 0.7, v)), blend(short, tip, 0.7), smooth(0.78, 1, v)), 0.82 + 0.34 * r),
      small: (v, r) => times(blend(small, short, smooth(0.3, 1, v) * (0.35 + 0.6 * r)), 0.85 + 0.3 * r),
    };
    for (const k of [1, -1] as const) {
      yield;
      wing(mesh, s, k, tones, { reach: 1, long: 0.98, width: 1.08, fingers: 1 }, tips);
    }
    // the old ones serve until now, in case the bird is in the air while it changes colour
    phoenixTips.splice(0, Infinity, ...tips);
    // a hooked beak, bare skin at its root
    s.add('jaw', e(0, -0.022, 0.07), 'head');
    beak(mesh, s, 'head', [e(0, -0.004, 0.082), e(0, 0.003, 0.118), e(0, -0.007, 0.15), e(0, -0.032, 0.168), e(0, -0.056, 0.164)], 0.026, 0.029, c.gold, c.beak, '#0e0b0a', 0.26);
    beak(mesh, s, 'jaw', [e(0, -0.026, 0.078), e(0, -0.031, 0.11), e(0, -0.032, 0.14)], 0.021, 0.0125, c.gold, c.beak, '#0e0b0a', 0.3);
    for (const k of [1, -1]) spike(mesh, s.of('head'), [e(k * 0.0215, 0.012, 0.116), e(k * 0.0245, 0.01, 0.121), e(k * 0.022, 0.007, 0.127)], 0.004, '#0e0b0a');
    yield* eyes(mesh, s, e(0.0485, 0.0135, 0.044), 0.0185, c.eye, '#1c1210', 0.66);
    // crest: slim plumes laid back from the crown
    for (let i = 0; i < 15; i++) {
      const [k, q] = [(i % 5) - 2, Math.floor(i / 5)];
      card(mesh, { at: e(k * 0.013, 0.062 - Math.abs(k) * 0.005 - q * 0.004, 0.02 - q * 0.032), dir: [k * 0.16, 0.62 - q * 0.12, -1], face: [k * 0.12, 1, 0.5], len: 0.3 - Math.abs(k) * 0.03 - q * 0.05, wide: 0.026, curl: 0.55, color: (v) => blend(rgb(c.crown), v > 0.8 ? gold : tip, smooth(0.35, 0.95, v)), matter: M.feather, hold: [[s.of('head'), 1]], flex: 0.35, segments: 9, extra: i / 15 });
    }
    // tail
    for (let i = 0; i < plumes; i++) {
      const k = (i - (plumes - 1) / 2) / ((plumes - 1) / 2);
      const l = 1.62 - Math.abs(k) * 0.42;
      yield;
      plume(mesh, s, `plume${i}_`, [[k * 0.03, -0.38, -0.22], [k * 0.22, -0.4 - l * 0.3, -0.34], [k * 0.62, -0.4 - l * 0.62, -0.3 + 0.06 * Math.abs(k)], [k * 0.78 + Math.sign(k || 1) * 0.1, -0.4 - l * 0.96, -0.1]], { wide: 0.05, barb: 0.21, barbs: 64, spread: 0.85, color: [rgb(c.plume), blend(short, tip, 0.8)], eye: [gold, rgb(c.plume), blend(tip, gold, 0.5)] });
    }
    // a fan of short feathers over the roots of the plumes
    for (let i = 0; i < 26; i++) {
      const k = ((i % 13) - 6) / 6;
      const q = i < 13 ? 0 : 1;
      card(mesh, { at: [k * 0.045, -0.3 - q * 0.06, -0.17 - q * 0.03 + 0.02 * Math.abs(k)], dir: [k * 0.4, -1, -0.45], face: [k * 0.3, -0.35, q ? 1 : -1], len: 0.3 - Math.abs(k) * 0.05, wide: 0.062, curl: 0.1, color: (v) => blend(rgb(c.back), blend(short, tip, 0.5), smooth(0.3, 1, v)), matter: M.feather, hold: [[s.of('hip'), 1]], flex: 0.12, segments: 6, extra: i / 26 });
    }
    for (const k of [1, -1]) foot(mesh, s, [k * 0.084, -0.34, 0.03], [k * 0.088, -0.49, 0.015], 0.0145, '#c08a34', c.beak);
  },
  pose(p, m) {
    const rush = 1 + m.act * 0.9;
    const w = m.t * 2.7;
    p.move('root', m.x * 0.1, Math.sin(w + 0.9) * 0.055 + m.act * 0.16 + 0.12, 0);
    p.turn('root', -4 + m.y * -8 - m.vy * 3, m.x * 20, -m.x * 7 - m.vx * 4);
    flap(p, m, 2.7, rush, 4 + m.act * 14);
    gaze(p, m, 4, 6);
    p.turn('jaw', m.act * 24, 0, 0);
    for (let i = 0; i < plumes; i++) {
      const k = i - (plumes - 1) / 2;
      p.chain(`plume${i}_`, 9, (t, j) => [Math.sin(m.t * 1.7 - j * 0.62 + i) * 5.5 + (j ? 0 : m.act * -14), Math.sin(m.t * 1.1 + i) * 2, Math.sin(m.t * 1.35 - j * 0.55 + k * 0.8) * 5.5 + m.vx * -5 * t + k * m.act * 2]);
    }
  },
  effects(d, p, m, c) {
    const hot = 1 + m.act * 2.4;
    d.every('fire', 210 * hot, m.dt, () => {
      const tip = phoenixTips[Math.floor(Math.random() * phoenixTips.length)];
      const at = jitter(p.where(tip.joint, tip.at), 0.05);
      d.add('flame', { at, v: [any(0.08), any(0.1, 0.35), any(0.08)], size: any(0.09, 0.2) * (1 + m.act * 0.5), grow: 0.45, color: c.fire, strength: 0.5, life: 0.62, rise: 0.9, drag: 1.4, wild: 0.7, spin: 0.15 });
    });
    d.every('tail', 120 * hot, m.dt, () => {
      const i = Math.floor(Math.random() * plumes);
      const j = 3 + Math.floor(Math.random() * 6);
      d.add('flame', { at: jitter(p.where(`plume${i}_${j}`), 0.05), v: [any(0.06), any(0, 0.25), any(0.06)], size: any(0.09, 0.19), grow: 0.4, color: c.fire, strength: 0.45, life: 0.62, rise: 0.8, drag: 1.2, wild: 0.6, spin: 0.6 });
    });
    d.every('embers', 55 * hot, m.dt, () => {
      const tip = phoenixTips[Math.floor(Math.random() * phoenixTips.length)];
      d.add('spark', { at: jitter(p.where(tip.joint, tip.at), 0.12), v: [any(0.35), any(0.1, 0.7), any(0.35)], size: any(0.006, 0.017), grow: 0.3, color: c.spark, strength: 1.3, life: 2.4, rise: 0.35, drag: 0.7, wild: 1.5, streak: 1.4 });
    });
    if (m.since < 0.05 && m.dt) {
      const heart = p.where('chest');
      d.add('ring', { at: heart, size: 0.3, grow: 9, color: c.spark, strength: 0.7, life: 0.9 });
      for (let i = 0; i < 110; i++) {
        const v = unit([any(), any(), any()]);
        d.add('spark', { at: add(heart, v, 0.2), v: [v[0] * any(1.4, 3.4), v[1] * any(1.4, 3.4), v[2] * any(1, 2.4)], size: any(0.008, 0.02), grow: 0.2, color: c.spark, strength: 1.5, life: 1.5, rise: -0.2, drag: 1.5, wild: 1, streak: 1 });
      }
    }
    const glow = rgb(c.fire);
    const k = (0.55 + 0.12 * Math.sin(m.t * 9) + 0.08 * Math.sin(m.t * 23)) * (1 + m.act * 1.8);
    return { at: add(p.where('hip'), [0, -0.35, 0.45]), tone: [glow[0] * glow[0] * k, glow[1] * glow[1] * k, glow[2] * glow[2] * k] };
  },
});

/* ── The long-tailed bird ── */

export const quetzal = /*#__PURE__*/ beast({
  id: 'quetzal', name: 'Long-tailed bird', about: 'A quetzal whose green turns gold or blue with the light, with four streamers twice its own length.', act: 'Scatter petals', lasts: 1.6,
  view: { at: [0, -0.62, 0], far: 7.1, turn: -22, tip: 5 },
  coats: [
    { name: 'Resplendent', colors: { long: '#0e1214', tip: '#23302f', short: '#0a5039', small: '#0f6e4c', back: '#0a553c', breast: '#9c1524', throat: '#10704e', crown: '#13805a', plume: '#09543c', plumeTip: '#17906a', beak: '#e8b838', eye: '#2a170e', petal: '#e07a9a', dust: '#c8ffe4' }, scene: { high: '#7a9478', low: '#1c2c22', glow: '#8a9a50', key: '#fff6e0', rim: '#e4ffd8', bright: 1.12, lights: 0.7 } },
    { name: 'Sunset', colors: { long: '#3a1430', tip: '#8a3a4a', short: '#a83a4a', small: '#c8505a', back: '#8a2c4a', breast: '#e0a040', throat: '#d0604e', crown: '#dc7a50', plume: '#8a2450', plumeTip: '#e8945a', beak: '#e8c878', eye: '#2a1410', petal: '#ffd27a', dust: '#ffe9c9' }, scene: { high: '#8a7494', low: '#2c2034', glow: '#a07488', key: '#fff2e0', rim: '#ffdcb8', bright: 1.05, lights: 0.6 } },
    { name: 'Sapphire', colors: { long: '#141a30', tip: '#2c4070', short: '#2a4c9c', small: '#3f6cc0', back: '#24408a', breast: '#e4e6ea', throat: '#2f5cb8', crown: '#4a80d0', plume: '#1e3c84', plumeTip: '#6ab0e0', beak: '#22283a', eye: '#1c1410', petal: '#ffffff', dust: '#d6e6ff' }, scene: { high: '#9aa4b4', low: '#2a303e', glow: '#b0a088', key: '#fff8ee', rim: '#dceaff', bright: 1.05, lights: 0.5 } },
  ],
  *build(mesh, s, c) {
    const e = yield* torso(mesh, s, { back: c.back, breast: c.breast, throat: c.throat, crown: c.crown }, { plump: 1.0, skull: 1.12, bib: 0.13, hackles: false, brow: 0.7, neck: 0.56 });
    const [long, tip, short, small, crown] = [c.long, c.tip, c.short, c.small, c.crown].map(rgb);
    const tones: WingTones = {
      long: (v, r) => times(blend(long, tip, smooth(0.3, 1, v)), 0.85 + 0.3 * r),
      coverts: (v, r) => times(blend(blend(long, short, smooth(0.1, 0.5, v)), small, smooth(0.6, 1, v) * 0.7), 0.82 + 0.34 * r),
      small: (v, r) => times(blend(short, small, smooth(0.2, 1, v)), 0.8 + 0.4 * r),
    };
    for (const k of [1, -1] as const) {
      yield;
      wing(mesh, s, k, tones, { reach: 0.86, long: 0.74, width: 0.95, fingers: 0.2 });
    }
    s.add('jaw', e(0, -0.02, 0.07), 'head');
    beak(mesh, s, 'head', [e(0, -0.006, 0.078), e(0, -0.003, 0.112), e(0, -0.013, 0.14), e(0, -0.03, 0.15)], 0.026, 0.0215, c.beak, c.beak, c.beak, 0.2);
    beak(mesh, s, 'jaw', [e(0, -0.023, 0.076), e(0, -0.027, 0.108), e(0, -0.027, 0.134)], 0.022, 0.012, c.beak, c.beak, c.beak, 0.2);
    yield* eyes(mesh, s, e(0.0475, 0.013, 0.044), 0.0205, c.eye, '#14100e', 0.5);
    // a helmet of fine bristles that starts on the beak
    for (let i = 0; i < 210; i++) {
      const [a, b, r] = [mottle(i * 3.3 + 0.5, 1.5) * 2 - 0.9, (i * 0.618) % 1, mottle(i * 1.9 + 0.5, 6.5)];
      const y = 0.052 - 0.03 * smooth(0.55, 1, b) - a * a * 0.018;
      card(mesh, { at: e(a * 0.03 * (0.5 + 0.5 * smooth(1, 0.6, b)), y, lerp(-0.05, 0.088, b)), dir: [a * 0.55, 1, lerp(-1.1, 0.45, b)], face: [a * 0.4, 0.5, lerp(1, 0.4, b)], len: lerp(0.04, 0.066, Math.sin(b * 3)) * lerp(0.8, 1.2, r), wide: 0.0135, curl: -0.7, color: [times(crown, 0.55), times(crown, 0.85 + 0.35 * r)], matter: M.feather, hold: [[s.of('head'), 1]], flex: 0.05, segments: 4, extra: r });
    }
    // long green feathers from the shoulder that hang over the dark ones like a fringe
    for (const k of [1, -1]) for (let i = 0; i < 22; i++) {
      const t = i / 21;
      const r = mottle(i * 2.7 + 0.5, k * 3 + 5.5);
      for (const face of [1, -1]) card(mesh, { at: [k * lerp(0.1, 0.36, t), lerp(0.2, 0.27, t), face * 0.045 - 0.05], dir: [k * lerp(0.12, 0.3, t), -1, -0.12], face: [0, 0, face], len: lerp(0.3, 0.4, r), wide: 0.044, curl: -0.12, sweep: k * face * 0.2, color: [short, times(small, 0.85 + 0.35 * r)], matter: M.feather, hold: [[s.of(k > 0 ? 'shoulderL' : 'shoulderR'), 1]], flex: 0.18, segments: 7, extra: r });
    }
    // white under the tail, green over it, then the streamers
    for (let i = 0; i < 24; i++) {
      const k = ((i % 12) - 5.5) / 5.5;
      const top = i > 11;
      card(mesh, { at: [k * 0.035, -0.36, top ? -0.27 : -0.2 - Math.abs(k) * 0.004], dir: [k * 0.36, -1, -0.42], face: [0, top ? 0.4 : -0.35, top ? -1 : 1], len: top ? 0.4 : 0.5 - Math.abs(k) * 0.06, wide: 0.076, color: top ? [short, small] : [[0.84, 0.85, 0.83], [0.95, 0.95, 0.93]], matter: M.feather, hold: [[s.of('hip'), 1]], flex: 0.15, segments: 6, extra: i / 24 });
    }
    ([[-0.05, 1.95, -0.16], [0.05, 2.1, 0.18], [-0.1, 1.5, -0.42], [0.1, 1.55, 0.46]] as const).forEach(([x, l, out], i) => plume(mesh, s, `plume${i}_`, [[x * 0.5, -0.36, -0.26], [x + out * 0.35, -0.38 - l * 0.28, -0.42], [x + out * 1.1, -0.38 - l * 0.62, -0.32], [x + out * 0.7, -0.38 - l, -0.02]], { wide: 0.056, barb: 0.17, barbs: 100, spread: 0.46, color: [rgb(c.plume), rgb(c.plumeTip)] }));
    for (const k of [1, -1]) foot(mesh, s, [k * 0.084, -0.34, 0.03], [k * 0.082, -0.4, 0.035], 0.0095, '#6b5f54', '#2a2018');
  },
  pose(p, m) {
    const w = m.t * 4.1;
    p.move('root', m.x * 0.16, Math.sin(w + 0.9) * 0.04 + Math.sin(m.t * 0.9) * 0.05 + 0.1, 0);
    p.turn('root', -2 + m.y * -10 - m.vy * 4, m.x * 26, -m.x * 10 - m.vx * 6);
    flap(p, m, 4.1, 1 + m.act * 0.5, 2 + m.act * 8);
    gaze(p, m, 4, 10);
    p.turn('jaw', m.act * 18 * (0.5 + 0.5 * Math.sin(m.t * 22)), 0, 0);
    for (let i = 0; i < 4; i++) p.chain(`plume${i}_`, 9, (t, j) => [Math.sin(m.t * 1.9 - j * 0.7 + i * 1.3) * 6.5, 0, Math.sin(m.t * 1.5 - j * 0.6 + i * 0.9) * 7 - m.vx * 7 * t]);
  },
  effects(d, p, m, c) {
    d.every('petals', 5, m.dt, () => d.add('petal', { at: [any(1.6), 1.3, any(0.8)], v: [any(0.1), -0.15, any(0.1)], size: any(0.02, 0.042), color: c.petal, life: 7, rise: -0.09, drag: 0.6, wild: 0.35, spin: 1.8 }));
    d.every('dust', 16, m.dt, () => d.add('spark', { at: jitter(p.where(`plume${Math.floor(Math.random() * 4)}_${Math.floor(any(2, 9))}`), 0.05), v: [any(0.05), any(0.05), any(0.05)], size: any(0.006, 0.014), color: c.dust, strength: 0.55, life: 1.8, rise: -0.05, drag: 0.8, wild: 0.4 }));
    if (m.since < 0.05 && m.dt) for (let i = 0; i < 70; i++) {
      const v = unit([any(), any(), any()]);
      d.add('petal', { at: add(p.where('chest'), v, 0.25), v: [v[0] * any(0.8, 2.2), v[1] * any(0.8, 2.2) + 0.5, v[2] * any(0.6, 1.8)], size: any(0.02, 0.045), color: Math.random() < 0.5 ? c.petal : c.plumeTip, life: 3.4, rise: -0.5, drag: 1.5, wild: 0.8, spin: 5 });
    }
  },
});
