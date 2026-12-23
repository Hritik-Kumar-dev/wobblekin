import { beast } from '../beast.ts';
import { any, jitter } from '../dust.ts';
import { Clay, M, add, along, blend, card, clamp, curve, dot, eyeball, lerp, mottle, offLine, ramp, rgb, scatter, scute, share, sheet, smooth, spike, sweep, times, tube, unit } from '../sculpt.ts';
import type { Corner, Hold, Steps, Vec } from '../sculpt.ts';

/* ── Goldfish ── */

const TAIL = 7;
export const goldfish = /*#__PURE__*/ beast({
  id: 'goldfish', name: 'Goldfish', about: 'A fantail in gilded scales, with fins that fade to nothing at the edge.', act: 'Dart and bubble', lasts: 1.7,
  view: { at: [0, 0, -0.3], far: 4.5, turn: 62, tip: 4 },
  gloss: 1,
  coats: [
    { name: 'Red gold', colors: { back: '#c8400f', side: '#ee8a2e', belly: '#f6cf94', fin: '#ee6a20', edge: '#fff0dc', eye: '#c88a34', lip: '#f0a070', bubble: '#d8f4ff' }, scene: { high: '#3f8f96', low: '#0c2a30', glow: '#2f6f6a', key: '#fff6e4', rim: '#c4f4ee', bright: 1.05, water: true } },
    { name: 'Calico', colors: { back: '#3a4562', side: '#e9e4dc', belly: '#fbf7f0', fin: '#d9602f', edge: '#ffffff', eye: '#cfc8b4', lip: '#eec4b0', bubble: '#e4f6ff' }, scene: { high: '#5f9a8c', low: '#122e2c', glow: '#3f7f6f', key: '#fff8ea', rim: '#d4fff0', bright: 1.0, water: true } },
    { name: 'Black moor', colors: { back: '#17141a', side: '#3a3036', belly: '#7a5a3f', fin: '#2a2228', edge: '#8a6a4a', eye: '#c08a34', lip: '#4a3c40', bubble: '#ffe9c2' }, scene: { high: '#8f7f4a', low: '#241c0e', glow: '#7a6028', key: '#fff0d4', rim: '#ffe0a0', bright: 1.2, water: true } },
  ],
  *build(mesh, s, c) {
    s.add('root', [0, 0, 0.1]);
    s.add('head', [0, 0, 0.42], 'root');
    s.add('jaw', [0, -0.06, 0.70], 'head');
    s.chain('tail', Array.from({ length: TAIL }, (_, i) => [0, 0.03, 0.02 - i * 0.22] as Vec), 'root');
    const [back, side, belly, fin, edge] = [c.back, c.side, c.belly, c.fin, c.edge].map(rgb);
    // the outline from the side: a hump behind the head, a deep belly, a slim root to the tail
    const top = (t: number) => ramp([[0, -0.02], [0.06, 0.05], [0.18, 0.165], [0.36, 0.315], [0.5, 0.325], [0.72, 0.195], [0.9, 0.115], [1, 0.12]], t);
    const low = (t: number) => ramp([[0, -0.085], [0.06, -0.15], [0.2, -0.265], [0.4, -0.375], [0.55, -0.355], [0.74, -0.18], [0.9, -0.035], [1, -0.03]], t);
    const wide = (t: number) => ramp([[0, 0.035], [0.05, 0.1], [0.15, 0.17], [0.27, 0.222], [0.44, 0.262], [0.6, 0.215], [0.78, 0.105], [0.94, 0.038], [1, 0.026]], t);
    const zOf = (t: number) => lerp(0.785, -0.56, t);
    const START = 0.225;
    const holdZ = (z: number): Hold => {
      const p = clamp((0.02 - z) / 0.22, 0, TAIL - 1.001);
      const i = Math.floor(p);
      const front = smooth(0.1, 0.5, z);
      return z > 0.02 ? [[s.of('root'), 1 - front], [s.of('head'), front]] : [[s.of(`tail${i}`), 1 - (p - i)], [s.of(`tail${i + 1}`), p - i]];
    };
    const calico = c.side === '#e9e4dc';
    /** up is 1 on the back and -1 on the belly; a tells the sides apart. */
    const paint = (t: number, up: number, a: number): Vec => {
      let k = blend(blend(belly, side, smooth(-0.92, -0.15, up)), back, smooth(-0.05, 0.85, up + (mottle(t * 11, a * 13) - 0.5) * 0.5));
      if (calico) {
        const q = mottle(t * 7 + 3, a * 9, 1) + 0.35 * mottle(t * 19, a * 22, 4);
        k = blend(blend(side, fin, smooth(0.72, 0.86, q) * smooth(-0.9, -0.2, up)), back, smooth(0.42, 0.28, q) * smooth(-0.6, 0.3, up) * 0.9);
        k = blend(k, [0.08, 0.08, 0.1], smooth(0.78, 0.86, mottle(t * 60, a * 70, 9)) * 0.8);
      }
      return times(k, 0.93 + 0.14 * mottle(t * 40, a * 60, 2));
    };
    const line = Array.from({ length: 96 }, (_, i): Vec => { const t = lerp(START, 1, i / 95); return [0, (top(t) + low(t)) / 2, zOf(t)]; });
    const tOf = (t: number) => lerp(START, 1, t);
    tube(mesh, {
      line, wide: (t) => wide(tOf(t)) * 0.985, high: (t) => ((top(tOf(t)) - low(tOf(t))) / 2) * 0.985, sides: 72, weave: [26, 27], hold: (t) => holdZ(zOf(tOf(t))),
      extra: (_t, a) => 0.25 * smooth(0.36, 0.5, Math.min(a, 1 - a)),
      shape: (t, a) => 1 + (mottle(t * 9, a * 7) - 0.5) * 0.012,
      color: (t, a) => paint(tOf(t), Math.cos(a * Math.PI * 2), a),
    });
    // The head is one piece, from the nape to the lips, with the gill covers standing off it.
    const N = 80;
    const table = Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * 0.4; return [(top(t) + low(t)) / 2, (top(t) - low(t)) / 2, wide(t)]; });
    const shapeAt = (z: number) => { const p = clamp((0.785 - z) / 1.345 / 0.4) * N; const i = Math.min(N - 1, Math.floor(p)); return [0, 1, 2].map((j) => lerp(table[i][j], table[i + 1][j], p - i)); };
    const shell = (x: number, y: number, z: number, grow: number) => {
      const [mid, h, w] = shapeAt(z);
      const [a, b] = [x / (w + grow), (y - mid) / (h + grow)];
      const k0 = Math.hypot(a, b);
      const k1 = Math.hypot(a / (w + grow), b / (h + grow));
      return [k1 < 1e-6 ? -w : ((k0 * (k0 - 1)) / k1) * 0.82, b] as const;
    };
    const head = new Clay(s);
    head.base = { color: c.side, k: 0.03, matter: M.skin, fur: 0 };
    head.form('head', [0, -0.03, 0.58], 0.36, (x, y, z) => { const [d, b] = shell(x, y, z, 0.003); return Math.max(d, z - 0.772, (0.402 + 0.05 * b * b - z) * 0.7); });
    const lidZ = (b: number) => 0.372 + 0.09 * Math.pow(Math.abs(b + 0.12), 2.4);
    head.form('head', [0, -0.05, 0.47], 0.32, (x, y, z) => { const [d, b] = shell(x, y, z, 0.0125 * smooth(0.6, 0.42, z)); return Math.max(d, (lidZ(b) - z) * 0.75, (b - 0.56) * 0.2, z - 0.7); }, { k: 0.012 });
    for (const k of [1, -1]) {
      // small lips that point up a little, ready to pout
      head.limb('head', [0, -0.022, 0.798], [k * 0.034, -0.05, 0.766], 0.0125, 0.012, { k: 0.02 });
      head.limb('jaw', [0, -0.074, 0.79], [k * 0.032, -0.06, 0.764], 0.0125, 0.0115, { k: 0.02 });
      // a low ring for the eye to sit in, and a nostril with its flap
      const eye: Vec = [k * 0.1, 0.034, 0.602];
      const see = unit([k * 0.95, 0.1, 0.3]);
      head.ball('head', add(eye, see, 0.002), 0.0615, { k: 0.028 });
      head.ball('head', add(eye, see, 0.05), 0.049, { cut: true, k: 0.01, color: '#20100a' });
      head.limb('head', [k * 0.054, 0.032, 0.722], [k * 0.063, 0.04, 0.706], 0.0125, 0.01, { k: 0.018 });
      head.ball('head', [k * 0.061, 0.038, 0.727], 0.007, { cut: true, k: 0.005, color: '#2a1008' });
      eyeball(mesh, s.of('head'), eye, 0.0545, see, c.eye, 0, 0.62);
    }
    head.ball('head', [0, -0.05, 0.802], [0.02, 0.0115, 0.045], { cut: true, color: '#4a1a12', k: 0.009 });
    const lip = rgb(c.lip);
    yield* head.skin(mesh, 0.0078, (q) => {
      const [x, y, z] = q.at;
      const [, b] = shell(x, y, z, 0);
      const t = (0.785 - z) / 1.345;
      const a = Math.atan2(x, b) / 6.283;
      const cut = q.color[0] < 0.2;
      const cover = smooth(0.62, 0.5, z) * smooth(0.6, 0.45, b);
      // creases of the cheek plates, in arcs round the eye
      const arc = Math.hypot(z - 0.6, (y - 0.02) * 0.92);
      const crease = Math.exp(-(((arc - 0.135) / 0.007) ** 2)) * smooth(0.25, 0.05, b) * smooth(0.7, 0.62, z) + 0.6 * Math.exp(-(((arc - 0.088) / 0.005) ** 2)) * smooth(0.1, -0.1, b);
      const fine = mottle(Math.atan2(y, z - 0.62) * 26, arc * 7) - 0.5;
      q.at = add(q.at, q.n, -0.0042 * crease + 0.0016 * fine * cover);
      if (!cut) {
        let k = paint(t, b, a);
        k = blend(k, times(blend(side, [1, 0.88, 0.62], 0.4), 0.94 + 0.3 * fine), cover * 0.55);
        k = times(k, 1 - 0.38 * crease);
        q.color = blend(k, lip, smooth(0.752, 0.775, z) * 0.8);
      }
      // the edge of the cover is dark where it meets the scales
      q.color = blend(q.color, blend(back, [0.16, 0.03, 0.02], 0.6), smooth(0.012, 0.002, Math.abs(z - lidZ(b))) * smooth(0.56, 0.4, b) * 0.55);
      q.extra = 0.86;
      q.flow = [0, 0, -1];
    });
    // fins: each a sheet from a root on the body to a loose edge
    const veil = (root: (u: number) => Vec, dir: (u: number) => Vec, len: (u: number) => number, sag: Vec, joints: (v: number) => Hold, loose: number, rays: number, across = 26, out = 18) => sheet(mesh, {
      at: (u, v) => {
        const l = len(u);
        // cloth folds that deepen towards the edge
        const ruffle = (Math.sin(u * 17 + v * 2) * 0.03 + Math.sin(u * 41 + 1) * 0.012) * v * v * (0.4 + loose);
        return add(add(add(root(u), unit(dir(u)), l * v), sag, l * v * v), [1, 0.2, 0], ruffle);
      },
      hold: (_u, v) => joints(v), color: (u, v) => blend(blend(fin, side, 0.25 * smooth(0.3, 0, v)), edge, smooth(0.45, 1, v + (mottle(u * 6, v * 3, rays * 9) - 0.5) * 0.3) * 0.85), matter: M.fin, across, out, flex: (_u, v) => loose * v * v, extra: rays,
    });
    const end = (v: number): Hold => share(s, 'tail', TAIL, lerp(0.42, 1, v));
    const rootOnly = (): Hold => [[s.of('root'), 1]];
    for (const k of [1, -1]) {
      // a double tail: on each side a long upper lobe and a fuller lower one
      veil((u) => [k * 0.012, lerp(0.045, 0.11, u), -0.545], (u) => [k * lerp(0.34, 0.14, u), lerp(-0.05, 0.85, u), -1], (u) => 0.62 + 0.46 * Math.pow(Math.sin(u * Math.PI * 0.8 + 0.25), 1.4), [k * 0.1, -0.26, -0.1], end, 0.8, 0.62, 34, 22);
      veil((u) => [k * 0.012, lerp(-0.025, 0.05, u), -0.545], (u) => [k * lerp(0.2, 0.38, u), lerp(-0.95, -0.06, u), -0.95], (u) => 0.62 + 0.42 * Math.pow(Math.sin((1 - u) * Math.PI * 0.8 + 0.25), 1.3), [k * 0.08, -0.24, -0.1], end, 0.85, 0.62, 34, 22);
      // pectoral, pelvic and anal fins in pairs
      veil((u) => [k * (0.205 - u * 0.012), -0.17 - u * 0.045, 0.335 - u * 0.05], (u) => [k * 0.8, lerp(-0.1, -1.0, u), -0.75], (u) => 0.22 + 0.13 * Math.sin(u * 2.6 + 0.3), [k * 0.03, -0.12, -0.25], rootOnly, 0.5, 0.3, 16, 12);
      veil((u) => [k * (0.09 + u * 0.01), -0.365 + u * 0.012, 0.13 - u * 0.09], (u) => [k * 0.35, -1, lerp(-0.25, -1.0, u)], (u) => 0.27 + 0.13 * Math.sin(u * 2.4 + 0.4), [0, -0.05, -0.3], rootOnly, 0.5, 0.32, 16, 12);
      veil((u) => [k * 0.03, lerp(-0.26, -0.13, u), lerp(-0.2, -0.38, u)], (u) => [k * 0.16, -1, lerp(-0.5, -1.1, u)], (u) => 0.27 + 0.1 * Math.sin(u * 2.2 + 0.4), [0, -0.05, -0.3], () => holdZ(-0.25), 0.5, 0.28, 14, 12);
    }
    // the sail on its back: a stiff first ray, then lower and softer
    veil((u) => { const z = lerp(0.27, -0.27, u); return [0, top((0.785 - z) / 1.345) - 0.015, z]; }, (u) => [0, 1, lerp(-0.45, -1.15, u)], (u) => lerp(0.46, 0.2, Math.pow(u, 0.75)) * smooth(-0.12, 0.05, u), [0, -0.03, -0.25], rootOnly, 0.35, 0.72, 40, 14);
  },
  pose(p, m) {
    const dash = m.act;
    const w = m.t * (2.6 + dash * 0.4) + (m.since < 1.7 ? m.since * 9 : 15.3);
    p.move('root', 0, Math.sin(m.t * 0.9) * 0.07 + m.y * 0.16, dash * 0.4 + Math.sin(m.t * 0.6) * 0.05);
    p.turn('root', m.y * -16 - m.vy * 5, 20 - m.x * -26 + Math.sin(w) * 3.5, m.vx * 6);
    p.turn('head', m.y * -7, m.x * 14 + Math.sin(w + 1) * 2.5, 0);
    p.chain('tail', TAIL, (t, i) => [0, Math.sin(w - i * 0.72) * lerp(3.5, 11, t) * (1 + dash * 0.7) - m.vx * 5, 0]);
    p.turn('jaw', 10 + 10 * Math.sin(m.t * 2.2) + dash * 14, 0, 0);
  },
  effects(d, p, m, c) {
    const blow = (n: number, v: number) => { for (let i = 0; i < n; i++) d.add('bubble', { at: jitter(p.where('jaw', [0, -0.05, 0.86]), 0.03), v: [any(v), any(0.1, 0.3), any(v)], size: any(0.012, 0.045), color: c.bubble, strength: 0.9, life: 3.4, rise: 0.75, drag: 1.3, wild: 0.35 }); };
    d.every('breath', 2.2, m.dt, () => blow(1, 0.08));
    d.every('motes', 9, m.dt, () => d.add('snow', { at: [any(1.9), any(1.3), any(1.9)], v: [any(0.04), any(0.04), any(0.04)], size: any(0.006, 0.018), color: c.bubble, strength: 0.35, life: 6, wild: 0.05 }));
    if (m.since < 0.05 && m.dt) blow(36, 0.9);
  },
});

/* ── Cobra ── */

const COIL = 26;
/** Seams between the plates on top of a cobra's head: across from the middle, and along from neck to nose. */
const SEAMS: [number, number][][] = [
  [[0, 0.262], [0, 0.372]], [[0, 0.262], [0.03, 0.252], [0.066, 0.285]], [[0.066, 0.285], [0.064, 0.36], [0.026, 0.388], [0, 0.372]],
  [[0.026, 0.388], [0.03, 0.44], [0.014, 0.462], [0, 0.462]], [[0.03, 0.44], [0.052, 0.462]], [[0.014, 0.462], [0.012, 0.47]], [[0, 0.462], [0, 0.55]],
  [[0, 0.507], [0.026, 0.504], [0.05, 0.488]], [[0.052, 0.462], [0.05, 0.488], [0.058, 0.52]], [[0, 0.55], [0.028, 0.546]], [[0.026, 0.504], [0.03, 0.53], [0.028, 0.546]],
  [[0.064, 0.36], [0.09, 0.372]], [[0.066, 0.285], [0.1, 0.3]], [[0.1, 0.24], [0.066, 0.285]],
];
/** Where the tall plates along the lip meet. */
const LIPS = [0.262, 0.298, 0.332, 0.364, 0.395, 0.425, 0.455, 0.486, 0.516];
export const snake = /*#__PURE__*/ beast({
  id: 'snake', name: 'Snake', about: 'A cobra on its coils. The hood opens, the tongue tastes the air and the head never loses you.', act: 'Strike', lasts: 1.1,
  view: { at: [0, 0.76, 0.05], far: 4.4, turn: 20, tip: 8 },
  feet: [['base', 1.0], ['coil4', 0.55]],
  pebble: 48,
  coats: [
    { name: 'Spectacled', colors: { back: '#6e4a2e', band: '#c9a878', belly: '#dcc79a', dark: '#1a110c', hood: '#8f6440', eye: '#5a3a1c', tongue: '#2a1418', dust: '#ffe6b8' }, scene: { high: '#8a8a72', low: '#2e2a20', glow: '#8f7a48', key: '#fff2dc', rim: '#ffe2b4', floor: 0, bright: 1.05, ground: { kind: 'rock', color: '#7a6a56' }, lights: 0.45 } },
    { name: 'Forest', colors: { back: '#17181a', band: '#6a5a34', belly: '#d9c06a', dark: '#08090a', hood: '#1f2022', eye: '#3a2a18', tongue: '#1a1214', dust: '#d8ffc0' }, scene: { high: '#5f7a58', low: '#16201a', glow: '#5a7a3a', key: '#fff6e0', rim: '#dcffd0', floor: 0, bright: 1.15, ground: { kind: 'earth', color: '#4e4a36' }, lights: 0.6 } },
    { name: 'Albino', colors: { back: '#ecd2a6', band: '#e0a860', belly: '#fdf4e0', dark: '#c98f58', hood: '#eccf9e', eye: '#c03a3a', tongue: '#d87a80', dust: '#fff0d0' }, scene: { high: '#7f8494', low: '#23252e', glow: '#6f6a80', key: '#fff4e6', rim: '#d8e0ff', floor: 0, bright: 0.92, ground: { kind: 'rock', color: '#6a6a72' }, lights: 0.35 } },
  ],
  *build(mesh, s, c) {
    s.add('base', [0, 0, 0]);
    // tail tip, round and round, then up into the neck
    const pts: Vec[] = [];
    for (let i = 0; i <= 44; i++) {
      const t = i / 44;
      const a = 0.6 + t * Math.PI * 5.35;
      const r = lerp(0.92, 0.40, Math.pow(t, 0.9));
      pts.push([Math.cos(a) * r, 0.045 + 0.07 * smooth(0, 0.25, t) + Math.pow(t, 1.4) * 0.30, Math.sin(a) * r]);
    }
    pts.push([-0.1, 0.55, -0.3], [0.0, 0.72, -0.28], [0, 0.95, -0.17], [0, 1.16, -0.05], [0, 1.33, 0.05], [0, 1.43, 0.16], [0, 1.47, 0.3]);
    const n = 760;
    const line = curve(pts, n);
    const rise = 0.86; // where the body leaves the coils
    const spots = Array.from({ length: COIL }, (_, i) => line[Math.round((i < 8 ? (i / 8) * rise : lerp(rise, 1, (i - 8) / (COIL - 9))) * (n - 1))]);
    s.chain('coil', spots, 'base');
    const place = (t: number) => (t < rise ? (t / rise) * 8 : 8 + ((t - rise) / (1 - rise)) * (COIL - 9));
    const hold = (t: number): Hold => {
      const p = clamp(place(t), 0, COIL - 1.001);
      const i = Math.floor(p);
      return [[s.of(`coil${i}`), 1 - (p - i)], [s.of(`coil${i + 1}`), p - i]];
    };
    const [back, band, belly, dark, hood] = [c.back, c.band, c.belly, c.dark, c.hood].map(rgb);
    // the hood: ribs swing out just behind the head and taper a long way down
    const spread = (t: number) => { const q = clamp((t - 0.918) / (0.991 - 0.918)); return Math.pow(Math.sin(Math.PI * Math.pow(q, 1.35)), 0.85); };
    const girth = (t: number) => ramp([[0, 0.004], [0.1, 0.05], [0.35, 0.112], [0.7, 0.132], [0.88, 0.1], [0.975, 0.082], [1, 0.086]], t);
    yield* sweep(mesh, {
      line, sides: 64, matter: M.serpent, weave: [470, 23], hold,
      wide: (t) => girth(t) + spread(t) * 0.205,
      high: (t) => girth(t) * (0.95 - spread(t) * 0.12),
      // thick along the spine, thin as a leaf at the edges, and cupped forwards
      thin: (t, a) => lerp(1, 0.16 + 0.84 * Math.pow(Math.abs(Math.cos(a * Math.PI * 2)), 1.6), spread(t)),
      bend: (t, a) => -Math.pow(Math.sin(a * Math.PI * 2), 2) * 0.075 * spread(t),
      // the neck turns to face you, so that the hood opens to both sides
      lay: (t) => [[1, 0, 0], smooth(rise, 0.915, t)],
      extra: (t, a) => { const q = Math.min(a, 1 - a); const under = lerp(0.37, 0.405, spread(t)); return q > under ? 0.85 : 0.46 * spread(t) * smooth(0.02, 0.14, q); },
      color: (t, a) => {
        const up = Math.min(a, 1 - a) * 2; // 0 on the back, 1 on the belly
        const open = spread(t);
        const chance = mottle(t * 190, a * 9, 1);
        // brown with pale bars that break up, darker down the spine
        let k = blend(back, dark, 0.35 * smooth(0.25, 0, up) + 0.3 * smooth(0.55, 0.8, mottle(t * 60, a * 4, 7)));
        const bar = Math.abs(((t * 34) % 1) - 0.5) * 2;
        k = blend(k, band, smooth(0.24, 0.05, bar + (chance - 0.5) * 0.55) * 0.75);
        k = blend(k, band, smooth(0.72, 0.86, chance) * 0.4);
        k = blend(k, blend(hood, band, chance * 0.45), open * 0.85);
        // the spectacles on the back of the hood: two rings joined below
        const q = (t - 0.9655) * 12;
        const x = up * 0.29;
        const ring = Math.abs(Math.hypot(x - 0.078, q - 0.03) - 0.036);
        const join = Math.abs(Math.hypot(x, q - 0.0) - 0.07) + (q > 0 ? 1 : 0);
        const mark = Math.min(ring, join);
        if (up < 0.6) k = blend(blend(k, dark, open * smooth(0.034, 0.024, mark) * 0.9), rgb(c.belly), open * smooth(0.0135, 0.0085, mark));
        // broad pale plates below, with two dark bars under the hood and a spot on each side
        const pale = blend(belly, band, 0.25 * mottle(t * 300, 1.5));
        const under = smooth(lerp(0.72, 0.6, open), lerp(0.78, 0.74, open), up);
        k = blend(k, pale, under);
        const spot = Math.hypot((t - 0.9715) * 12, (up - 0.7) * 0.34);
        k = blend(k, dark, smooth(0.042, 0.022, spot + (chance - 0.5) * 0.02) * open * 0.9);
        for (const [at, w] of [[0.938, 0.0035], [0.927, 0.0028], [0.915, 0.0022]]) k = blend(k, dark, under * smooth(w, w * 0.6, Math.abs(t - at)) * 0.78);
        return times(k, 0.94 + 0.12 * mottle(t * 700, a * 40));
      },
    });
    const last = `coil${COIL - 1}`;
    s.add('head', [0, 1.47, 0.3], last);
    s.add('jaw', [0, 1.448, 0.31], 'head');
    s.add('tongue', [0, 1.447, 0.5], 'jaw');
    const h = new Clay(s);
    h.base = { color: c.back, k: 0.04, matter: M.skin, fur: 0 };
    h.ball('head', [0, 1.482, 0.325], [0.094, 0.05, 0.105]);
    h.ball('head', [0, 1.486, 0.43], [0.074, 0.043, 0.1]);
    h.ball('head', [0, 1.479, 0.515], [0.05, 0.036, 0.052]);
    h.ball('head', [0, 1.46, 0.29], [0.085, 0.045, 0.08]);
    for (const k of [1, -1]) {
      h.ball('head', [k * 0.055, 1.462, 0.335], [0.046, 0.036, 0.09], { rot: [0, k * -6, 0] });
      h.limb('head', [k * 0.05, 1.455, 0.36], [k * 0.034, 1.459, 0.535], 0.027, 0.02, { k: 0.02 });
      h.limb('head', [k * 0.05, 1.515, 0.385], [k * 0.046, 1.511, 0.45], 0.015, 0.012, { k: 0.02 });
      h.ball('head', [k * 0.034, 1.485, 0.55], [0.0085, 0.0075, 0.0085], { cut: true, k: 0.005, color: '#0c0706' });
      h.ball('head', [k * 0.077, 1.497, 0.418], 0.0225, { cut: true, k: 0.007, color: c.dark });
    }
    h.ball('head', [0, 1.434, 0.415], [0.044, 0.014, 0.1], { cut: true, k: 0.01, color: '#a8606a' });
    const crease = (x: number, z: number, n1: number, yy: number) => {
      let d = 9;
      if (n1 > -0.1) for (const l of SEAMS) d = Math.min(d, offLine(x, z, l)[0] + 0.02 * smooth(0.45, 0.05, n1));
      // tall plates along the lip, and the line above them
      if (n1 < 0.75 && yy < 1.492) {
        const shelf = 1.476 + 0.006 * Math.sin(z * 30);
        if (yy < shelf) for (const at of LIPS) d = Math.min(d, Math.abs(z - at + (yy - shelf) * 0.35));
        if (z > 0.262) d = Math.min(d, Math.abs(yy - shelf));
      }
      return d;
    };
    yield* h.skin(mesh, 0.0052, (q) => {
      const [x, yy, z] = [Math.abs(q.at[0]), q.at[1], q.at[2]];
      const d = crease(x, z, q.n[1], yy);
      const seam = smooth(0.0036, 0.0008, d);
      const low = smooth(0.1, -0.45, q.n[1]) + smooth(1.47, 1.455, yy) * 0.5;
      if (q.color[0] > rgb(c.dark)[0] * 1.2 || c.back === '#17181a') {
        q.color = blend(blend(q.color, rgb(c.hood), 0.45 + 0.4 * mottle(x * 70, z * 50)), belly, clamp(low) * 0.75);
        q.color = blend(q.color, dark, seam * 0.72 + 0.22 * smooth(0.45, 0.7, mottle(x * 34, z * 26, 3)));
      }
      q.at = add(q.at, q.n, -0.0028 * seam + 0.0006 * smooth(0.004, 0.014, d));
      q.extra = 0.42;
    });
    const j = new Clay(s);
    j.base = { color: c.belly, k: 0.03, matter: M.skin, fur: 0 };
    j.ball('jaw', [0, 1.438, 0.35], [0.076, 0.026, 0.1]);
    j.ball('jaw', [0, 1.442, 0.462], [0.051, 0.021, 0.085]);
    j.ball('jaw', [0, 1.459, 0.42], [0.042, 0.013, 0.095], { cut: true, k: 0.01, color: '#b86a72' });
    yield* j.skin(mesh, 0.0062, (q) => {
      let d = 9;
      for (const at of LIPS) d = Math.min(d, Math.abs(q.at[2] - at - 0.012 + Math.abs(q.at[0]) * 0.2));
      const seam = smooth(0.0036, 0.001, d) * smooth(-0.95, -0.7, q.n[1]) * smooth(0.6, 0.3, q.n[1]);
      q.color = blend(q.color, dark, seam * 0.6);
      q.at = add(q.at, q.n, -0.002 * seam);
      q.extra = 0.45;
    });
    for (const k of [1, -1]) {
      eyeball(mesh, s.of('head'), [k * 0.0705, 1.4975, 0.4185], 0.0212, [k * 0.88, 0.1, 0.46], c.eye, 0, 0.6);
      const [root, mid, tip]: Vec[] = [[k * 0.024, 1.455, 0.515], [k * 0.0245, 1.436, 0.524], [k * 0.024, 1.414, 0.512]];
      spike(mesh, s.of('head'), [root, mid, tip], 0.0062, '#f4ead0', '#ffffff');
      tube(mesh, { line: curve([[0, 1.447, 0.49], [0, 1.447, 0.57], [k * 0.006, 1.45, 0.62], [k * 0.032, 1.462, 0.68]], 18), wide: (t) => 0.0058 * (1 - t * 0.8), hold: () => [[s.of('tongue'), 1]], color: () => rgb(c.tongue), matter: M.skin, sides: 6, extra: () => 1 });
    }
  },
  pose(p, m) {
    const strike = m.since < 1.1 ? Math.sin(Math.min(1, m.since / 0.24) * Math.PI * 0.5) * (1 - smooth(0.38, 1.05, m.since)) : 0;
    const w = m.t * 1.25;
    // the coils breathe
    for (let i = 1; i < 8; i++) p.scale(`coil${i}`, 1);
    for (let i = 8; i < COIL; i++) {
      const t = (i - 8) / (COIL - 9);
      p.turn(`coil${i}`, (Math.sin(w * 0.9 - t * 2.2) * 1.2 - m.y * 1.1 + strike * lerp(10, -6.5, t)) - m.act * (1 - strike) * 0.6, m.x * 1.4 + Math.sin(w - t * 3) * 0.7, Math.sin(w - t * 2.6) * 1.5 - m.x * 0.9);
    }
    p.scale('head', 1.42);
    p.turn('head', -m.y * 26 - strike * 30 - 2, m.x * 26, -m.x * 5);
    p.turn('jaw', 2 + strike * 46 + m.act * 6, 0, 0);
    const flick = (m.t % 3.2) < 0.75 ? Math.sin(((m.t % 3.2) / 0.75) * Math.PI) : 0;
    p.scale('tongue', Math.max(0.001, flick * (1 - strike)));
    p.turn('tongue', Math.sin(m.t * 34) * 17 * flick, 0, 0);
  },
  effects(d, p, m, c) {
    d.every('flies', 7, m.dt, () => d.add('spark', { at: [any(1.5), any(0.1, 1.8), any(1.2)], v: [any(0.08), any(0.08), any(0.08)], size: any(0.008, 0.018), color: c.dust, strength: 0.9, life: 4, wild: 0.5, drag: 0.8 }));
    d.every('mist', 5, m.dt, () => d.add('mist', { at: [any(1.5), any(0.02, 0.14), any(1.2)], v: [any(0.07), 0.01, any(0.05)], size: any(0.25, 0.5), grow: 1.5, color: blend(rgb(c.dust), [0.2, 0.25, 0.25], 0.8), strength: 0.055, life: 5, wild: 0.03 }));
    if (m.since > 0.12 && m.since < 0.32 && m.dt) for (let i = 0; i < 5; i++) {
      const w = p.way('head', [any(0.3), any(0.3) - 0.5, 1]);
      d.add('spark', { at: p.where('head', [0, 1.42, 0.56]), v: times(w, any(1, 2.4)), size: any(0.006, 0.014), color: c.dust, strength: 1.2, life: 0.8, rise: -1.8, drag: 0.8, streak: 0.7 });
    }
  },
});

/* ── Dragon ── */

const SPINE = 9;
const DTAIL = 10;
/** Head of the dragon: everything on it is measured from here. */
const CROWN: Vec = [0, 1.99, 0.68];
export const dragon = /*#__PURE__*/ beast({
  id: 'dragon', name: 'Dragon', about: 'Four thousand scales, each a shape of its own, wings with veins in them, and a throat that lights up before it breathes.', act: 'Breathe fire', lasts: 2.3,
  view: { at: [0, 1.04, -0.05], far: 6.7, turn: 36, tip: 5 },
  feet: [['pawFL', 0.26], ['pawFR', 0.26], ['pawBL', 0.34], ['pawBR', 0.34], ['root', 0.62], ['drag5', 0.3], ['drag8', 0.2]],
  pebble: 62,
  coats: [
    { name: 'Crimson', colors: { back: '#3a1512', side: '#84291f', belly: '#c09a6c', web: '#74291c', arm: '#3c1613', horn: '#8a7a62', tip: '#1c1512', eye: '#e8a020', fire: '#ff7418', spark: '#ffbf5a' }, scene: { high: '#6a6470', low: '#221c1e', glow: '#8a5238', key: '#fff0de', rim: '#ffb884', floor: 0, bright: 1.12, ground: { kind: 'rock', color: '#5f5650' }, lights: 0.3 } },
    { name: 'Jade', colors: { back: '#1c2f24', side: '#3f6a4a', belly: '#c4bc8a', web: '#4a6a48', arm: '#1a2a20', horn: '#a89a7a', tip: '#241c14', eye: '#e8a63a', fire: '#5dff7a', spark: '#c8ffb0' }, scene: { high: '#6f8478', low: '#1e2822', glow: '#6a8050', key: '#fff8e8', rim: '#d8ffdc', floor: 0, bright: 1.1, ground: { kind: 'earth', color: '#5a5640' }, lights: 0.5 } },
    { name: 'Storm', colors: { back: '#1c222c', side: '#4a5870', belly: '#a8b0ba', web: '#4a566e', arm: '#171c26', horn: '#9aa2ac', tip: '#1a1e28', eye: '#7ad4e8', fire: '#49a8ff', spark: '#b8e4ff' }, scene: { high: '#7c8aa0', low: '#1c222e', glow: '#5a708c', key: '#f2f6ff', rim: '#c0dcff', floor: 0, bright: 1.05, ground: { kind: 'snow', color: '#9aa8ba' }, lights: 0.25 } },
  ],
  *build(mesh, s, c) {
    const [back, side, belly, web, arm, horn, tipTone] = [c.back, c.side, c.belly, c.web, c.arm, c.horn, c.tip].map(rgb);
    s.add('root', [0, 0.76, -0.35]);
    const neckLine: Vec[] = [[0, 0.84, -0.1], [0, 0.98, 0.14], [0, 1.15, 0.33], [0, 1.34, 0.44], [0, 1.53, 0.46], [0, 1.70, 0.43], [0, 1.85, 0.44], [0, 1.95, 0.53], [0, 1.98, 0.64]];
    s.chain('spine', neckLine, 'root');
    const tailLine: Vec[] = [[0, 0.66, -0.64], [0.02, 0.42, -0.95], [0.16, 0.21, -1.2], [0.46, 0.12, -1.28], [0.82, 0.09, -1.12], [1.05, 0.08, -0.76], [1.10, 0.075, -0.34], [1.02, 0.08, 0.04], [0.84, 0.11, 0.34], [0.62, 0.19, 0.5]];
    s.chain('drag', tailLine, 'root');
    const [neckR, tailR] = [[0.27, 0.262, 0.225, 0.172, 0.134, 0.116, 0.108, 0.106, 0.1], [0.215, 0.178, 0.142, 0.115, 0.092, 0.073, 0.056, 0.041, 0.028, 0.015]];
    const deep = [1.12, 1.18, 1.1, 1.04, 1.04, 1.06, 1.06, 1, 1];

    // Body, neck, legs and tail are one skin.
    const body = new Clay(s);
    body.base = { color: c.side, k: 0.09, matter: M.hide, fur: 0 };
    body.ball('root', [0, 0.72, -0.4], [0.235, 0.25, 0.31]);
    const front = curve(neckLine, 34);
    const rear = curve([[0, 0.76, -0.35], ...tailLine], 64);
    const at9 = (list: number[], t: number) => { const p = clamp(t) * (list.length - 1); const i = Math.min(list.length - 2, Math.floor(p)); return lerp(list[i], list[i + 1], p - i); };
    for (let i = 0; i + 1 < front.length; i++) {
      const t = i / 33;
      const r = at9(neckR, t);
      body.ball(`spine${Math.min(SPINE - 1, Math.round(t * (SPINE - 1)))}`, front[i], [r, r * at9(deep, t), Math.max(r, 0.075)], { k: 0.07 });
    }
    for (let i = 2; i + 1 < rear.length; i++) {
      const t = i / 63;
      body.limb(`drag${Math.min(DTAIL - 1, Math.max(0, Math.round(t * DTAIL - 1)))}`, rear[i], rear[i + 1], t < 0.1 ? 0.225 : at9(tailR, (t - 0.1) / 0.9), t + 1 / 63 < 0.1 ? 0.22 : at9(tailR, (t + 1 / 63 - 0.1) / 0.9), { k: 0.05 });
    }
    body.both((k, n, m) => {
      s.add(`armF${n}`, m(0.2, 0.88, 0.14), 'spine1');
      s.add(`foreF${n}`, m(0.285, 0.5, 0.05), `armF${n}`);
      s.add(`pawF${n}`, m(0.26, 0.12, 0.2), `foreF${n}`);
      s.add(`armB${n}`, m(0.2, 0.68, -0.42), 'root');
      s.add(`foreB${n}`, m(0.36, 0.48, -0.04), `armB${n}`);
      s.add(`pawB${n}`, m(0.36, 0.1, -0.26), `foreB${n}`);
      // shoulder blade, breast muscle and the knot the wing hangs from
      body.ball(`armF${n}`, m(0.185, 0.93, 0.12), [0.085, 0.2, 0.13], { rot: [14, 0, k * -10] });
      body.ball('spine1', m(0.095, 0.82, 0.3), [0.11, 0.16, 0.1], { k: 0.08 });
      body.ball('spine1', m(0.14, 1.09, -0.03), [0.085, 0.09, 0.14], { k: 0.09 });
      body.limb(`armF${n}`, m(0.225, 0.84, 0.13), m(0.285, 0.52, 0.055), 0.096, 0.06, { k: 0.06 });
      body.ball(`armF${n}`, m(0.27, 0.68, 0.02), [0.055, 0.13, 0.07], { rot: [-10, 0, 0], k: 0.05 });
      body.ball(`armF${n}`, m(0.288, 0.51, 0.02), [0.05, 0.055, 0.055], { k: 0.04 });
      body.limb(`foreF${n}`, m(0.285, 0.5, 0.05), m(0.262, 0.14, 0.185), 0.066, 0.042, { k: 0.04 });
      body.ball(`foreF${n}`, m(0.3, 0.38, 0.085), [0.05, 0.11, 0.058], { rot: [-18, 0, 0], k: 0.04 });
      body.ball(`pawF${n}`, m(0.26, 0.062, 0.235), [0.07, 0.05, 0.088], { k: 0.04 });
      body.ball(`armB${n}`, m(0.25, 0.62, -0.28), [0.135, 0.215, 0.26], { rot: [-32, 0, 0], k: 0.08 });
      body.ball(`armB${n}`, m(0.31, 0.55, -0.16), [0.09, 0.12, 0.17], { rot: [-25, 0, 0], k: 0.07 });
      body.ball(`foreB${n}`, m(0.362, 0.475, -0.035), [0.082, 0.085, 0.085], { k: 0.06 });
      body.limb(`foreB${n}`, m(0.36, 0.45, -0.05), m(0.37, 0.21, -0.33), 0.085, 0.046, { k: 0.05 });
      body.ball(`foreB${n}`, m(0.385, 0.35, -0.2), [0.055, 0.085, 0.12], { rot: [40, 0, 0], k: 0.05 });
      body.limb(`foreB${n}`, m(0.37, 0.2, -0.33), m(0.36, 0.08, -0.2), 0.046, 0.05, { k: 0.04 });
      body.ball(`pawB${n}`, m(0.36, 0.06, -0.12), [0.078, 0.052, 0.135], { k: 0.04 });
      for (const [paw, x, z, r] of [['pawF', 0.26, 0.29, 0.03], ['pawB', 0.36, 0.0, 0.033]] as const) for (const a of [-0.62, -0.2, 0.24, 0.68]) {
        const d: Vec = [Math.sin(a), 0, Math.cos(a)];
        const root: Vec = [k * x + d[0] * 0.035, 0.06, z - 0.035];
        const [mid, q] = [add(root, [d[0] * 0.055, 0.028, d[2] * 0.05]), add(root, [d[0] * 0.1, -0.018, d[2] * 0.105])];
        body.limb(`${paw}${n}`, root, mid, r, r * 0.92, { k: 0.018 });
        body.limb(`${paw}${n}`, mid, q, r * 0.86, r * 0.72, { k: 0.014 });
        spike(mesh, s.of(`${paw}${n}`), [add(q, d, 0.008), add(add(q, [0, 0.024, 0]), d, 0.05), add(add(q, [0, -0.036, 0]), d, 0.088)], r * 0.74, blend(horn, tipTone, 0.55), c.tip);
      }
    });
    // Which way things lie: along the spine, and which side of it is the belly.
    const spots = [...front.map((p, i) => ({ p, d: unit(add(front[Math.min(33, i + 1)], front[Math.max(0, i - 1)], -1)), r: at9(neckR, i / 33) })).reverse().map((q) => ({ ...q, d: times(q.d, -1) })), ...rear.slice(4).map((p, i) => ({ p, d: unit(add(rear[Math.min(63, i + 5)], rear[i + 3], -1)), r: at9(tailR, i / 59) }))];
    const spine = (at: Vec) => {
      let [best, one] = [1e9, spots[0]];
      for (const q of spots) { const e = (at[0] - q.p[0]) ** 2 + (at[1] - q.p[1]) ** 2 + (at[2] - q.p[2]) ** 2; if (e < best) [best, one] = [e, q]; }
      const under = along([0, -1, 0.9], one.d);
      return { ...one, off: Math.sqrt(best), under };
    };
    const limb = new Set(s.joints.flatMap((q, i) => (/^(arm|fore|paw)/.test(q.name) ? [i] : [])));
    const onLimb = (q: Corner) => q.hold.reduce((sum, [i, w]) => sum + (limb.has(i) ? w : 0), 0) / (q.hold.reduce((sum, h) => sum + h[1], 0) || 1);
    const paint = (at: Vec, n: Vec, leg: number): Vec => {
      const w = spine(at);
      const down = leg > 0.5 ? smooth(0.2, 0.9, -n[0] * Math.sign(at[0])) * 0.35 : smooth(0.5, 0.82, dot(n, w.under));
      const up = leg > 0.5 ? smooth(0.55, 0.1, at[1]) : smooth(0.05, 0.75, -dot(n, w.under));
      // blotches and bands, the way real reptiles are marked
      const blotch = mottle(at[0] * 6 + 9, at[1] * 6, at[2] * 6) * 0.6 + mottle(at[0] * 17, at[1] * 17, at[2] * 17 + 5) * 0.4;
      return blend(blend(blend(side, back, clamp(up * 0.85 + smooth(0.52, 0.72, blotch) * 0.6)), blend(side, belly, 0.4), smooth(0.45, 0.25, blotch) * 0.4), belly, down);
    };
    const span = yield* body.skin(mesh, 0.0185, (q) => { q.color = times(paint(q.at, q.n, onLimb(q)), 0.72); q.flow = along(spine(q.at).d, q.n); });
    // Scales over it, big on the back and shoulders, small towards the belly and down the legs.
    const seen = new Map<Corner, [ReturnType<typeof spine>, number]>();
    const look = (q: Corner) => { let w = seen.get(q); if (!w) seen.set(q, (w = [spine(q.at), onLimb(q)])); return w; };
    const lay = (gap: number, seed: string, want: (q: Corner, w: ReturnType<typeof spine>, leg: number) => boolean) => scatter(mesh, span, gap, seed, (q) => want(q, ...look(q)), (q, rand) => {
      const [w, leg] = look(q);
      const l = gap * lerp(1.75, 2.25, rand());
      const tone = times(blend(paint(q.at, q.n, leg), rand() < 0.5 ? back : side, rand() * 0.3), lerp(0.82, 1.18, rand()));
      const dir: Vec = leg > 0.5 ? [q.n[0] * 0.2, -1, -0.45] : w.d;
      scute(mesh, q.at, add(along(dir, q.n), [rand() - 0.5, rand() - 0.5, rand() - 0.5], 0.16), q.n, { len: l, wide: l * lerp(0.66, 0.84, rand()), high: gap * 0.3, lift: gap * 0.24, color: tone, tip: blend(tone, horn, 0.22), hold: q.hold });
    });
    const back_ = (q: Corner, w: { under: Vec }) => -dot(q.n, w.under);
    yield* lay(0.046, 'big', (q, w, leg) => (leg > 0.5 ? q.at[1] > 0.56 && Math.abs(q.at[0]) > 0.2 : back_(q, w) > 0.12 && w.r > 0.115));
    yield* lay(0.033, 'mid', (q, w, leg) => (leg > 0.5 ? q.at[1] > 0.3 && q.at[1] <= 0.57 : (back_(q, w) > -0.42 && back_(q, w) <= 0.14 && w.r > 0.1) || (back_(q, w) > -0.42 && w.r <= 0.118 && w.r > 0.055 && q.at[1] < 1.9)));
    yield* lay(0.023, 'small', (q, w, leg) => (leg > 0.5 ? q.at[1] <= 0.31 && q.at[1] > 0.06 && q.n[1] > -0.4 : back_(q, w) > -0.4 && w.r <= 0.057 && w.r > 0.016));
    // broad plates down the throat, over the belly and under the tail
    const plates = function* (line: Vec[], sizes: (t: number) => number, joint: (t: number) => Hold, count: number, from: number, to: number): Steps {
      for (let i = 0; i < count; i++) {
        if (i % 6 === 5) yield;
        const t = lerp(from, to, i / (count - 1));
        const p = clamp(t) * (line.length - 1);
        const j = Math.min(line.length - 2, Math.floor(p));
        const mid = blend(line[j], line[j + 1], p - j);
        const d = unit(add(line[j + 1], line[j], -1));
        const under = along([0, -1, 0.9], d);
        const across = unit([under[1] * d[2] - under[2] * d[1], under[2] * d[0] - under[0] * d[2], under[0] * d[1] - under[1] * d[0]]);
        const r = sizes(t);
        const step = ((to - from) / (count - 1)) * (line.length - 1) * Math.hypot(...add(line[j + 1], line[j], -1));
        const tone = times(blend(belly, side, 0.12 + 0.2 * mottle(i * 3.7, 2.5)), 0.9 + 0.2 * mottle(i * 1.9, 7.5));
        const rows = [1.25, 0.6, 0.1, -0.12].map((v, row) => Array.from({ length: 11 }, (_, q) => {
          const a = ((q - 5) / 5) * 0.86;
          const out = unit(add(times(under, Math.cos(a)), across, Math.sin(a)));
          const c0 = add(mid, d, v * step);
          // walk out from the spine until the skin
          let far = r * 0.5;
          for (let n = 0; n < 9; n++) far += clamp(-body.depth(add(c0, out, far)), -0.05, 0.05);
          const rim = 1 - Math.pow(Math.abs(q - 5) / 5, 3);
          const lift = [0.001, 0.012, 0.0175, 0.004][row] * (0.35 + 0.65 * rim) * (r / 0.2 + 0.35);
          return mesh.put({ at: add(c0, out, far + lift), n: add(add(out, d, row === 3 ? -1.4 : row === 2 ? -0.5 : 0.1), across, 0), color: times(tone, [0.62, 1, 1.12, 0.5][row] * lerp(0.7, 1, rim)), matter: M.horn, hold: joint(t), u: q / 10, v: row / 3, extra: 0, flow: d });
        }));
        for (let row = 0; row < 3; row++) for (let q = 0; q < 10; q++) mesh.quad(rows[row][q], rows[row][q + 1], rows[row + 1][q + 1], rows[row + 1][q]);
      }
    };
    yield* plates(front, (t) => at9(neckR, t), (t) => share(s, 'spine', SPINE, t), 34, 0.03, 0.93);
    yield* plates([...rear].reverse(), (t) => at9(tailR, clamp((0.9 - t) / 0.9)), (t) => (t > 0.9 ? [[s.of('root'), 1]] : share(s, 'drag', DTAIL, (0.9 - t) / 0.9)), 30, 0.2, 0.98);
    // blades down the back, flat like a fin and worn at the tip
    const blade = (joint: number, at: Vec, d: Vec, up: Vec, l: number) => {
      const across = unit([up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]]);
      tube(mesh, { line: curve([add(at, up, -0.02), add(add(at, up, l * 0.55), d, l * 0.2), add(add(at, up, l), d, l * 0.72)], 9), wide: (t) => l * 0.075 * Math.sqrt(1 - t) + 0.001, high: (t) => l * 0.3 * Math.pow(1 - t, 0.8) + 0.001, lay: () => [across, 1], hold: () => [[joint, 1]], color: (t) => blend(blend(back, horn, 0.35), blend(horn, tipTone, 0.4), t), matter: M.horn, sides: 10 });
    };
    for (let i = 0; i < 24; i++) {
      const t = lerp(0.02, 0.9, i / 23);
      const p = t * 33;
      const j = Math.min(32, Math.floor(p));
      const d = unit(add(front[j], front[j + 1], -1));
      const up = times(along([0, -1, 0.9], d), -1);
      const mid = blend(front[j], front[j + 1], p - j);
      let far = at9(neckR, t) * 0.5;
      for (let n = 0; n < 9; n++) far += clamp(-body.depth(add(mid, up, far)), -0.05, 0.05);
      blade(share(s, 'spine', SPINE, t).sort((a, b) => b[1] - a[1])[0][0], add(mid, up, far), d, up, ramp([[0, 0.13], [0.3, 0.17], [0.7, 0.115], [1, 0.07]], t));
    }
    for (let i = 0; i < 26; i++) {
      const t = lerp(0.06, 0.93, i / 25);
      const p = t * 63;
      const j = Math.min(62, Math.floor(p));
      const d = unit(add(rear[j + 1], rear[j], -1));
      const up = times(along([0, -1, 0.9], d), -1);
      const mid = blend(rear[j], rear[j + 1], p - j);
      let far = 0.02;
      for (let n = 0; n < 9; n++) far += clamp(-body.depth(add(mid, up, far)), -0.05, 0.05);
      blade(s.of(t < 0.1 ? 'root' : `drag${Math.round(((t - 0.1) / 0.9) * (DTAIL - 1))}`), add(mid, up, far), d, up, ramp([[0, 0.14], [0.4, 0.1], [1, 0.045]], t));
    }
    // the tail ends in a leaf of horn
    const last = unit(add(rear[63], rear[60], -1));
    for (const k of [1, -1]) spike(mesh, s.of(`drag${DTAIL - 1}`), [add(rear[63], last, -0.05), add(add(rear[63], last, 0.05), [0, 1, 0], k * 0.07), add(add(rear[63], last, 0.24), [0, 1, 0], k * 0.012)], 0.026, c.horn, c.tip);

    // ── head ──
    const e = (x: number, y: number, z: number): Vec => [CROWN[0] + x, CROWN[1] + y, CROWN[2] + z];
    s.add('head', e(0, 0, -0.02), `spine${SPINE - 1}`);
    s.add('jaw', e(0, -0.055, 0.02), 'head');
    const h = new Clay(s);
    h.base = { color: c.side, k: 0.045, matter: M.hide, fur: 0 };
    h.ball('head', e(0, 0.03, 0.0), [0.108, 0.088, 0.14]);
    h.ball('head', e(0, 0.0, -0.09), [0.1, 0.095, 0.1]);
    h.limb('head', e(0, 0.03, 0.09), e(0, 0.0, 0.35), 0.076, 0.05);
    h.ball('head', e(0, -0.002, 0.375), [0.06, 0.046, 0.055]);
    h.limb('head', e(0, 0.082, 0.05), e(0, 0.046, 0.33), 0.02, 0.014, { k: 0.03 });
    for (const k of [1, -1]) {
      const f = (x: number, y: number, z: number) => e(k * x, y, z);
      // brow, cheekbone, jaw muscle, the ridge along the snout, nostril and lip
      h.limb('head', f(0.05, 0.1, -0.02), f(0.088, 0.072, 0.155), 0.03, 0.017, { k: 0.022 });
      h.ball('head', f(0.082, -0.006, 0.055), [0.036, 0.036, 0.1], { rot: [0, k * 14, 0], k: 0.03 });
      h.ball('head', f(0.082, -0.045, -0.03), [0.052, 0.066, 0.085]);
      h.limb('head', f(0.052, 0.052, 0.17), f(0.036, 0.034, 0.345), 0.0135, 0.0135, { k: 0.022 });
      h.ball('head', f(0.034, 0.024, 0.382), [0.027, 0.023, 0.036], { k: 0.02 });
      h.ball('head', f(0.047, 0.03, 0.398), [0.013, 0.0095, 0.018], { cut: true, k: 0.008, color: '#0c0505', rot: [0, k * 30, 0] });
      h.limb('head', f(0.074, -0.034, 0.06), f(0.047, -0.036, 0.36), 0.024, 0.02, { k: 0.02 });
      h.ball('head', f(0.1, 0.034, 0.112), [0.03, 0.026, 0.036], { cut: true, k: 0.016, color: c.back });
    }
    h.ball('head', e(0, -0.066, 0.2), [0.05, 0.024, 0.19], { cut: true, k: 0.01, color: '#4a1218' });
    const skull = yield* h.skin(mesh, 0.0092, (q) => {
      const red = q.color[0] > 0.24 && q.color[1] < 0.1;
      if (!red) q.color = times(blend(paint([q.at[0], 1.5, 0.3], q.n, 1), back, smooth(0.0, 0.9, q.n[1]) * 0.7), 0.7);
      q.extra = red ? 0.8 : 0.1;
      q.flow = along([q.at[0], 0.1, -1], q.n);
    });
    const J = new Clay(s);
    J.base = { color: c.belly, k: 0.035, matter: M.hide, fur: 0 };
    for (const k of [1, -1]) {
      J.limb('jaw', e(k * 0.075, -0.07, 0.0), e(k * 0.034, -0.082, 0.35), 0.03, 0.021);
      J.ball('jaw', e(k * 0.07, -0.085, 0.03), [0.03, 0.035, 0.07]);
    }
    J.ball('jaw', e(0, -0.088, 0.36), [0.04, 0.024, 0.036]);
    J.limb('jaw', e(0, -0.1, 0.03), e(0, -0.094, 0.31), 0.04, 0.024);
    J.ball('jaw', e(0, -0.062, 0.19), [0.04, 0.026, 0.17], { cut: true, k: 0.012, color: '#6a1a22' });
    const chin = yield* J.skin(mesh, 0.0092, (q) => {
      if (q.color[0] > q.color[1] * 2.4 && q.n[1] > 0.1) return void (q.extra = 0.85);
      q.color = times(blend(q.color, side, smooth(0.3, 0.85, Math.abs(q.n[0]))), 0.8);
      q.extra = 0.15;
    });
    // scales on the face: fine on the cheeks, larger over the skull
    const face = (part: readonly [number, number], gap: number, seed: string, want: (q: Corner) => boolean) => scatter(mesh, part, gap, seed, want, (q, rand) => {
      const l = gap * lerp(1.6, 2.1, rand());
      const tone = times(blend(blend(side, back, clamp(q.n[1] * 0.6 + mottle(q.at[0] * 22, q.at[1] * 22, q.at[2] * 22) * 0.6)), belly, q.n[1] < -0.3 ? 0.7 : 0.08), lerp(0.85, 1.2, rand()));
      scute(mesh, q.at, along([q.at[0] * 1.2, q.n[1] > 0 ? 0.12 : -0.05, -1], q.n), q.n, { len: l, wide: l * 0.8, high: gap * 0.3, lift: gap * 0.16, color: tone, tip: blend(tone, horn, 0.2), hold: q.hold });
    });
    const eyeSpot = (p: Vec) => Math.hypot(Math.abs(p[0]) - 0.095, p[1] - CROWN[1] - 0.036, p[2] - CROWN[2] - 0.112);
    const noseSpot = (p: Vec) => Math.hypot(Math.abs(p[0]) - 0.045, p[1] - CROWN[1] - 0.03, p[2] - CROWN[2] - 0.4);
    const open = (q: Corner) => eyeSpot(q.at) > 0.04 && noseSpot(q.at) > 0.02 && q.extra !== 0.8 && q.extra !== 0.85;
    yield* face(skull, 0.021, 'skull', (q) => open(q) && q.at[1] > CROWN[1] + 0.045 && q.n[1] > 0.1);
    yield* face(skull, 0.0145, 'cheek', (q) => open(q) && q.at[1] <= CROWN[1] + 0.047 && q.at[1] > CROWN[1] - 0.05 && q.n[1] > -0.5);
    yield* face(chin, 0.017, 'chin', (q) => open(q) && q.n[1] < 0.35 && q.at[2] < CROWN[2] + 0.37);
    for (const k of [1, -1]) {
      const f = (x: number, y: number, z: number) => e(k * x, y, z);
      const joint = s.of('head');
      // plates along both lips
      for (let i = 0; i < 13; i++) {
        const t = i / 12;
        const at = f(lerp(0.093, 0.056, t), -0.03 - 0.004 * Math.sin(t * 9), lerp(0.04, 0.385, t));
        const tone = times(blend(side, horn, 0.25 + 0.2 * mottle(i * 2.1, k)), 0.95);
        scute(mesh, at, [k * -0.1, -1, -0.15], [k, 0.12, 0.12 + t * 0.35], { len: 0.044, wide: 0.034, high: 0.011, lift: 0.002, color: tone, hold: [[joint, 1]] });
        scute(mesh, f(lerp(0.09, 0.05, t), -0.086, lerp(0.03, 0.365, t)), [k * 0.05, 1, -0.2], [k, -0.12, 0.1 + t * 0.35], { len: 0.034, wide: 0.031, high: 0.009, lift: 0.001, color: times(blend(belly, side, 0.35), 0.95), hold: [[s.of('jaw'), 1]] });
      }
      // an eye under a heavy lid, in a ring of small beads
      const eye = f(0.0835, 0.036, 0.112);
      const see = unit([k * 0.86, 0.06, 0.52]);
      eyeball(mesh, joint, eye, 0.0265, see, c.eye, 1, 0.72);
      const L = new Clay(s);
      L.base = { color: blend(back, side, 0.35), k: 0.008, matter: M.hide, fur: 0 };
      L.ball('head', eye, 0.0305);
      L.ball('head', add(eye, see, -0.012), [0.034, 0.032, 0.036], { k: 0.012 });
      L.limb('head', add(eye, [k * -0.012, 0.022, 0.03]), add(eye, [k * 0.018, 0.026, -0.024]), 0.0105, 0.0105, { k: 0.012 });
      L.ball('head', add(eye, see, 0.028), [0.025, 0.0142, 0.0235], { cut: true, k: 0.004, rot: [0, k * 58, 0], color: '#120806' });
      yield* L.skin(mesh, 0.0042, (q) => { q.extra = 0.35; });
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * 6.283;
        const ring = add(add(eye, unit([-see[2] * k, 0, see[0] * k]), Math.cos(a) * 0.037), [0, 1, 0], Math.sin(a) * 0.03);
        scute(mesh, add(ring, see, 0.004), [Math.cos(a) * -see[2], Math.sin(a), Math.cos(a) * see[0] * k], see, { len: 0.017, wide: 0.0155, high: 0.0065, lift: 0.001, color: blend(back, side, 0.4), hold: [[joint, 1]] });
      }
      // horns with growth rings, then the smaller ones behind the cheek and under the jaw
      const ringed = (line: Vec[], r: number, name = 'head') => tube(mesh, { line: curve(line, 46), wide: (t) => r * Math.pow(1 - t, 0.62) * (1 + 0.05 * Math.sin(t * 95) * (1 - t)) + 0.0008, hold: () => [[s.of(name), 1]], color: (t) => times(blend(blend(horn, back, 0.35 * smooth(0.25, 0, t)), tipTone, smooth(0.35, 1, t)), 0.9 + 0.12 * Math.sin(t * 95)), matter: M.horn, sides: 14 });
      ringed([f(0.055, 0.085, -0.06), f(0.095, 0.17, -0.18), f(0.145, 0.225, -0.36), f(0.165, 0.2, -0.56), f(0.145, 0.235, -0.72)], 0.04);
      ringed([f(0.09, 0.045, -0.09), f(0.145, 0.075, -0.2), f(0.185, 0.06, -0.33)], 0.024);
      ringed([f(0.105, -0.01, -0.09), f(0.16, -0.005, -0.18), f(0.195, -0.03, -0.27)], 0.018);
      ringed([f(0.105, -0.06, -0.06), f(0.15, -0.075, -0.13), f(0.17, -0.11, -0.19)], 0.015);
      ringed([f(0.08, -0.09, 0.04), f(0.108, -0.115, -0.015), f(0.118, -0.15, -0.06)], 0.012, 'jaw');
      ringed([f(0.066, -0.098, 0.13), f(0.083, -0.125, 0.09), f(0.088, -0.152, 0.055)], 0.0095, 'jaw');
      ringed([f(0.022, -0.1, 0.36), f(0.026, -0.13, 0.345), f(0.024, -0.158, 0.315)], 0.0085, 'jaw');
      for (let i = 0; i < 4; i++) ringed([f(lerp(0.07, 0.09, i / 3), 0.108 - i * 0.011, 0.02 + i * 0.043), f(lerp(0.082, 0.105, i / 3), 0.13 - i * 0.012, i * 0.043), f(lerp(0.09, 0.11, i / 3), 0.142 - i * 0.012, -0.03 + i * 0.043)], 0.0115 - i * 0.0013);
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        const [x, z] = [lerp(0.07, 0.04, t), lerp(0.09, 0.385, t)];
        const l = [0.018, 0.024, 0.02, 0.028, 0.024, 0.036, 0.026, 0.05, 0.03][i];
        spike(mesh, joint, [f(x, -0.044, z), f(x, -0.05 - l * 0.55, z + 0.004), f(x * 0.96, -0.05 - l, z - 0.004)], l * 0.2 + 0.0015, '#cfc09c', '#f6eeda');
        if (i < 8) spike(mesh, s.of('jaw'), [f(x * 0.86, -0.078, z + 0.012), f(x * 0.87, -0.072 + l * 0.5, z + 0.016), f(x * 0.85, -0.07 + l * 0.86, z + 0.01)], l * 0.18 + 0.0015, '#cfc09c', '#f6eeda');
      }
    }
    for (let i = 0; i < 3; i++) spike(mesh, s.of('head'), [e(0, 0.058 - i * 0.004, 0.27 + i * 0.045), e(0, 0.082 - i * 0.008, 0.262 + i * 0.045), e(0, 0.096 - i * 0.013, 0.24 + i * 0.045)], 0.013 - i * 0.002, blend(horn, back, 0.4), c.tip);
    card(mesh, { at: e(0, -0.072, 0.05), dir: [0, 0.02, 1], face: [0, 1, 0], len: 0.27, wide: 0.046, curl: 0.2, color: [rgb('#5a1420'), rgb('#b04a52')], matter: M.skin, hold: [[s.of('jaw'), 1]], segments: 8, extra: 0.9, arch: -0.3 });

    // wings: an arm, a hand of four long fingers, and skin between them
    for (const [k, n] of [[1, 'L'], [-1, 'R']] as const) {
      const at = (p: Vec): Vec => [k * p[0], p[1], p[2]];
      const joints: Vec[] = [[0.14, 1.12, -0.02], [0.52, 1.55, -0.34], [0.98, 1.98, -0.18]];
      s.add(`wing0${n}`, at(joints[0]), 'spine1');
      s.add(`wing1${n}`, at(joints[1]), `wing0${n}`);
      s.add(`wing2${n}`, at(joints[2]), `wing1${n}`);
      const ends: Vec[] = [[1.92, 2.18, -0.42], [1.98, 1.52, -0.52], [1.6, 0.98, -0.6], [1.06, 0.72, -0.62]];
      ends.forEach((q, i) => s.add(`finger${i}${n}`, at(blend(joints[2], q, 0.12)), `wing2${n}`));
      const limbs = new Clay(s);
      limbs.base = { color: c.arm, k: 0.045, matter: M.hide, fur: 0 };
      limbs.limb(`wing0${n}`, at(joints[0]), at([0.34, 1.3, -0.24]), 0.085, 0.062);
      limbs.limb(`wing0${n}`, at([0.34, 1.3, -0.24]), at(joints[1]), 0.062, 0.05);
      limbs.ball(`wing0${n}`, at([0.27, 1.27, -0.14]), [0.075, 0.12, 0.08], { rot: [30, 0, k * -35] });
      limbs.ball(`wing1${n}`, at(joints[1]), 0.056);
      limbs.limb(`wing1${n}`, at(joints[1]), at([0.75, 1.74, -0.3]), 0.055, 0.044);
      limbs.limb(`wing1${n}`, at([0.75, 1.74, -0.3]), at(joints[2]), 0.044, 0.036);
      limbs.ball(`wing1${n}`, at([0.65, 1.67, -0.31]), [0.055, 0.095, 0.055], { rot: [0, 0, k * -48] });
      limbs.ball(`wing2${n}`, at(joints[2]), 0.05);
      const upper = yield* limbs.skin(mesh, 0.0145, (q) => { q.color = times(q.color, 0.85); });
      const out = unit(at([0.9, 0.85, -0.1]));
      yield* scatter(mesh, upper, 0.027, 'arm', () => true, (q, rand) => {
        const tone = times(blend(arm, side, 0.25 + rand() * 0.4), lerp(0.85, 1.2, rand()));
        scute(mesh, q.at, along(out, q.n), q.n, { len: 0.055, wide: 0.04, high: 0.008, lift: 0.005, color: tone, tip: blend(tone, horn, 0.2), hold: q.hold });
      });
      const finger = ends.map((q, i) => curve([joints[2], add(blend(joints[2], q, 0.5), [0.10 - i * 0.02, 0.10 - i * 0.015, 0.05]), q], 24));
      // knuckles along each finger
      finger.forEach((line, i) => tube(mesh, { line: line.map(at), wide: (t) => lerp(0.03, 0.005, Math.pow(t, 0.8)) * (1 + 0.42 * Math.exp(-(((t - 0.36) / 0.035) ** 2)) + 0.4 * Math.exp(-(((t - 0.68) / 0.03) ** 2)) + 0.3 * smooth(0.08, 0, t)), hold: () => [[s.of(`finger${i}${n}`), 1]], color: (t) => blend(arm, side, 0.15 + 0.35 * t), matter: M.hide, sides: 12, extra: () => 0.15 }));
      for (const [i, line] of finger.entries()) spike(mesh, s.of(`finger${i}${n}`), [at(line[22]), at(add(line[23], unit(add(line[23], line[21], -1)), 0.02)), at(add(add(line[23], unit(add(line[23], line[21], -1)), 0.05), [0, -0.02, 0]))], 0.009, c.horn, c.tip);
      spike(mesh, s.of(`wing2${n}`), [at(joints[2]), at([1.0, 2.1, -0.12]), at([1.07, 2.17, 0.02])], 0.028, c.horn, c.tip);
      const arc = (line: Vec[], t: number) => { const q = clamp(t) * (line.length - 1); const i = Math.min(line.length - 2, Math.floor(q)); return blend(line[i], line[i + 1], q - i); };
      const skin = (a: Vec[], b: Vec[], ha: (v: number) => Hold, hb: (v: number) => Hold, bite: number, seed: number) => sheet(mesh, {
        at: (u, v) => {
          // the loose edge hangs in a curve between the finger tips, worn into small notches, and the skin bellies out
          const worn = 0.03 * mottle(u * 13, seed) + 0.05 * smooth(0.72, 0.9, mottle(u * 7, seed + 0.5));
          const pull = 1 - (bite * Math.sin(u * Math.PI) + worn * smooth(0, 0.1, Math.min(u, 1 - u))) * v * v;
          const p = blend(arc(a, v * pull), arc(b, v * pull), u);
          const fold = (mottle(u * 9, v * 2.4, seed) - 0.5) * 0.035 * v;
          return at(add(p, [0, 0, -1], Math.sin(u * Math.PI) * (v * 0.09 + fold)));
        },
        hold: (u, v) => [...ha(v).map(([q, w]): [number, number] => [q, w * (1 - u)]), ...hb(v).map(([q, w]): [number, number] => [q, w * u])],
        color: (u, v) => times(blend(arm, web, smooth(0, 0.6, v) * lerp(0.35, 1, Math.sin(u * Math.PI))), 0.8 + 0.4 * mottle(u * 5, v * 6, seed)), matter: M.web, across: 26, out: 22, flex: (u, v) => Math.sin(u * Math.PI) * v * 0.18,
      });
      const only = (name: string) => (): Hold => [[s.of(name + n), 1]];
      for (let i = 0; i < 3; i++) skin(finger[i], finger[i + 1], only(`finger${i}`), only(`finger${i + 1}`), 0.26, i * 3.3 + k);
      const low = curve([joints[2], joints[1], joints[0], [0.16, 0.86, -0.42]], 24);
      skin(finger[3], low, only('finger3'), (v) => (v < 0.36 ? [[s.of(`wing1${n}`), 1]] : v < 0.72 ? [[s.of(`wing0${n}`), 1]] : [[s.of('spine0'), 1]]), 0.2, 11 + k);
    }
  },
  pose(p, m) {
    const w = m.t * 1.15;
    const draw = m.since < 2.3 ? smooth(0, 0.4, m.since) * (1 - smooth(0.42, 0.62, m.since)) : 0;
    const blow = m.since < 2.3 ? smooth(0.45, 0.62, m.since) * (1 - smooth(1.8, 2.2, m.since)) : 0;
    p.move('root', 0, Math.sin(w) * 0.008, 0);
    p.turn('root', -draw * 3 + blow * 3, m.x * 3, 0);
    p.chain('spine', SPINE, (t, i) => (i < 2 ? [Math.sin(w) * 0.7, m.x * 1.5, 0] : [-m.y * 2.6 + Math.sin(w - t * 2) * 1.1 - draw * 5 + blow * lerp(5.5, 1, t), m.x * 6.2 + Math.sin(w * 0.6 - t) * 1, -m.x * 1.2]));
    p.turn('head', -m.y * 17 + 8 + draw * 16 - blow * 12 + Math.sin(m.t * 31) * blow * 0.8, m.x * 17, -m.x * 5);
    p.turn('jaw', 3 + Math.sin(w) * 1.5 + blow * 30 + draw * 4, 0, 0);
    p.chain('drag', DTAIL, (t, i) => [0, i < 2 ? 0 : Math.sin(m.t * 0.9 - i * 0.55) * 4.2 * t, i > 7 ? Math.sin(m.t * 1.4) * 6 : 0]);
    const beat = Math.sin(m.t * 1.3) * (1 + m.act * 0.8);
    const open = m.act * 16;
    for (const [n, k] of [['L', 1], ['R', -1]] as const) {
      p.turn(`wing0${n}`, 0, k * (-8 + beat * 4), k * (beat * 5 + open * 0.55 - 4));
      p.turn(`wing1${n}`, 0, k * beat * -3, k * (beat * 3.5 + open * 0.3));
      p.turn(`wing2${n}`, 0, k * (-6 + beat * 2), k * (Math.sin(m.t * 1.3 - 0.7) * 5));
      for (let i = 0; i < 4; i++) p.turn(`finger${i}${n}`, 0, k * Math.sin(m.t * 1.3 - 0.9 - i * 0.25) * 4, k * (i - 1.5) * -open * 0.16);
      p.turn(`armF${n}`, -draw * 3, 0, 0);
    }
  },
  effects(d, p, m, c) {
    const blow = m.since < 2.3 ? smooth(0.5, 0.62, m.since) * (1 - smooth(1.75, 2.0, m.since)) : 0;
    const mouth = p.where('jaw', add(CROWN, [0, -0.06, 0.34]));
    const ahead = unit(add(p.way('head', [0, 0.02, 1]), p.way('jaw', [0, 0.45, 1])));
    if (blow > 0) d.every('breath', 460 * blow, m.dt, () => {
      const v = add(times(ahead, any(2.3, 4)), [any(0.42), any(0.42), any(0.42)]);
      d.add('flame', { at: add(jitter(mouth, 0.02), ahead, any(0.06)), v, size: any(0.05, 0.09), grow: 5.2, color: c.fire, strength: 0.6, life: 0.72, rise: 1.3, drag: 1.7, wild: 0.9, spin: 1 });
      if (Math.random() < 0.16) d.add('spark', { at: mouth, v: add(times(ahead, any(2, 5)), [any(0.9), any(0.9), any(0.9)]), size: any(0.008, 0.02), color: c.spark, strength: 1.6, life: 1.2, rise: -0.7, drag: 1.1, wild: 1.6, streak: 0.8 });
      if (Math.random() < 0.05) d.add('mist', { at: add(mouth, ahead, 1.1), v: add(times(ahead, 0.8), [any(0.2), 0.5, any(0.2)]), size: any(0.15, 0.3), grow: 2.4, color: [0.13, 0.11, 0.12], strength: 0.28, life: 1.8, rise: 0.5, wild: 0.3 });
    });
    for (const k of [1, -1]) d.every(`smoke${k}`, 5, m.dt, () => d.add('mist', { at: p.where('head', add(CROWN, [k * 0.047, 0.03, 0.41])), v: add(times(ahead, 0.16), [any(0.03), 0.06, any(0.03)]), size: any(0.018, 0.03), grow: 5, color: [0.55, 0.52, 0.55], strength: 0.13, life: 2.1, rise: 0.22, drag: 0.8, wild: 0.18 }));
    d.every('embers', 12, m.dt, () => d.add('spark', { at: [any(1.8), any(0, 0.6), any(1.2)], v: [any(0.15), any(0.1, 0.4), any(0.15)], size: any(0.006, 0.014), color: c.spark, strength: 0.9, life: 4, rise: 0.12, drag: 0.6, wild: 0.6 }));
    const glow = rgb(c.fire);
    const k = 0.1 + blow * (1.5 + 0.3 * Math.sin(m.t * 37)) + (m.since < 0.6 ? m.since : 0);
    return { at: add(mouth, ahead, 0.08 + blow * 0.55), tone: [glow[0] ** 2 * k, glow[1] ** 2 * k, glow[2] ** 2 * k] };
  },
});
