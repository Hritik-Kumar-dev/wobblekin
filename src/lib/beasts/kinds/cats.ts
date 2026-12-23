import { beast } from '../beast.ts';
import type { Mood } from '../beast.ts';
import { any, jitter } from '../dust.ts';
import type { Dust } from '../dust.ts';
import type { Pose } from '../pose.ts';
import { Clay, M, add, along, blend, card, clamp, curve, dot, eyeball, lerp, mottle, offLine, rgb, scatter, smooth, spike, times, tube, unit } from '../sculpt.ts';
import type { Corner, Mesh, Rgb, Skeleton, Steps, Vec } from '../sculpt.ts';

type Part = readonly [number, number];

// Big cats, built the way they are: a ribcage, shoulder blades that stand above the back, long muscles
// down to thin wrists, and a head that is mostly jaw. Short fur lies flat over it, so all of that shows.

const TAIL = 8;
interface CatTones { coat: Rgb; pale: Rgb; dark: Rgb; nose: Rgb; eye: Rgb; ear: Rgb }
interface CatShape {
  /** How far each paw is from standing square: front left, front right, back left, back right. */
  stride: [number, number, number, number];
  low: number;
  /** Stretches the trunk: tigers are longer than lions. */
  long: number;
  /** Width of the muzzle and depth of the chin: lions are heavier than tigers. */
  jowl: number;
  /** Width of the bridge of the nose. */
  bridge: number;
  /** Paints a corner of the body. */
  coat(c: Corner): void;
  /** Paints a corner of the head: across and up in degrees, seen from the middle of the skull. */
  face(c: Corner, across: number, up: number, at: Vec): void;
  tail(t: number, around: number): Vec;
  tuft: boolean;
  /** Fur that stands out from the cheeks. */
  ruff: number;
}
/** The middle of the skull. */
const SKULL: Vec = [0, 1.13, 0.8];
/** The muzzle is modelled level, then dropped by this much from between the eyes. */
const DROP = 25;
const [DS, DC] = [Math.sin((DROP * Math.PI) / 180), Math.cos((DROP * Math.PI) / 180)];
const [PY, PZ] = [0.04, 0.062];
const drop = (x: number, y: number, z: number): Vec => [x, PY + (y - PY) * DC - (z - PZ) * DS, PZ + (y - PY) * DS + (z - PZ) * DC];
/** Where a point of the head is on a globe round the skull, in degrees across and up, with the muzzle level. */
const onFace = (p: Vec): [number, number] => {
  const w = smooth(0.0, 0.075, p[2] - p[1] * 0.35);
  const [y, z] = [p[1] - PY, p[2] - PZ];
  const [ly, lz] = [lerp(p[1], PY + y * DC + z * DS, w), lerp(p[2], PZ - y * DS + z * DC, w) + 0.02];
  return [(Math.atan2(Math.abs(p[0]), lz) * 180) / Math.PI, (Math.atan2(ly, Math.hypot(p[0], lz)) * 180) / Math.PI];
};

/** A big cat on its feet: a furry skin for the body, finer ones for the head and eyelids, and a jaw that opens. */
function* bigCat(mesh: Mesh, s: Skeleton, c: CatTones, o: CatShape): Steps<{ span: Part; skull: Part; e: (x: number, y: number, z: number) => Vec }> {
  const h = -o.low;
  const back = (z: number) => (z < 0.3 ? 0.3 + (z - 0.3) * o.long : z);
  const y = (p: Vec): Vec => [p[0], p[1] + h * Math.min(1, p[1] / 0.7), back(p[2])];
  const lift = y([0, SKULL[1], 0])[1] - SKULL[1];
  s.add('root', y([0, 0.8, -0.42]));
  s.add('spine0', y([0, 0.84, -0.15]), 'root');
  s.add('spine1', y([0, 0.85, 0.12]), 'spine0');
  s.add('chest', y([0, 0.84, 0.34]), 'spine1');
  s.add('neck0', y([0, 0.93, 0.47]), 'chest');
  s.add('neck1', y([0, 1.02, 0.59]), 'neck0');
  s.add('head', y([0, 1.09, 0.69]), 'neck1');

  const body = new Clay(s);
  body.base = { color: c.coat, k: 0.075, matter: M.fur, fur: 0.4 };
  // trunk
  body.ball('spine1', y([0, 0.73, 0.2]), [0.158, 0.215, 0.31 * o.long]);
  body.ball('spine0', y([0, 0.735, -0.13]), [0.138, 0.165, 0.31 * o.long], { k: 0.12, fur: 0.55 });
  body.ball('root', y([0, 0.79, -0.42]), [0.128, 0.142, 0.2 * o.long], { k: 0.1 });
  body.limb('spine0', y([0, 0.875, 0.22]), y([0, 0.868, -0.42]), 0.07, 0.066, { k: 0.1 });
  body.ball('chest', y([0, 0.71, 0.44]), [0.115, 0.19, 0.13], { k: 0.09, fur: 0.6 });
  body.limb('chest', y([0, 0.55, 0.4]), y([0, 0.6, 0.05]), 0.075, 0.07, { k: 0.1, fur: 0.6 });
  body.limb('neck0', y([0, 0.86, 0.4]), y([0, 1.03, 0.66]), 0.142, 0.112, { k: 0.1, fur: 0.6 });
  body.limb('neck0', y([0, 0.95, 0.32]), y([0, 1.1, 0.62]), 0.075, 0.07, { k: 0.1, fur: 0.6 });
  body.both((k, n, m) => {
    const [f, b] = k > 0 ? [0, 2] : [1, 3];
    const [zf, zb] = [o.stride[f], o.stride[b]];
    const [sh, el, wr, pw] = [y(m(0.125, 0.69, 0.42)), y(m(0.14, 0.49, 0.265 + zf * 0.35)), y(m(0.125, 0.165, 0.34 + zf * 0.88)), m(0.125, 0.05, 0.375 + zf)];
    s.add(`armF${n}`, sh, 'chest');
    s.add(`foreF${n}`, el, `armF${n}`);
    s.add(`pawF${n}`, wr, `foreF${n}`);
    const mid = (a: Vec, d: Vec, t: number, x = 0, z = 0): Vec => add(blend(a, d, t), [k * x, 0, z]);
    // shoulder blade, its muscles on both sides of the ridge, and the point of the shoulder
    body.limb('chest', y(m(0.062, 0.965, 0.27)), y(m(0.115, 0.76, 0.38)), 0.036, 0.062, { k: 0.06 });
    body.ball(`armF${n}`, y(m(0.112, 0.8, 0.29)), [0.05, 0.135, 0.075], { rot: [18, 0, k * -10] });
    body.ball(`armF${n}`, y(m(0.108, 0.81, 0.39)), [0.045, 0.12, 0.06], { rot: [18, 0, k * -10], k: 0.05 });
    body.ball(`armF${n}`, sh, [0.07, 0.08, 0.075]);
    body.limb(`armF${n}`, sh, el, 0.068, 0.052);
    body.ball(`armF${n}`, mid(sh, el, 0.45, 0.012, -0.055), [0.05, 0.115, 0.085], { rot: [28, 0, 0], k: 0.05 });
    // forearm: thick below the elbow, nearly bone at the wrist
    body.ball(`armF${n}`, add(el, [0, 0.012, -0.03]), [0.034, 0.04, 0.04], { k: 0.05 });
    body.limb(`foreF${n}`, el, wr, 0.056, 0.037, { k: 0.04, fur: 0.24 });
    body.ball(`foreF${n}`, mid(el, wr, 0.27, 0.014, 0.012), [0.046, 0.105, 0.056], { k: 0.04, fur: 0.24 });
    body.ball(`foreF${n}`, mid(el, wr, 0.24, -0.02, -0.018), [0.034, 0.1, 0.044], { k: 0.035, fur: 0.24 });
    body.limb(`foreF${n}`, mid(el, wr, 0.55, 0, -0.026), add(wr, [0, 0.012, -0.03]), 0.017, 0.015, { k: 0.025, fur: 0.24 });
    body.limb(`pawF${n}`, wr, pw, 0.041, 0.047, { k: 0.04, fur: 0.2 });
    const [hp, kn, hk, bp] = [y(m(0.105, 0.78, -0.43)), y(m(0.14, 0.505, -0.27 + zb * 0.4)), y(m(0.12, 0.27, -0.585 + zb * 0.85)), m(0.12, 0.05, back(-0.535 + zb))];
    s.add(`armB${n}`, hp, 'root');
    s.add(`foreB${n}`, kn, `armB${n}`);
    s.add(`pawB${n}`, hk, `foreB${n}`);
    // haunch: the big muscle in front, the hamstrings behind, a hollow between
    body.ball(`armB${n}`, mid(hp, kn, 0.42, -0.004, -0.012), [0.072, 0.185, 0.12], { rot: [-28, 0, 0], k: 0.07 });
    body.limb(`armB${n}`, y(m(0.085, 0.8, -0.555)), mid(kn, hk, 0.22, 0.002, -0.05), 0.062, 0.036, { k: 0.06 });
    body.ball(`armB${n}`, y(m(0.09, 0.83, -0.38)), [0.055, 0.06, 0.09], { k: 0.07 });
    body.ball(`foreB${n}`, add(kn, [0, 0.012, 0.004]), [0.052, 0.058, 0.052], { k: 0.05 });
    body.limb(`foreB${n}`, kn, hk, 0.052, 0.029, { k: 0.045, fur: 0.28 });
    body.ball(`foreB${n}`, mid(kn, hk, 0.3, 0.008, -0.026), [0.04, 0.1, 0.055], { rot: [50, 0, 0], k: 0.045, fur: 0.28 });
    body.limb(`foreB${n}`, mid(kn, hk, 0.5, 0, -0.04), add(hk, [0, 0.03, -0.026]), 0.014, 0.015, { k: 0.025, fur: 0.24 });
    body.ball(`pawB${n}`, add(hk, [0, 0.008, -0.012]), [0.031, 0.038, 0.036], { k: 0.03, fur: 0.2 });
    body.limb(`pawB${n}`, hk, bp, 0.034, 0.038, { k: 0.035, fur: 0.2 });
    for (const [paw, at, w] of [[`pawF${n}`, pw, 1], [`pawB${n}`, bp, 0.9]] as const) {
      body.ball(paw, add(at, [0, -0.002, 0.045]), [0.058 * w, 0.044, 0.07], { k: 0.035, fur: 0.18 });
      body.ball(paw, add(at, [0, -0.026, -0.004]), [0.043 * w, 0.024, 0.045], { k: 0.03, fur: 0.12 });
      for (const a of [-1.5, -0.5, 0.5, 1.5]) {
        const q = add(at, [a * 0.0295 * w, -0.012 - Math.abs(a) * 0.002, 0.118 - a * a * 0.011]);
        body.limb(paw, add(q, [a * -0.004, 0.012, -0.045]), q, 0.018, 0.0215 * w, { k: 0.014, fur: 0.14 });
        body.ball(paw, add(q, [0, -0.012, 0.006]), [0.0175 * w, 0.014, 0.02], { k: 0.012, fur: 0.1 });
        spike(mesh, s.of(paw), [add(q, [0, 0.004, 0.013]), add(q, [0, 0.003, 0.028]), add(q, [0, -0.009, 0.037])], 0.0058, '#4a4038', '#1c1612');
      }
    }
  });
  const lie = (p: Vec, n: Vec): Vec => {
    // down the legs, back along the trunk, down the chest
    const leg = smooth(0.62 + h, 0.5 + h, p[1]);
    const front = smooth(0.42, 0.55, p[2]) * (1 - leg);
    return along(blend(blend([0, -0.42, -1], [0, -1, -0.12], leg), [0, -1, -0.25], front), n);
  };
  const span = yield* body.skin(mesh, 0.0125, (q) => {
    q.flow = lie(q.at, q.n);
    // whorls: no coat lies perfectly straight
    q.flow = along(add(q.flow, [mottle(q.at[1] * 9, q.at[2] * 9, 3) - 0.5, 0, mottle(q.at[1] * 9, q.at[2] * 9, 8) - 0.5], 0.5), q.n);
    o.coat(q);
  });

  // The head, measured from the middle of the skull.
  const e = (x: number, yy: number, z: number): Vec => [SKULL[0] + x, SKULL[1] + yy + lift, SKULL[2] + z];
  const z0 = (x: number, yy: number, z: number) => e(...drop(x, yy, z));
  const tilt: Vec = [DROP, 0, 0];
  const j = o.jowl;
  const H = new Clay(s);
  H.base = { color: c.coat, k: 0.035, matter: M.fur, fur: 0.2 };
  H.ball('head', e(0, 0.03, -0.03), [0.092, 0.086, 0.118], { k: 0.05, fur: 0.3 });
  H.ball('head', e(0, 0.062, 0.035), [0.07, 0.044, 0.062]);
  H.limb('head', e(0, 0.095, -0.12), e(0, 0.09, 0.01), 0.03, 0.02, { k: 0.05, fur: 0.3 });
  H.limb('head', y([0, 1.05, 0.6]), e(0, -0.01, -0.08), 0.105, 0.1, { k: 0.06, fur: 0.5 });
  // a bridge as straight as a ruler, flat on top
  for (const k of [1, -1]) H.limb('head', z0(k * 0.017 * o.bridge, 0.045, 0.066), z0(k * 0.0135 * o.bridge, 0.0, 0.205), 0.029, 0.0215, { k: 0.025, fur: 0.08 });
  H.ball('head', z0(0, -0.022, 0.13), [0.055 * j, 0.052, 0.08], { fur: 0.12, rot: tilt });
  s.add('jaw', e(0, -0.05, -0.005), 'head');
  H.both((k, _n, m) => {
    const f = (x: number, yy: number, z: number) => { const p = m(x, yy, z); return e(p[0], p[1], p[2]); };
    const g = (x: number, yy: number, z: number) => { const p = m(x, yy, z); return z0(p[0], p[1], p[2]); };
    // cheekbones, and the muscles that close the jaw
    H.ball('head', f(0.062, -0.008, 0.008), [0.041, 0.052, 0.07], { rot: [10, k * 22, 0], k: 0.055, fur: 0.26 });
    H.ball('head', f(0.061, -0.062, -0.008), [0.043, 0.06, 0.07], { k: 0.045, fur: 0.4 });
    if (o.ruff) H.ball('head', f(0.078, -0.045, -0.055), [0.046, 0.085, 0.05], { k: 0.04, fur: 0.85, rot: [0, k * 20, k * 8] });
    // brows
    H.limb('head', f(0.026, 0.066, 0.083), f(0.077, 0.066, 0.046), 0.0165, 0.0155, { k: 0.026, fur: 0.14 });
    // the hollow the eye sits in, running down beside the nose
    H.limb('head', f(0.06, 0.036, 0.107), g(0.041, 0.006, 0.14), 0.0105, 0.0045, { cut: true, k: 0.028, color: c.coat });
    // whisker pads hang over the lip
    H.ball('head', g(0.0305 * j, -0.044, 0.182), [0.0325 * j, 0.037, 0.04], { k: 0.018, fur: 0.07, rot: tilt });
    H.limb('head', g(0.045 * j, -0.056, 0.16), f(0.052 * j, -0.074, 0.082), 0.0235, 0.021, { k: 0.022, fur: 0.12 });
    // ears: thick cups, open to the front and a little to the side
    const ear = f(0.097, 0.108, -0.055);
    H.ball('head', ear, [0.043, 0.049, 0.027], { k: 0.026, fur: 0.24, rot: [-16, k * 26, k * -24] });
    H.ball('head', f(0.088, 0.082, -0.07), [0.036, 0.036, 0.034], { k: 0.03, fur: 0.3 });
    H.ball('head', add(ear, [k * 0.013, 0.006, 0.026]), [0.029, 0.036, 0.027], { cut: true, k: 0.012, color: c.ear, rot: [-16, k * 26, k * -24] });
  });
  // nose leather: a broad T with a nostril curling into each side
  H.limb('head', z0(-0.0165 * j, 0.001, 0.2215), z0(0.0165 * j, 0.001, 0.2215), 0.0118, 0.0118, { k: 0.007, color: c.nose, matter: M.skin, fur: 0 });
  H.limb('head', z0(0, -0.004, 0.2275), z0(0, -0.027, 0.222), 0.0125, 0.0045, { k: 0.008, color: c.nose, matter: M.skin, fur: 0 });
  for (const k of [1, -1]) H.limb('head', z0(k * 0.0125, -0.005, 0.238), z0(k * 0.027, -0.0095, 0.2245), 0.0044, 0.0024, { cut: true, k: 0.004, color: '#120707' });
  H.ball('head', z0(0, -0.05, 0.188), [0.024, 0.031, 0.029], { k: 0.012, fur: 0.07, rot: tilt });
  H.limb('head', z0(0, -0.03, 0.2275), z0(0, -0.066, 0.22), 0.0026, 0.0026, { cut: true, k: 0.007, color: '#1d0f0c' });
  H.ball('head', z0(0, -0.083, 0.1), [0.032, 0.022, 0.082], { cut: true, k: 0.008, color: '#8a3c40', rot: tilt });
  const hs = 0.0068;
  const skull = yield* H.skin(mesh, hs, (q) => {
    const at: Vec = [q.at[0], q.at[1] - SKULL[1] - lift, q.at[2] - SKULL[2]];
    const [a, u] = onFace(at);
    // the coat parts at the nose and runs back over the skull
    const back = unit([at[0] * 1.6, at[1] * 0.5 + 0.02, -0.12]);
    q.flow = along(blend(back, [at[0] * 2, -0.6, -0.5], smooth(-5, -40, u) * smooth(20, 50, a)), q.n);
    if (q.matter === M.fur) o.face(q, a, u, at);
    else q.extra = 0.72;
  });
  const J = new Clay(s);
  J.base = { color: c.pale, k: 0.03, matter: M.fur, fur: 0.12 };
  for (const k of [1, -1]) J.limb('jaw', e(k * 0.055, -0.088, -0.008), z0(k * 0.022 * j, -0.09, 0.16), 0.033, 0.026, { fur: 0.2 });
  J.ball('jaw', z0(0, -0.0965, 0.176), [0.036 * j, 0.034, 0.034], { rot: tilt });
  J.ball('jaw', e(0, -0.108, 0.04), [0.05, 0.03, 0.08], { fur: 0.3, rot: tilt });
  J.ball('jaw', z0(0, -0.068, 0.095), [0.03, 0.016, 0.076], { cut: true, k: 0.008, color: '#96484c', rot: tilt });
  yield* J.skin(mesh, hs, (q) => {
    const at: Vec = [q.at[0], q.at[1] - SKULL[1] - lift, q.at[2] - SKULL[2]];
    q.flow = along([at[0], -0.5, -1], q.n);
    // black lips
    const level = PY + (at[1] - PY) * DC + (at[2] - PZ) * DS;
    if (level < -0.079) o.face(q, ...onFace(at), at);
    else [q.color, q.extra] = [blend(rgb('#1a0f0e'), q.color, 0.12), 0.02];
  });
  const mouth = '#8d3b42';
  card(mesh, { at: z0(0, -0.078, 0.02), dir: [0, -DS, DC], face: [0, DC, DS], len: 0.14, wide: 0.05, curl: -0.1, color: [rgb(mouth), rgb('#c8777c')], matter: M.skin, hold: [[s.of('jaw'), 1]], segments: 9, arch: -0.25, extra: 0.85 });
  const [ivory, gum] = ['#efe2c4', '#fffaf0'];
  for (const k of [1, -1]) {
    const f = (x: number, yy: number, z: number) => e(k * x, yy, z);
    // eyes: small, deep under the brow, a slanted opening with a black rim
    const eye = f(0.0555, 0.036, 0.0765);
    const see = unit([k * 0.46, -0.06, 1]);
    eyeball(mesh, s.of('head'), eye, 0.0213, see, c.eye, 0, 0.7);
    const L = new Clay(s);
    L.base = { color: c.coat, k: 0.006, matter: M.skin, fur: 0 };
    L.ball('head', eye, 0.0243);
    L.ball('head', add(eye, see, -0.013), [0.031, 0.0255, 0.021], { k: 0.012, rot: [0, k * 24, 0] });
    L.limb('head', add(eye, [k * -0.022, 0.0135, 0.0125]), add(eye, [k * 0.021, 0.0195, 0.001]), 0.0085, 0.0085, { k: 0.012 });
    // the inner corner runs on into a tear line
    L.limb('head', add(eye, [k * -0.0165, -0.0075, 0.0165]), add(eye, [k * -0.027, -0.026, 0.026]), 0.0042, 0.0022, { k: 0.008 });
    L.ball('head', add(add(eye, see, 0.022), [0, -0.0014, 0]), [0.0168, 0.0083, 0.02], { cut: true, k: 0.003, rot: [0, k * 24, k * 19], color: '#1a0f0b' });
    const [cs, sn] = [Math.cos(0.33), Math.sin(0.33) * k];
    const aside = unit([1, 0, -k * 0.46]);
    yield* L.skin(mesh, 0.0031, (q) => {
      const v = add(q.at, eye, -1);
      const [a, u] = [dot(v, aside), v[1] + 0.0014];
      const [x, yy] = [a * cs + u * sn, u * cs - a * sn];
      const rim = Math.hypot(x / 0.0168, yy / 0.0083);
      const tear = offLine(v[0] * k, v[1], [[-0.0145, -0.005], [-0.021, -0.015], [-0.027, -0.026]])[0];
      const black = Math.max(smooth(1.52, 1.3, rim), smooth(0.0048, 0.003, tear));
      const local: Vec = [q.at[0], q.at[1] - SKULL[1] - lift, q.at[2] - SKULL[2]];
      const back = unit([local[0] * 1.6, 0.02, -0.12]);
      q.flow = along(back, q.n);
      if (black > 0.5) return void ([q.color, q.extra] = [rgb('#140c09'), 0.7]);
      [q.matter, q.extra] = [M.fur, 0.08];
      o.face(q, ...onFace(local), local);
    });
    const t = (x: number, yy: number, z: number) => z0(k * x, yy, z);
    // teeth
    const bone = (joint: string, line: Vec[], r: number) => spike(mesh, s.of(joint), line, r, ivory, gum);
    bone('head', [t(0.0245, -0.06, 0.178), t(0.0255, -0.084, 0.184), t(0.0245, -0.114, 0.175)], 0.009);
    bone('jaw', [t(0.0205, -0.078, 0.178), t(0.022, -0.06, 0.187), t(0.0205, -0.043, 0.184)], 0.0072);
    for (let i = 0; i < 3; i++) {
      bone('head', [t(0.0045 + i * 0.0066, -0.062, 0.184 - i * 0.002), t(0.0045 + i * 0.0066, -0.0725, 0.1855 - i * 0.002)], 0.0034);
      bone('jaw', [t(0.0038 + i * 0.0055, -0.076, 0.174 - i * 0.002), t(0.0038 + i * 0.0055, -0.0655, 0.175 - i * 0.002)], 0.0029);
      bone('head', [t(0.034 + i * 0.003, -0.066, 0.15 - i * 0.024), t(0.034 + i * 0.003, -0.084, 0.149 - i * 0.024)], 0.0078);
      bone('jaw', [t(0.03 + i * 0.004, -0.076, 0.142 - i * 0.024), t(0.031 + i * 0.004, -0.06, 0.141 - i * 0.024)], 0.007);
    }
    // whiskers grow from four rows of dots
    for (let row = 0; row < 4; row++) for (let i = 0; i < 5; i++) {
      const root = t((0.047 + i * 0.0048) * j, -0.026 - row * 0.0098 - i * 0.001, 0.208 - i * 0.0125 - Math.abs(row - 1.5) * 0.004);
      const l = lerp(0.07, 0.2, mottle(i * 1.7 + 0.5, row * 2.3 + 0.5, k + 3)) * (0.7 + i * 0.12);
      const out: Vec = unit([k * 1, -0.02 - row * 0.13, 0.3 - i * 0.18]);
      tube(mesh, { line: curve([root, add(add(root, out, l * 0.5), [0, 0.006, 0]), add(add(root, out, l), [0, -l * 0.22, -l * 0.16])], 9), wide: (t) => 0.00105 * (1 - t * 0.85), hold: () => [[s.of('head'), 1]], color: () => [0.93, 0.92, 0.88], matter: M.horn, sides: 4 });
    }
    // long pale hairs across the opening of the ear
    const ear = f(0.097, 0.108, -0.055);
    for (let i = 0; i < 40; i++) {
      const t = i / 39;
      const inner = f(0.066 + 0.02 * t, 0.075 + 0.055 * t, -0.035 - 0.012 * t);
      card(mesh, { at: inner, dir: add(unit(add(ear, inner, -1)), [k * 0.25, 0.35 - t * 0.5, 0.75], 0.9), face: [k * 0.3, 0.2, 1], len: 0.034, wide: 0.0055, curl: 0.5, sweep: k * 0.4, color: [times(rgb(c.ear), 0.7), blend(rgb(c.pale), rgb(c.ear), 0.5)], matter: M.lock, hold: [[s.of('head'), 1]], segments: 4, extra: (i * 0.37) % 1 });
    }
    // the ruff behind the jaw
    if (o.ruff) for (let i = 0; i < 420; i++) {
      const [a, b] = [mottle(i * 3.1, 1.5) - 0.02, mottle(i * 5.7, 8.5)];
      const at = f(0.106 + 0.02 * Math.sin(a * 3), lerp(0.03, -0.115, a), lerp(-0.095, -0.03, b));
      const n: Vec = unit([k, -0.35 * a, 0.1]);
      const q: Corner = { at, n, color: rgb(c.coat), matter: M.fur, hold: [] };
      const local: Vec = [at[0], at[1] - SKULL[1] - lift, at[2] - SKULL[2]];
      o.face(q, ...onFace(local), local);
      card(mesh, { at: add(at, n, -0.012), dir: [k * 0.5, -0.55 - a * 0.5, -0.5], face: n, len: lerp(0.05, 0.095, mottle(i * 1.3, 4.5)) * o.ruff, wide: 0.016, curl: -0.35, drop: [0, -0.5, 0], color: [times(q.color, 0.85), q.color], matter: M.lock, hold: [[s.of('head'), 1]], segments: 4, extra: (i * 0.61) % 1, flex: 0.03 });
    }
  }
  // the tail is furry as well
  const line: Vec[] = [y([0, 0.86, -0.56]), y([0, 0.8, -0.72]), y([0.02, 0.6, -0.84]), [0.04, 0.4 + h * 0.4, -0.93], [0.07, 0.24 + h * 0.4, -1.07], [0.1, 0.22 + h * 0.4, -1.26], [0.12, 0.32 + h * 0.4, -1.4]];
  s.chain('tail', curve(line, TAIL), 'root');
  const fine = curve(line, 90);
  tube(mesh, { line: fine, sides: 16, matter: M.fur, wide: (t) => lerp(0.046, 0.021, Math.pow(t, 0.7)) * Math.sqrt(Math.max(0.02, Math.min(1, (1 - t) * 16))), hold: (t) => { const p = Math.min(TAIL - 1.001, t * (TAIL - 1)); const i = Math.floor(p); return [[s.of(`tail${i}`), 1 - (p - i)], [s.of(`tail${i + 1}`), p - i]]; }, color: o.tail, extra: () => 0.34 });
  if (o.tuft) for (let i = 0; i < 90; i++) {
    const a = i * 2.4;
    const t = 0.86 + 0.14 * (((i * 7) % 90) / 90);
    const at = fine[Math.round(t * 89)];
    const d = unit(add(fine[89], fine[80], -1));
    const out = along([Math.cos(a), Math.sin(a), Math.sin(a * 1.7)], d);
    card(mesh, { at, dir: add(d, out, 0.4), face: out, len: 0.12, wide: 0.026, curl: -0.5, color: [times(rgb(c.dark), 0.7), rgb(c.dark)], matter: M.lock, hold: [[s.of(`tail${TAIL - 1}`), 1]], flex: 0.1, segments: 5, extra: (i % 10) / 10 });
  }
  return { span, skull, e };
}

/** Weight on the feet, breath in the ribs, eyes on you. */
function stand(p: Pose, m: Mood, roar: number) {
  const w = m.t * 1.5;
  const breath = Math.sin(w);
  p.scale('spine1', 1 + breath * 0.008);
  p.turn('spine1', breath * 0.4 - roar * 2, m.x * 2.5, 0);
  p.turn('chest', -breath * 0.4 - roar * 2, m.x * 4, 0);
  p.turn('neck0', -m.y * 6 + breath * 0.7 - roar * 9, m.x * 13, 0);
  p.turn('neck1', -m.y * 7 - roar * 5, m.x * 14, -m.x * 2);
  p.turn('head', -m.y * 14 + 4 - breath * 0.5 + roar * 3 + Math.sin(m.t * 27) * roar * 0.7, m.x * 23, -m.x * 5 + Math.sin(m.t * 0.37) * 2);
  // panting a little, then all the way open
  p.turn('jaw', -2.5 + Math.max(0, Math.sin(m.t * 0.31) - 0.75) * (10 + 6 * Math.sin(m.t * 9)) + roar * 38, 0, 0);
  const lash = 1 + m.act * 1.2;
  p.chain('tail', TAIL, (t, i) => [Math.sin(m.t * 0.8 - i * 0.5) * 3 * t, Math.sin(m.t * 1.3 * lash - i * 0.6) * 9 * t * lash, Math.sin(m.t * 0.9 - i * 0.4) * 2]);
}
const roarOf = (m: Mood) => (m.since < 2 ? smooth(0.06, 0.3, m.since) * (1 - smooth(1.35, 1.9, m.since)) : 0);
/** Breath and grit from an open mouth. */
function shout(d: Dust, p: Pose, m: Mood, color: Rgb, breath: Rgb) {
  const roar = roarOf(m);
  if (roar < 0.4) return;
  const mouth = p.where('jaw', add(p.bones.at('jaw'), [0, -0.02, 0.22]));
  const ahead = unit(add(p.way('head', [0, -0.05, 1]), p.way('jaw', [0, 0.4, 1])));
  d.every('breath', 70, m.dt, () => d.add('mist', { at: jitter(mouth, 0.02), v: add(times(ahead, any(1.2, 2.2)), [any(0.25), any(0.2), any(0.25)]), size: any(0.03, 0.06), grow: 6, color: breath, strength: 0.03, life: 1.1, rise: 0.15, drag: 1.7, wild: 0.4 }));
  d.every('grit', 60, m.dt, () => d.add('spark', { at: jitter(mouth, 0.03), v: add(times(ahead, any(1.5, 3.4)), [any(0.6), any(0.6), any(0.6)]), size: any(0.004, 0.009), color, strength: 0.6, life: 1.3, rise: -0.3, drag: 1.3, wild: 1.1, streak: 0.6 }));
}
const feet = [['pawFL', 0.13], ['pawFR', 0.13], ['pawBL', 0.13], ['pawBR', 0.13], ['spine0', 0.4], ['chest', 0.36]] as [string, number][];

export const lion = /*#__PURE__*/ beast({
  id: 'lion', name: 'Lion', about: 'More than four thousand locks of mane over a coat that lies flat, so every muscle shows.', act: 'Roar', lasts: 2,
  view: { at: [0, 0.72, 0.08], far: 4.0, turn: 34, tip: 4 },
  feet, fur: { layers: 12, long: 0.034, fine: 200, stand: 0.28 },
  coats: [
    { name: 'Savanna', colors: { coat: '#b08e68', pale: '#e6dac6', dark: '#21150f', nose: '#4a322c', eye: '#94683a', ear: '#8a6c5c', mane: '#a67c50', mane2: '#2c1a12', dust: '#ffdca0', breath: '#ffe6bf' }, scene: { high: '#b8ab92', low: '#4e4334', glow: '#a88c60', key: '#fff3e6', rim: '#ffe0bc', floor: 0, bright: 0.9, ground: { kind: 'earth', color: '#9a8064' }, lights: 0.3 } },
    { name: 'White', colors: { coat: '#ddd2bf', pale: '#fbf6ec', dark: '#8a7a68', nose: '#a8706c', eye: '#86b4cc', ear: '#c8a098', mane: '#ece2d0', mane2: '#a8947a', dust: '#fff6e0', breath: '#f2f6ff' }, scene: { high: '#a8b4bc', low: '#4a4a42', glow: '#b8a884', key: '#fff8ee', rim: '#eef2ff', floor: 0, bright: 0.92, ground: { kind: 'earth', color: '#b0a48c' }, lights: 0.35 } },
    { name: 'Black mane', colors: { coat: '#a57a4a', pale: '#dcc6a2', dark: '#120c09', nose: '#241716', eye: '#d08a24', ear: '#6a5248', mane: '#4a2f1c', mane2: '#0f0a08', dust: '#ffc98a', breath: '#ffe0c0' }, scene: { high: '#8a6a68', low: '#2c1e1c', glow: '#c86a34', key: '#ffe6c8', rim: '#ffae6a', floor: 0, bright: 1.1, ground: { kind: 'earth', color: '#8a5f42' }, lights: 0.5 } },
  ],
  *build(mesh, s, c) {
    const [coat, pale, dark, mane, mane2] = [c.coat, c.pale, c.dark, c.mane, c.mane2].map(rgb);
    const { span, skull, e } = yield* bigCat(mesh, s, c as unknown as CatTones, {
      stride: [0.05, -0.05, -0.06, 0.07], low: 0, long: 1.05, tuft: true, jowl: 1.16, bridge: 1.38, ruff: 0,
      tail: (t) => blend(coat, dark, smooth(0.87, 0.95, t)),
      coat(q) {
        const [x, yy, z] = q.at;
        const under = smooth(-0.3, -0.9, q.n[1]) * 0.7;
        const inner = yy < 0.55 ? smooth(0.2, 0.9, -q.n[0] * Math.sign(x)) * 0.5 : 0;
        q.color = blend(q.color, pale, Math.max(under, inner));
        // darker along the back, faint spots left from being a cub, sand on the feet
        const patch = mottle(yy * 14, z * 14, Math.sign(x) * 3);
        q.color = times(q.color, (0.96 + 0.12 * (patch - 0.5)) * (1 - 0.14 * smooth(0.86, 0.95, yy)));
        q.color = blend(q.color, pale, 0.22 * smooth(0.16, 0.02, yy));
        q.extra = (q.extra ?? 0) * (0.42 + 0.2 * patch) * (1 + under);
      },
      face(q, a, u, at) {
        const near = (x: number, yy: number, rx: number, ry: number) => smooth(1.25, 0.6, Math.hypot((a - x) / rx, (u - yy) / ry));
        // light under and over the eye, on the lips and the chin
        const light = Math.max(near(36, 4, 13, 5) * 0.26, near(27, 27, 9, 5) * 0.2, smooth(-7, -14, u) * smooth(46, 30, a) * 0.95, smooth(-22, -32, u) * 0.8);
        q.color = blend(q.color, pale, light);
        // darker down the forehead and along the bridge
        q.color = times(q.color, 1 - 0.22 * smooth(12, 0, a) * smooth(25, 60, u) - 0.13 * smooth(10, 3, a) * smooth(28, 5, u) + 0.07 * (mottle(at[0] * 40, at[1] * 40, at[2] * 40) - 0.5));
        const tear = offLine(a, u, [[20, 11], [16, 5], [15, -1]]);
        q.color = blend(q.color, dark, 0.75 * smooth(2.4, 0.6, tear[0]) * (1 - 0.7 * tear[1]));
        const outer = offLine(a, u, [[42, 15], [52, 13]]);
        q.color = blend(q.color, dark, 0.4 * smooth(2.6, 0.6, outer[0]));
        // rows of dots where the whiskers grow
        if (a > 9 && a < 26 && u < -5 && u > -17) q.color = blend(q.color, dark, 0.8 * smooth(0.62, 0.8, Math.cos((u + 7.2) * 2.05) * 0.5 + Math.cos(a * 1.65 + u) * 0.5));
        if (at[1] > 0.08 && Math.abs(at[0]) > 0.075 && q.n[2] < 0.05) q.color = blend(q.color, dark, 0.75);
      },
    });
    // The mane is grown on a form of its own: a collar behind the ears, down the throat and over the chest.
    const form = new Clay(s);
    form.base = { color: c.mane2, k: 0.09, matter: M.fur, fur: 0.5 };
    form.ball('head', e(0, 0.02, -0.085), [0.15, 0.148, 0.08], { fur: 0.35 });
    form.ball('neck1', [0, 1.06, 0.62], [0.175, 0.2, 0.13]);
    form.ball('neck0', [0, 0.95, 0.52], [0.19, 0.235, 0.17]);
    form.ball('neck0', [0, 1.03, 0.42], [0.11, 0.12, 0.17]);
    form.ball('chest', [0, 0.78, 0.5], [0.16, 0.23, 0.14]);
    const round = yield* form.skin(mesh, 0.019, (q) => { q.color = blend(q.color, times(mane, 0.6), smooth(1.12, 1.25, q.at[1])); });
    const grow = (part: readonly [number, number], gap: number, want: (q: Corner) => boolean, long: number, seed: string) => scatter(mesh, part, gap, seed, want, (q, rand) => {
      const [x, yy, z] = q.at;
      const front = smooth(0.66, 0.76, z) * smooth(0.95, 1.05, yy);
      const crown = smooth(1.18, 1.27, yy);
      // combed back from the face, then down with its own weight
      const out = unit([x * 1.4, yy - 1.1, 0]);
      const lie: Vec = add(add([x * 1.6, -1, -0.55], out, front * 1.25 + crown * 0.5), [0, 0.7, -0.8], crown);
      const wave = mottle(x * 9 + 5, yy * 9, z * 9) - 0.5;
      const dir = add(add(along(lie, q.n), q.n, lerp(0.16, 0.30, front) + rand() * 0.1 - crown * 0.16), [wave, 0, 0], 0.7);
      const l = long * lerp(0.23, 0.115, Math.max(front * 0.75, crown)) * lerp(0.7, 1.3, rand()) * (1 + 0.45 * smooth(0.95, 0.7, yy));
      // golden round the face, dark on the neck and chest
      const shade = clamp(front * 0.95 + crown * 0.25 + (mottle(x * 6, yy * 6, z * 6) - 0.5) * 0.9 + rand() * 0.25 + smooth(0.75, 1.1, yy) * 0.3 - 0.1);
      const tone = blend(mane2, mane, shade);
      card(mesh, { at: add(q.at, q.n, -0.01), dir, face: q.n, len: l, wide: lerp(0.011, 0.024, rand()), curl: lerp(-0.6, 0.1, rand()), sweep: wave * 1.6 + (rand() - 0.5) * 0.7, drop: blend([0, -1.15, -0.1], [0, -0.5, -0.75], crown), color: [times(tone, 0.86), blend(tone, mane, 0.16)], matter: M.lock, hold: q.hold, flex: 0.16, segments: 7, extra: rand(), arch: 0.28 });
    });
    yield* grow(round, 0.0108, (q) => q.n[1] > -0.75, 1, 'mane');
    yield* grow(round, 0.0095, (q) => q.at[1] > 1.2 && q.n[1] > -0.2, 0.92, 'forelock');
    // and it creeps on to the head: low over the brow, down the cheeks and under the chin
    yield* grow(skull, 0.0094, (q) => {
      const at: Vec = [q.at[0], q.at[1] - SKULL[1], q.at[2] - SKULL[2]];
      const [a, u] = onFace(at);
      return (a > 60 - 14 * smooth(-10, -40, u) || u > 50 - 10 * smooth(10, 40, a)) && Math.hypot(Math.abs(at[0]) - 0.097, at[1] - 0.112, at[2] + 0.045) > 0.044;
    }, 0.62, 'cheek');
    yield* grow(span, 0.02, (q) => q.at[1] > 0.5 && q.at[2] > 0.3 && q.at[1] > 0.9 - (q.at[2] - 0.3) * 2.2 && Math.abs(q.at[0]) < 0.13 && Math.abs(q.n[1]) < 0.7, 0.8, 'bib');
  },
  pose(p, m) {
    stand(p, m, roarOf(m));
    p.scale('head', 1.14);
    p.turn('neck0', 8, 0, 0);
    p.turn('head', -8, 0, 0);
  },
  effects(d, p, m, c) {
    d.every('gold', 12, m.dt, () => d.add('spark', { at: [any(1.7), any(0.05, 1.6), any(1.3)], v: [any(0.05, 0.2), any(0.05), any(0.06)], size: any(0.004, 0.01), color: c.dust, strength: 0.4, life: 5, wild: 0.14, drag: 0.5 }));
    d.every('haze', 3, m.dt, () => d.add('mist', { at: [any(1.6), any(0.03, 0.12), any(1.2)], v: [0.07, 0.01, any(0.04)], size: any(0.3, 0.55), grow: 1.5, color: c.dust, strength: 0.03, life: 5, wild: 0.03 }));
    shout(d, p, m, c.dust, c.breath);
    if (m.since < 0.05 && m.dt) for (let i = 0; i < 30; i++) d.add('mist', { at: [any(0.5), 0.03, any(0.6)], v: [any(0.7), any(0, 0.25), any(0.7)], size: any(0.05, 0.12), grow: 4, color: c.dust, strength: 0.08, life: 1.8, drag: 1.4, wild: 0.2 });
  },
});

/** The black strokes on a tiger's face, in degrees across and up. */
const STROKES: [wide: number, line: [number, number][]][] = [
  [3.6, [[11, 37], [19, 42], [31, 39]]], [3.0, [[17, 30], [24, 34], [32, 31]]], [2.6, [[38, 38], [47, 34], [54, 26]]],
  [3.4, [[0, 45], [8, 49], [17, 51], [31, 46]]], [3.4, [[3, 56], [18, 60], [38, 53]]], [3.6, [[0, 66], [20, 69], [48, 60]]],
  [2.6, [[3, 34], [5, 46]]], [2.2, [[9, 22], [12, 30]]],
  [3.4, [[40, 15], [51, 12], [60, 2], [62, -12], [57, -26]]], [4.2, [[55, 27], [69, 18], [76, 2], [75, -18], [68, -34]]],
  [4.6, [[69, 37], [84, 23], [91, 4], [90, -20], [83, -40]]], [2.8, [[33, 3], [43, -2], [49, -12]]],
  [2.8, [[50, 34], [58, 38], [66, 47]]], [4.8, [[98, 32], [106, 10], [106, -16], [99, -40]]], [4.6, [[112, 30], [119, 8], [119, -16], [111, -42]]], [4.6, [[127, 22], [132, 0], [130, -24]]],
];
export const tiger = /*#__PURE__*/ beast({
  id: 'tiger', name: 'Tiger', about: 'On the prowl in falling snow, breath showing, every stripe painted into the fur.', act: 'Roar', lasts: 2,
  view: { at: [0, 0.62, 0.06], far: 3.9, turn: 38, tip: 5 },
  feet, fur: { layers: 12, long: 0.052, fine: 190, stand: 0.3 },
  coats: [
    { name: 'Siberian', colors: { coat: '#b96a30', pale: '#efe8de', dark: '#140e0c', nose: '#d9a598', eye: '#bf9a4a', ear: '#b89484', dust: '#f4f8ff', breath: '#eaf2ff' }, scene: { high: '#9fb0be', low: '#3a4650', glow: '#7f98a8', key: '#fff6ea', rim: '#dcecff', floor: 0, bright: 0.86, ground: { kind: 'snow', color: '#dfe8f2' }, lights: 0.3 } },
    { name: 'White', colors: { coat: '#e6e0d6', pale: '#fbf9f5', dark: '#2c211c', nose: '#c48a86', eye: '#8fbad0', ear: '#d8b4ac', dust: '#ffffff', breath: '#ffffff' }, scene: { high: '#8ea4bc', low: '#2e3a4a', glow: '#6d8aa8', key: '#fff8f0', rim: '#d0e2ff', floor: 0, bright: 0.86, ground: { kind: 'snow', color: '#d4e0f0' }, lights: 0.3 } },
    { name: 'Golden', colors: { coat: '#d9a05e', pale: '#fbf0de', dark: '#7a4420', nose: '#c88a7c', eye: '#d8b46a', ear: '#d8b49c', dust: '#fff0d0', breath: '#fff4e4' }, scene: { high: '#a8a888', low: '#38402c', glow: '#b8a050', key: '#fff2d8', rim: '#ffe8b8', floor: 0, bright: 1, ground: { kind: 'earth', color: '#8a7a50' }, lights: 0.5 } },
  ],
  *build(mesh, s, c) {
    const [pale, coat, dark] = [c.pale, c.coat, c.dark].map(rgb);
    const low = 0.05;
    const far = (t: number, cut: number, soft = 0.16) => smooth(cut, cut + soft, t);
    yield* bigCat(mesh, s, c as unknown as CatTones, {
      stride: [0.17, -0.14, -0.13, 0.17], low, long: 1.13, tuft: false, jowl: 1, bridge: 1, ruff: 1,
      tail: (t, a) => (t > 0.94 ? dark : blend(blend(coat, pale, smooth(0.3, 0.42, Math.min(a, 1 - a)) * 0.9), dark, far(Math.sin(t * 64 + Math.sin(a * 6.28) * 0.5), 0.2, 0.3))),
      coat(q) {
        const [x, yy, z] = [q.at[0], q.at[1] + low * Math.min(1, q.at[1] / 0.65), q.at[2]];
        const side = x < 0 ? 31.7 : 0;
        // white below, inside the legs and up the chest
        const under = Math.max(smooth(-0.15, -0.75, q.n[1]) * smooth(0.35, 0.6, yy), yy < 0.62 ? smooth(0.15, 0.8, -q.n[0] * Math.sign(x)) : 0, smooth(0.35, 0.9, q.n[2]) * smooth(0.46, 0.6, yy) * smooth(0.42, 0.5, z) * smooth(0.95, 0.8, yy), 0.5 * smooth(0.12, 0.03, yy));
        q.color = blend(q.color, times(coat, 0.8), smooth(0.8, 0.94, yy) * 0.5);
        q.color = blend(q.color, pale, under * 0.95);
        // Stripes hang from the spine and climb from the belly. Each is its own length, some split in two.
        const drift = (mottle(yy * 5 + side, z * 4) - 0.5) * 0.14 + (mottle(yy * 14 + side, z * 9, 5) - 0.5) * 0.035;
        const lean = (yy - 0.75) * 0.16;
        const at = (z + drift + lean) * 9.6 + side * 0.31;
        const one = Math.floor(at);
        const chance = mottle(one * 7.7 + 0.5, side + 0.5, 2.5);
        const f = Math.abs(at - one - 0.5) * 2;
        const down = lerp(0.62, 0.42, chance);
        const thick = 0.42 * smooth(down, down + 0.2, yy) * (0.75 + 0.5 * mottle(yy * 11, one * 3.3, side));
        const rise = 0.34 * smooth(0.78, 0.56, yy) * smooth(0.38, 0.55, yy) * (chance > 0.4 ? 1 : 0.3);
        const split = chance > 0.35 && chance < 0.8 ? 0.17 * smooth(0.56, 0.68, yy) * smooth(0.88, 0.76, yy) : 0;
        const wide = Math.max(thick, rise) * (z > 0.2 ? lerp(1, 0.42, smooth(0.2, 0.36, z) * smooth(0.95, 0.8, yy)) : 1);
        const trunk = smooth(wide + 0.07, wide - 0.05, f) * (1 - smooth(split + 0.02, split - 0.05, f) * Number(split > 0.05));
        // rings on the legs: bold behind, a few broken bars in front
        const ringAt = (yy + (mottle(z * 12, yy * 6, side) - 0.5) * 0.05) * 15.5;
        const g = Math.abs(ringAt - Math.floor(ringAt) - 0.5) * 2;
        const inner = smooth(0, 0.7, -q.n[0] * Math.sign(x));
        const bar = 0.4 * smooth(0.06, 0.16, yy) * (z > 0 ? 0.3 + 0.7 * inner : 0.85) * (0.6 + 0.8 * mottle(ringAt * 2.1, z * 8, side));
        const leg = smooth(bar + 0.08, bar - 0.05, g) * smooth(0.02, 0.2, bar);
        q.color = blend(q.color, dark, lerp(leg, trunk, smooth(0.46, 0.58, yy)) * 0.97);
        if (z > 0.4 && yy > 0.6) q.extra = (q.extra ?? 0) * 1.35;
      },
      face(q, a, u, at) {
        const near = (x: number, yy: number, rx: number, ry: number) => smooth(1.2, 0.75, Math.hypot((a - x) / rx, (u - yy) / ry));
        const wob = (mottle(at[0] * 60 + 9, at[1] * 60, at[2] * 60) - 0.5) * 3;
        const light = Math.max(near(28, 31, 17, 9), near(36, 4, 14, 7), smooth(44, 58, a + wob) * smooth(16, 4, u), smooth(-5, -12, u) * smooth(48, 34, a), smooth(-20, -28, u), near(66, 32, 13, 9) * 0.8);
        q.color = blend(q.color, times(coat, 0.86), smooth(16, 6, a) * smooth(60, 20, u) * smooth(-6, 4, u) * 0.6);
        q.color = blend(q.color, pale, light * smooth(125, 100, a));
        let ink = 0;
        for (const [w, line] of STROKES) {
          const [d, t] = offLine(a + wob * (at[0] < 0 ? 1.3 : 0.7), u + wob * 0.6, line);
          // brush strokes: thin at both ends
          const thick = w * (0.45 + 0.75 * Math.sin(Math.PI * clamp(t * 0.86 + 0.1)));
          ink = Math.max(ink, smooth(thick, thick * 0.55, d));
        }
        const tear = offLine(a, u, [[20, 12], [17, 5], [16, -1]])[0];
        ink = Math.max(ink, smooth(2.6, 0.8, tear) * 0.9);
        // hoops over the back of the head
        const hoop = Math.abs((((at[2] + (mottle(at[0] * 20, at[1] * 20) - 0.5) * 0.02) * 26) % 1 + 1) % 1 - 0.5) * 2;
        ink = Math.max(ink, smooth(0.42, 0.28, hoop) * smooth(-0.03, -0.06, at[2]) * smooth(0.0, 0.05, at[1]) * smooth(0.1, 0.07, Math.abs(at[0])));
        if (a > 9 && a < 27 && u < -5 && u > -17) ink = Math.max(ink, 0.85 * smooth(0.35, 0.75, Math.cos((u + 7.2) * 2.05)) * smooth(0.2, 0.7, Math.cos(a * 1.4 + u)));
        q.color = blend(q.color, dark, ink * 0.96);
        // black backs to the ears, each with a white spot
        if (at[1] > 0.075 && Math.abs(at[0]) > 0.068 && q.n[2] < 0.12) q.color = blend(pale, dark, smooth(0.012, 0.02, Math.hypot(Math.abs(at[0]) - 0.104, at[1] - 0.112)));
        q.extra = (q.extra ?? 0) * (1 + 0.8 * smooth(50, 75, a) * smooth(20, 0, u));
      },
    });
  },
  pose(p, m) {
    stand(p, m, roarOf(m));
    // a slow shift of weight, shoulders rolling, head carried low
    const w = Math.sin(m.t * 0.75);
    p.move('chest', w * 0.008, 0, 0);
    p.scale('head', 1.15);
    p.turn('neck0', 30, 0, 0);
    p.turn('neck1', 12, 0, 0);
    p.turn('head', -38, 0, 0);
  },
  effects(d, p, m, c) {
    d.every('snow', 46, m.dt, () => d.add('snow', { at: [any(2), any(1.4, 2), any(1.6)], v: [any(0.12), any(-0.35, -0.2), any(0.12)], size: any(0.005, 0.014), color: c.dust, strength: 0.85, life: 6.5, wild: 0.16, drag: 0.05 }));
    if (Math.sin(m.t * 1.5) < -0.2 && m.act < 0.1) d.every('puff', 9, m.dt, () => d.add('mist', { at: p.where('head', add(p.bones.at('head'), [any(0.02), 0.02, 0.34])), v: add(times(p.way('head', [0, -0.2, 1]), 0.3), [any(0.04), 0.02, any(0.04)]), size: any(0.02, 0.04), grow: 5, color: c.breath, strength: 0.10, life: 1.5, rise: 0.1, drag: 1.2, wild: 0.15 }));
    shout(d, p, m, c.dust, c.breath);
    if (m.since < 0.05 && m.dt) for (let i = 0; i < 40; i++) d.add('snow', { at: [any(0.5), 0.02, any(0.7)], v: [any(0.9), any(0.1, 0.9), any(0.9)], size: any(0.006, 0.018), color: c.dust, strength: 0.9, life: 1.6, rise: -1, drag: 0.8, wild: 0.3 });
  },
});
