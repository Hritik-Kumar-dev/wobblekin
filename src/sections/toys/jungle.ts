import { light } from '../../lib/color.ts';
import { actions, add, contrast, eyesOf, hiddenInputs, mix, nameOf, nav, navCss, shapeOf } from '../kit.ts';
import type { Palette } from '../kit.ts';
import { pairCss } from './parts.ts';

// Somebody is in every bush. The forest is a handful of leaves, grown by a few lines of maths and then
// used over and over: far ones pale in the haze, near ones almost black.

const n = (v: number) => +v.toFixed(1);
/** Leaves are drawn on whole units: they are big, and there are a lot of them. */
const r = Math.round;
type Half = (side: 1 | -1) => string;
/** Both halves of a leaf that starts at 0 0 and grows up: one in light, one in shade, and a rib. */
const leaf = (id: string, half: Half, tall: number, veins: string) => `<g id="wk-l-${id}"><path fill="currentColor" d="${half(-1)}"/><path fill="currentColor" d="${half(1)}"/><path fill="#00130c" fill-opacity=".24" d="${half(1)}"/><path fill="none" stroke="#ffffff" stroke-opacity=".13" stroke-width="2" d="${veins}"/><path fill="none" stroke="#ffffff" stroke-opacity=".34" stroke-width="3.4" stroke-linecap="round" d="M0 26V${r(-tall * 0.94)}"/></g>`;
/** A long blade torn into fingers by the wind. */
const banana = (tall: number, wide: number, tears: number[]) => {
  const w = (t: number) => wide * Math.sin(Math.PI * Math.min(1, t) ** 0.7) ** 0.72;
  const half: Half = (s) => {
    let d = 'M0 0';
    [...tears, 1].forEach((end, i) => {
      const from = i ? tears[i - 1] + 0.024 : 0.012;
      const steps = 3;
      for (let k = 0; k <= steps; k++) {
        const t = from + ((end - from) * k) / steps;
        d += `L${r(s * w(t))} ${r(-tall * (t + 0.035 * (w(t) / wide)))}`;
      }
      if (end < 1) d += `L${r(s * w(end) * 0.2)} ${r(-tall * (end - 0.05))}`;
    });
    return d + `L0 ${-tall}z`;
  };
  return { half, veins: Array.from({ length: 9 }, (_, i) => 0.1 + i * 0.092).flatMap((t) => [-1, 1].map((s) => `M0 ${r(-tall * t)}L${r(s * w(t) * 0.86)} ${r(-tall * (t + 0.055))}`)).join('') };
};
/** The heart with windows cut in from the edge. */
const monstera = (size: number) => {
  const edge = (t: number): [number, number] => {
    const a = Math.PI * (1.16 * t - 0.16);
    const far = size * (0.62 - 0.1 * Math.cos(a) + 0.07 * Math.cos(2 * a));
    return [Math.sin(a) * far * 0.98, -size * 0.44 - Math.cos(Math.PI - a) * far * 0.86 * (t > 0.7 ? 1.12 : 1)];
  };
  const cuts = [0.27, 0.41, 0.55, 0.69, 0.82];
  const half: Half = (s) => {
    let d = `M0 0Q${r(s * size * 0.1)} ${r(size * 0.16)} ${edge(0.16).map((v, i) => r(i ? v : s * v)).join(' ')}`;
    [...cuts, 1].forEach((end, i) => {
      const from = i ? cuts[i - 1] + 0.022 : 0.16;
      const [mx, my] = edge((from + end - 0.02) / 2);
      const [ex, ey] = end === 1 ? [0, edge(1)[1] - size * 0.2] : edge(end - 0.02);
      if (i) d += `L${edge(from).map((v, k) => r(k ? v : s * v)).join(' ')}`;
      d += end === 1 ? `Q${r(s * mx * 1.3)} ${r(my * 1.02)} 0 ${r(ey)}` : `Q${r(s * mx * 1.13)} ${r(-size * 0.44 + (my + size * 0.44) * 1.13)} ${r(s * ex)} ${r(ey)}`;
      if (end < 1) d += `L${r(s * ex * 0.3)} ${r(ey * 0.86 - size * 0.07)}`;
    });
    return d + 'z';
  };
  return { half, veins: cuts.flatMap((c, i) => [-1, 1].map((s) => { const [x, y] = edge(c + 0.075); return `M0 ${r(-size * (0.02 + i * 0.16))}L${r(s * x * 0.82)} ${r(y * 0.9 - size * 0.02)}`; })).join('') };
};
/** A palm branch: a bent spine with a blade either side at every step. */
const palm = (id: string, long: number, bend: number) => {
  const spine = (t: number): [number, number] => [bend * t * t, -long * (t - 0.12 * t * t)];
  const blades = [-1, 1].map((s) => Array.from({ length: 15 }, (_, i) => {
    const t = 0.1 + i * 0.062;
    const [x, y] = spine(t);
    const lean = Math.atan2(2 * bend * t, long * (1 - 0.24 * t)) + s * (1.12 - 0.62 * t);
    const size = long * 0.42 * Math.sin(Math.PI * (0.16 + 0.8 * t)) ** 0.7;
    const [tx, ty] = [x + Math.sin(lean) * size, y - Math.cos(lean) * size + size * 0.2];
    const [cx, cy] = [x + Math.sin(lean) * size * 0.5, y - Math.cos(lean) * size * 0.56];
    const [ox, oy] = [Math.cos(lean) * size * 0.075, Math.sin(lean) * size * 0.075];
    return `M${r(x)} ${r(y)}Q${r(cx - ox)} ${r(cy - oy)} ${r(tx)} ${r(ty)}Q${r(cx + ox)} ${r(cy + oy)} ${r(x + ox * 0.4)} ${r(y + oy)}`;
  }).join(''));
  return `<g id="wk-l-${id}"><path fill="currentColor" d="${blades.join('')}"/><path fill="#00130c" fill-opacity=".24" d="${blades[1]}"/><path fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" d="M0 26Q0 ${r(-long * 0.5)} ${spine(1).map(r).join(' ')}"/></g>`;
};
const LEAVES = (() => {
  const a = banana(300, 58, [0.24, 0.43, 0.6, 0.76]);
  const b = monstera(250);
  return leaf('a', a.half, 300, a.veins) + leaf('b', b.half, 250, b.veins) + palm('c', 330, 90);
})();

/** How far a colour is from grey, 0 to 1. */
const vivid = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (Math.max(...c) - Math.min(...c)) / 255;
};
/** Night in the forest: the darker of page and text is the shade, and the leaves take the strongest colour. */
const wood = (p: Palette) => {
  const [shade, words] = light(p.bg) < light(p.ink) ? [p.bg, p.ink] : [p.ink, p.bg];
  const strong = [p.soft, p.accent, p.bg].filter((c) => c !== shade && vivid(c) > 0.25);
  const green = strong[0] ?? mix(shade, words, 0.5);
  const sun = mix(green, '#fff3b0', 0.62);
  return { shade, words, green, sun, deep: mix(shade, '#000000', 0.45) };
};

type Spot = [x: number, y: number, wide: number];
/** Where everybody hides: the middle of the drawing across, its foot, and its width. */
const DESK: Spot[] = [[1172, 300, 226], [842, 434, 200], [1214, 790, 270], [838, 806, 196], [548, 830, 150]];
const PHONE: Spot[] = [[296, 150, 116], [94, 196, 104], [270, 402, 156], [84, 414, 110], [186, 268, 80]];
const TRADES = ['set designer', 'letterer', 'sign painter', 'animator', 'puppet maker'];
/** Leaves in front of a hiding place: which, how far off its middle, turn, size, and how bright. */
const FRONT: [kind: string, x: number, turn: number, size: number, tone: number][] = [['a', -0.36, -26, 1.02, 0.42], ['a', 0.36, 28, 1, 0.34], ['b', 0.2, 17, 1.04, 0.62], ['b', -0.18, -15, 1.1, 0.76]];

add({
  id: 'hero-garden', kind: 'Heroes', name: 'Hide and seek', tags: 'hiring jobs recruitment nature jungle leaves forest hidden animals game', height: 860, fonts: ['rozha'], toy: true,
  palette: { bg: '#0c3329', ink: '#fff2d4', accent: '#ff8142', soft: '#38a361' }, style: 'flat', cast: ['elephant', 'toucan', 'tiger', 'flamingo', 'hedgehog'],
  css: ({ p, cast }) => {
    const { shade, words, sun, deep, green } = wood(p);
    const go = contrast(p.accent, shade) > 1.8 ? p.accent : green;
    const place = (list: Spot[], w: number, h: number) => list.map(([x, y, wide], i) => `.wk-spot:nth-of-type(${i + 1}) { left: ${n((x / w) * 100)}%; top: ${n((y / h) * 100)}%; width: ${w === 390 ? `${n((wide / 390) * 100)}%` : `clamp(${n(wide * 0.052)}rem, ${n((wide / 1440) * 100)}vw, ${n(wide / 15)}rem)`}; }`).join(' ');
    return `${navCss}${pairCss({ ...p, accent: go }, '10px')}${hiddenInputs()}
    --accent: ${go}; position: relative; box-sizing: border-box; overflow: hidden; min-height: 53.75rem; background: radial-gradient(46% 60% at 63% 26%, ${mix(sun, green, 0.3)}, transparent), radial-gradient(80% 90% at 66% 40%, ${mix(green, shade, 0.45)}, ${deep}); color: ${words}; isolation: isolate; counter-reset: found;
    .wk-wood { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
    .wk-far { z-index: -2; }
    .wk-rays { position: absolute; z-index: -1; inset: -10% 0 0; background: conic-gradient(from 158deg at 64% -6%, transparent 0 5deg, ${sun} 7deg 10deg, transparent 13deg 19deg, ${sun} 22deg 23deg, transparent 27deg 31deg, ${sun} 34deg 39deg, transparent 42deg); opacity: 0.2; -webkit-mask: linear-gradient(#000 20%, transparent 82%); mask: linear-gradient(#000 20%, transparent 82%); animation: wk-sun 9s ease-in-out infinite alternate; }
    .wk-near { z-index: 4; }
    .wk-nav, .wk-copy { position: relative; z-index: 5; }
    .wk-shade { position: absolute; z-index: 0; inset: 0 45% 0 0; background: linear-gradient(90deg, ${deep}, transparent); opacity: 0.72; }
    .wk-copy { display: grid; gap: 1.6rem; justify-items: start; width: min(42rem, 100%); padding: 1.25rem clamp(1.25rem, 6vw, 5.5rem) 0; box-sizing: border-box; }
    h1 { font: 400 clamp(3.4rem, 7vw, 6.6rem)/0.92 'Rozha One', serif; letter-spacing: -0.022em; }
    .wk-copy p { max-width: 36ch; font-size: 1.2rem; }
    .wk-btn { border-color: ${words}; }
    .wk-main { border-color: var(--accent); }
    @media (hover: hover) { .wk-btn:not(.wk-main):hover { background: ${words}; color: ${shade}; } }

    .wk-bushes { position: absolute; z-index: 2; inset: 0; pointer-events: none; }
    &:has(.wk-in:checked) .wk-bushes { z-index: 5; }
    .wk-spot { position: absolute; pointer-events: auto; translate: -50% -100%; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .wk-spot::before { content: ''; position: absolute; z-index: -1; inset: -4% -14%; border-radius: 50%; background: radial-gradient(${deep} 46%, transparent 71%); transition: opacity 500ms; }
    .wk-spot > svg:not(.wk-front) { position: relative; display: block; width: 100%; opacity: 0; transform: translateY(16%) scale(0.94); transform-origin: 50% 100%; transition: opacity 140ms, transform 620ms cubic-bezier(0.34, 1.5, 0.5, 1); }
    .wk-eyes { position: absolute; display: flex; justify-content: space-between; translate: -50% -50%; }
    .wk-eyes i { width: 1.35rem; height: 1.6rem; border-radius: 50%; background: radial-gradient(circle at 34% 30%, #ffffff 0 0.13rem, transparent 0.15rem), radial-gradient(circle, #120d18 0 0.42rem, transparent 0.45rem), ${mix(sun, '#ffffff', 0.5)}; animation: wk-peep 6s var(--t) infinite; }
    .wk-front { position: absolute; left: 0; bottom: -9%; width: 100%; height: auto; overflow: visible; }
    .wk-front > g { transition: transform 640ms cubic-bezier(0.3, 1.36, 0.5, 1); }
    .wk-tag { position: absolute; left: 50%; bottom: -4%; z-index: 2; padding: 0.4rem 0.85rem; background: ${words}; color: ${shade}; font-size: 1rem; font-weight: 700; white-space: nowrap; border-radius: 6px; transform: translate(-50%, 40%) scale(0); transition: transform 380ms cubic-bezier(0.34, 1.5, 0.5, 1); }
    @media (hover: hover) { .wk-spot:hover .wk-front > g { transform: rotate(calc(var(--open) * 0.2)); } .wk-spot:hover .wk-eyes i { animation: none; scale: 1.14; } }
    ${cast.map((_, i) => `&:has(#wk-seek-${i}:checked) .wk-spot:nth-of-type(${i + 1})`).join(', ')} {
      &::before { opacity: 0; }
      z-index: 1;
      > svg:not(.wk-front) { opacity: 1; transform: none; }
      .wk-eyes { visibility: hidden; }
      .wk-front > g { transform: rotate(var(--open)); }
      .wk-tag { transform: translate(-50%, 40%) rotate(-3deg); transition-delay: 220ms; }
    }
    ${cast.map((_, i) => `&:has(#wk-seek-${i}:focus-visible) .wk-spot:nth-of-type(${i + 1})`).join(', ')} { outline: 3px dashed ${words}; outline-offset: 0.5rem; border-radius: 1rem; }
    .wk-in:checked { counter-increment: found; }
    .wk-found { position: absolute; z-index: 5; left: clamp(1.25rem, 6vw, 5.5rem); bottom: 2rem; margin-left: -0.9rem; padding: 0.4rem 0.9rem; border-radius: 999px; background: ${deep}; font-weight: 700; font-size: 1.15rem; }
    .wk-found b::before { content: counter(found); }
    .wk-found .wk-all { display: none; }
    &${cast.map((_, i) => `:has(#wk-seek-${i}:checked)`).join('')} .wk-found { b { display: none; } .wk-all { display: inline; } }
    ${place(DESK, 1440, 860)}
    .wk-sway { animation: wk-sway 7s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
    .wk-sway:nth-child(even) { animation-duration: 9s; animation-direction: alternate-reverse; }
    @media (max-width: 56rem) {
      min-height: 0; padding-bottom: min(35rem, 120vw);
      .wk-near { z-index: 1; }
      .wk-shade { inset: 0 0 34%; background: linear-gradient(${deep} 60%, transparent); }
      .wk-bushes { inset: auto 0 1.5rem; width: min(100%, 30rem); aspect-ratio: 390 / 424; margin: 0 auto; }
      ${place(PHONE, 390, 424)}
      h1 { font-size: clamp(3.1rem, 14vw, 6rem); }
      .wk-found { bottom: 1rem; }
    }
    @media (max-width: 34rem) { .wk-tag { font-size: 0.875rem; } .wk-eyes i { scale: 0.8; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition-duration: 1ms !important; } }`;
  },
  after: `@keyframes wk-peep { 0%, 34%, 40%, 72%, 76%, 100% { transform: none; } 37%, 74% { transform: scaleY(0.05); } }
@keyframes wk-sun { from { transform: rotate(-2deg); } to { transform: rotate(2deg); } }
@keyframes wk-sway { from { rotate: -1.6deg; } to { rotate: 1.6deg; } }`,
  html: ({ p, art, cast, style }) => {
    const { shade, green, sun, deep } = wood(p);
    /** 0 is a leaf in the darkest shade, 1 one in full sun. */
    const tone = (t: number) => (t < 0.5 ? mix(deep, green, t * 1.5) : mix(green, sun, (t - 0.5) * 0.8));
    const use = (kind: string, x: number, y: number, turn: number, size: number, color: string, sway = false) => `<g transform="translate(${x} ${y})rotate(${turn})scale(${size})" color="${color}"><use${sway ? ' class="wk-sway"' : ''} href="#wk-l-${kind}"/></g>`;
    const haze = (t: number) => mix(mix(green, sun, 0.34), shade, t);
    const far = [
      ['c', 760, 330, -30, 1.1, 0.12], ['c', 1090, 300, 34, 1.1, 0.16], ['c', 930, 250, 4, 1, 0.06], ['a', 700, 470, -24, 1, 0.3], ['a', 1010, 420, 10, 0.95, 0.24], ['b', 1160, 430, 26, 0.9, 0.32], ['a', 880, 520, -8, 1.05, 0.36], ['b', 760, 560, -30, 1, 0.44], ['c', 1330, 420, 30, 1.25, 0.4], ['b', 1010, 610, 8, 1.1, 0.42], ['a', 1240, 620, 22, 1.25, 0.46], ['c', 620, 560, -34, 1.3, 0.55], ['a', 1380, 640, 30, 1.3, 0.55],
    ] as const;
    const mid = [
      ['c', 560, 820, -16, 1.35, 0.3], ['b', 700, 800, -26, 1.2, 0.42], ['a', 640, 850, -8, 1.3, 0.38], ['b', 990, 800, 14, 1.3, 0.56], ['a', 940, 850, -10, 1.35, 0.5], ['c', 1080, 840, 12, 1.4, 0.44], ['b', 1400, 780, 24, 1.35, 0.46], ['a', 1090, 880, 24, 1.3, 0.62], ['b', 360, 880, -20, 1.2, 0.2], ['a', 430, 890, 16, 1.2, 0.24],
    ] as const;
    const top = [['a', 640, -30, 196, 1, 0.2], ['b', 780, -40, 168, 1.05, 0.26], ['a', 930, -40, 184, 0.9, 0.34], ['c', 1040, -30, 206, 1, 0.24], ['b', 1330, -50, 196, 1.2, 0.2], ['a', 1450, 60, 236, 1.2, 0.16]] as const;
    const near = [['a', -20, 900, 12, 1.5, 0.04], ['b', 110, 930, 8, 1.35, 0.1], ['a', 250, 940, 26, 1.1, 0.06], ['b', 690, 1000, -8, 1, 0.14], ['a', 1010, 980, 10, 0.9, 0.1], ['c', 1470, 900, -24, 1.4, 0.04], ['b', 1450, 990, -8, 1.2, 0.1], ['a', 1490, 480, -52, 1.1, 0.03], ['b', -30, 60, 128, 1.1, 0.03]] as const;
    return `
    <section class="wk-hero-garden">
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${LEAVES}</defs></svg>
      <svg class="wk-wood wk-far" viewBox="0 0 1440 860" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${far.map(([k, x, y, r, s, t]) => use(k, x, y, r, s, haze(t))).join('')}${mid.map(([k, x, y, r, s, t], i) => use(k, x, y, r, s, tone(t), i % 3 === 0)).join('')}${top.map(([k, x, y, r, s, t]) => use(k, x, y, r, s, tone(t), true)).join('')}</svg>
      <i class="wk-rays"></i><i class="wk-shade"></i>
      ${nav('Lookout', ['Roles', 'Artists', 'Journal'], 'Post a job')}
      <div class="wk-copy">
        <h1>Good people hide in odd places.</h1>
        <p>We find illustrators, animators and makers you will not meet on a job board, and introduce you properly.</p>
        ${actions('Find an artist', 'Join as one')}
      </div>
      ${cast.map((_, i) => `<input class="wk-in" type="checkbox" id="wk-seek-${i}" aria-label="Look behind the leaves">`).join('')}
      <div class="wk-bushes">
      ${cast.map((id, i) => {
        const e = eyesOf(id, style);
        const w = Math.max(0.2, e.wide);
        const [, , wide] = DESK[i];
        const tall = wide / shapeOf(id, style);
        return `<label class="wk-spot" for="wk-seek-${i}" style="--t:${-i * 1.1}s">${art(i)}<span class="wk-eyes" style="left:${n(e.x * 100)}%;top:${n(e.y * 100)}%;width:calc(${n(w * 100)}% + 0.6rem)"><i></i><i></i></span><svg class="wk-front" viewBox="${-wide / 2} -4 ${wide} 4" aria-hidden="true">${FRONT.map(([k, x, r, s, t]) => `<g style="--open:${Math.sign(x) * (k === 'a' ? 66 : 54)}deg">${use(k, n(x * wide), 0, r, +((s * tall * (k === 'a' ? 1 : 1.0 - e.y)) / (k === 'a' ? 300 : 350)).toFixed(2), tone(t))}</g>`).join('')}</svg><span class="wk-tag">${nameOf(id)}, ${TRADES[i]}</span></label>`;
      }).join('\n      ')}
      </div>
      <svg class="wk-wood wk-near" viewBox="0 0 1440 860" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${near.map(([k, x, y, r, s, t]) => use(k, x, y, r, s, tone(t))).join('')}</svg>
      <p class="wk-found"><b> of ${cast.length} found</b><span class="wk-all">All ${['', 'one', 'two', 'three', 'four', 'five'][cast.length]}. You have a good eye.</span></p>
    </section>`;
  },
});
