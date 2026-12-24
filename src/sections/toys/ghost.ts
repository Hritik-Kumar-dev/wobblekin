import { STYLES, artOf, cropOf } from '../../lib/index.ts';
import type { StyleId } from '../../lib/index.ts';
import { CELL } from '../../lib/grid.ts';
import { flatten } from '../../lib/geometry.ts';
import { actions, add, btnCss, contrast, eyesOf, hiddenInputs, mix, nameOf, on, shapeOf } from '../kit.ts';

// A ghost in a dark room. The sheet hangs from whatever sticks up on the drawing under it, so a cat makes a
// ghost with ears. Pull it off, the light goes on, and there is nothing to be afraid of.

const r = (v: number) => +v.toFixed(1);
/** A bed sheet over a drawing: tight over the ears, loose in between, and down to the floor. It lines up with the drawing itself. */
function drape(id: string, style: StyleId): string {
  const [x, y, w, h] = cropOf(id, style).map((v) => v * (STYLES[style].view ? CELL : 1));
  const [mx, my] = [x + w / 2, y + h * 0.56];
  const all = artOf(id).filter((k) => k.kind === 'shape' || k.kind === 'line').flatMap((k) => flatten(k.pts, k.closed, 8)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const over: [number, number][] = [];
  for (const [px, py] of all) {
    while (over.length > 1 && (over.at(-1)![0] - over.at(-2)![0]) * (py - over.at(-2)![1]) - (over.at(-1)![1] - over.at(-2)![1]) * (px - over.at(-2)![0]) <= 0) over.pop();
    over.push([px, py]);
  }
  // a little air under the cloth, and one point where the drawing had many
  const pegs = over.map(([px, py]) => {
    const d = Math.hypot(px - mx, py - my) || 1;
    return [px + ((px - mx) / d) * w * 0.05, py + ((py - my) / d) * w * 0.05];
  }).filter((q, i, list) => !i || i === list.length - 1 || Math.hypot(q[0] - list[i - 1][0], q[1] - list[i - 1][1]) > w * 0.05);
  const [first, last] = [pegs[0], pegs.at(-1)!];
  const floor = y + h + w * 0.015;
  const [left, right] = [Math.min(first[0], x + w * 0.06) - w * 0.07, Math.max(last[0], x + w * 0.94) + w * 0.07];
  let d = `M${r(left)} ${r(floor)}Q${r(first[0] - w * 0.01)} ${r((floor + first[1]) / 2)} ${r(first[0])} ${r(first[1])}`;
  pegs.slice(1).forEach(([px, py], i) => {
    const [qx, qy] = pegs[i];
    // the wider the gap between two points, the deeper the cloth hangs in it
    const sag = Math.max(0, px - qx - w * 0.1) * 0.42;
    d += `Q${r((px + qx) / 2)} ${r((py + qy) / 2 + sag)} ${r(px)} ${r(py)}`;
  });
  d += `Q${r(last[0] + w * 0.01)} ${r((floor + last[1]) / 2)} ${r(right)} ${r(floor)}`;
  const waves = 7;
  const step = (right - left) / waves;
  for (let i = 0; i < waves; i++) d += `q${r(-step / 2)} ${r(w * (i % 2 ? 0.02 : 0.075))} ${r(-step)} 0`;
  const peg = (fx: number) => pegs.reduce((a, b) => (Math.abs(b[0] - fx) < Math.abs(a[0] - fx) ? b : a));
  const folds = [0.1, 0.27, 0.43, 0.6, 0.76, 0.91].map((t, i) => {
    const hem = left + (right - left) * t;
    const [px, py] = peg(mx + (hem - mx) * 0.5);
    const wide = w * (i % 2 ? 0.035 : 0.055);
    const [cx, cy] = [px * 0.25 + hem * 0.75, py + (floor - py) * 0.42];
    return `M${r(px)} ${r(py + h * 0.05)}Q${r(cx)} ${r(cy)} ${r(hem - wide)} ${r(floor + w * 0.03)}h${r(wide * 2)}Q${r(cx + wide * 0.6)} ${r(cy)} ${r(px)} ${r(py + h * 0.05)}z`;
  }).join('');
  const e = eyesOf(id, style);
  const gap = Math.max(0.1, Math.min(0.2, e.wide * 0.36)) * w;
  const size = w * 0.058;
  const eye = (sx: number) => `<ellipse cx="${r(x + w * e.x + sx)}" cy="${r(y + h * e.y)}" rx="${r(size)}" ry="${r(size * 1.45)}"/>`;
  return `<svg viewBox="${r(x)} ${r(y)} ${r(w)} ${r(h)}" overflow="visible" aria-hidden="true"><defs><linearGradient id="wk-cloth" x1="0" x2="1" y1="0" y2=".25"><stop stop-color="#fff"/><stop offset=".55" stop-color="#eef2ff"/><stop offset="1" stop-color="#b9c3ea"/></linearGradient></defs><path d="${d}z" fill="url(#wk-cloth)" stroke="#fff" stroke-width="${r(w * 0.03)}" stroke-linejoin="round"/><path d="${folds}" fill="#5b69ab" opacity=".22"/><g class="wk-eyes" fill="#1a1d33">${eye(-gap)}${eye(gap)}</g></svg>`;
}

add({
  id: 'lost-404', kind: 'App screens', name: 'Page not found, with a ghost', tags: '404 error not found ghost sheet haunted room light', height: 860, fonts: ['bagel'], toy: true,
  palette: { bg: '#27406b', ink: '#ffffff', accent: '#ffd23f', soft: '#e7eeff' }, style: 'doodle', cast: ['cat'],
  css: ({ p, cast, style, dark }) => {
    const deep = mix(p.bg, dark ? '#040817' : p.ink, dark ? 0.5 : 0.16);
    const face = contrast(p.soft, p.bg) > 2 || (!dark && contrast(p.soft, p.bg) > 1.3) ? p.soft : dark ? '#e7eeff' : p.accent;
    const side = mix(face, dark ? mix(p.bg, '#0b1026', 0.35) : p.ink, dark ? 0.62 : 0.3);
    const solid = (way: number) => Array.from({ length: 9 }, (_, i) => `${r((i + 1) * 0.6 * way) / 100}em ${r((i + 1) * 0.35) / 100}em 0 ${side}`).join(', ');
    return `${btnCss()}${hiddenInputs()}
    box-sizing: border-box; display: grid; justify-items: center; align-content: end; min-height: 53.75rem; padding: 7.5rem 1.25rem 3.25rem; text-align: center; isolation: isolate;
    .wk-room { position: absolute; z-index: -2; left: 50%; bottom: 0; width: max(100%, 90rem); height: 53.75rem; translate: -50% 0; }
    &::before { content: ''; position: absolute; z-index: -1; inset: 0; background: radial-gradient(46rem 34rem at 50% 45%, transparent, ${deep} 135%); transition: opacity 500ms; }
    &::after { content: ''; position: absolute; z-index: -1; inset: 0; background: radial-gradient(11rem 11rem at 50% 7.5rem, rgb(255 236 170 / 0.9), transparent), radial-gradient(56rem 44rem at 50% 7rem, rgb(255 190 90 / ${dark ? 0.62 : 0.5}), rgb(255 160 60 / 0.16) 55%, transparent 76%);${dark ? ' mix-blend-mode: screen;' : ''} opacity: 0; transition: opacity 120ms; }
    .wk-bulb { position: absolute; z-index: -1; top: 0; left: 50%; width: 5rem; translate: -50% 0; transform-origin: 50% 0; animation: wk-hang 6s ease-in-out infinite alternate; }
    .wk-bulb circle { fill: ${mix(p.bg, '#ffffff', 0.42)}; transition: fill 120ms; }

    .wk-404 { display: flex; align-items: flex-end; justify-content: center; font: 400 clamp(10rem, 31vw, 28rem)/0.74 'Bagel Fat One', sans-serif; }
    .wk-404 b { position: relative; font-weight: 400; color: ${face}; text-shadow: ${solid(1)}; }
    .wk-404 b:last-child { text-shadow: ${solid(-1)}; }
    .wk-404 b::after { content: ''; position: absolute; z-index: -1; left: 30%; right: 4%; bottom: -0.05em; height: 0.11em; border-radius: 50%; background: radial-gradient(closest-side, rgb(0 0 0 / 0.45), transparent); }
    .wk-who { position: relative; z-index: 1; width: ${r(Math.min(0.74, 0.76 * shapeOf(cast[0], style)) * 100) / 100}em; margin: 0 0.05em 0.035em; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .wk-who::before { content: ''; position: absolute; left: -14%; right: -14%; bottom: -5%; height: 14%; border-radius: 50%; background: radial-gradient(closest-side, rgb(0 0 0 / 0.5), transparent); }
    .wk-under { position: relative; transform-origin: 50% 100%; }
    .wk-sheet { position: absolute; inset: 0; transform-origin: 50% 100%; transition: opacity 200ms 500ms; }
    .wk-sheet > svg { transform-origin: 50% 100%; animation: wk-breathe 3.4s ease-in-out infinite alternate; }
    .wk-eyes { transform-box: fill-box; transform-origin: 50% 50%; animation: wk-look 5.5s ease-in-out infinite; }
    .wk-tag { position: absolute; left: 88%; bottom: 3%; padding: 0.5rem 0.9rem 0.55rem 1.4rem; border-radius: 0.35rem; background: radial-gradient(circle at 0.7rem 50%, ${deep} 0 0.18rem, transparent 0.22rem), var(--accent); color: ${on(p.accent)}; font: 700 1.05rem/1.2 Onest, sans-serif; white-space: nowrap; rotate: 8deg; transform-origin: 0 50%; animation: wk-tug 2.8s ease-in-out infinite; }
    .wk-tag::before { content: ''; position: absolute; right: 100%; top: 50%; width: 1.5rem; height: 0.12rem; margin-right: -0.75rem; background: #ffffff; rotate: 24deg; transform-origin: 100% 50%; }
    .wk-in:focus-visible ~ .wk-404 .wk-who { outline: 3px solid var(--ink); outline-offset: 8px; border-radius: 1rem; }
    @media (hover: hover) { .wk-who:hover .wk-sheet { transform: translateY(-5%) scaleY(1.03); transition: transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1); } }

    .wk-words { display: grid; justify-items: center; margin: 3.5rem 0 1.75rem; }
    .wk-words > div { grid-area: 1 / 1; display: grid; justify-items: center; align-content: start; gap: 0.9rem; transition: opacity 260ms, visibility 260ms, translate 420ms cubic-bezier(0.23, 1, 0.32, 1); }
    h1, .wk-aha b { font-size: clamp(2rem, 4vw, 3.5rem); font-weight: 700; line-height: 1.05; letter-spacing: -0.035em; text-wrap: balance; }
    .wk-words p { max-width: 42ch; font-size: 1.2rem; text-wrap: balance; }
    .wk-aha { opacity: 0; visibility: hidden; translate: 0 1rem; }
    .wk-main { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (hover: hover) { .wk-main:hover { background: ${mix(p.accent, '#ffffff', 0.25)}; } }

    .wk-in:checked ~ .wk-404 { .wk-sheet { animation: wk-whoosh 700ms cubic-bezier(0.6, 0, 0.7, 0.4) forwards; } .wk-under { animation: wk-gotcha 620ms 120ms cubic-bezier(0.34, 1.56, 0.64, 1) backwards; } .wk-tag { visibility: hidden; } }
    .wk-in:not(:checked) ~ .wk-404 .wk-sheet { animation: wk-land 480ms cubic-bezier(0.3, 1.3, 0.5, 1); }
    &:has(.wk-in:checked) { &::before { opacity: 0; } &::after { opacity: 1; animation: wk-flicker 700ms steps(1); } .wk-bulb circle { fill: #fff3b8; } }
    .wk-in:checked ~ .wk-words { .wk-boo { opacity: 0; visibility: hidden; translate: 0 -1rem; } .wk-aha { opacity: 1; visibility: visible; translate: 0 0; transition-delay: 260ms; } }
    @media (max-width: 48rem) { min-height: 42rem; .wk-404 { font-size: 40vw; } .wk-tag { left: 70%; bottom: -3%; } }
    @media (prefers-reduced-motion: reduce) { *, &::after { animation: none !important; transition-duration: 1ms !important; } .wk-in:checked ~ .wk-404 .wk-sheet { opacity: 0; } }`;
  },
  after: `@keyframes wk-hang { from { transform: rotate(-1.6deg); } to { transform: rotate(1.6deg); } }
@keyframes wk-breathe { from { transform: scale(1.015, 0.99) skewX(-0.8deg); } to { transform: scale(0.99, 1.012) skewX(0.8deg); } }
@keyframes wk-look { 0%, 40%, 100% { transform: none; } 43% { transform: scaleY(0.1); } 46%, 62% { transform: translateX(9%); } 68%, 86% { transform: translateX(-9%); } }
@keyframes wk-tug { 0%, 60%, 100% { transform: none; } 70% { transform: rotate(9deg); } 80% { transform: rotate(-5deg); } 90% { transform: rotate(3deg); } }
@keyframes wk-whoosh { 22% { transform: scale(1.06, 0.93); } 100% { transform: translate(34%, -190%) rotate(24deg) scale(0.62, 1.2); visibility: hidden; } }
@keyframes wk-land { from { transform: translateY(-70%) scale(1.1, 1.08); } 72% { transform: scale(1.04, 0.95); } }
@keyframes wk-gotcha { from { transform: scale(1.08, 0.86); } 60% { transform: translateY(-9%) scale(0.95, 1.07); } }
@keyframes wk-flicker { 0%, 34%, 62% { opacity: 0; } 18%, 48% { opacity: 0.8; } 74% { opacity: 1; } }`,
  html: ({ p, art, cast, style, dark }) => {
    const floor = mix(p.bg, dark ? '#060a1c' : p.ink, dark ? 0.34 : 0.09);
    const seam = mix(floor, dark ? '#000000' : p.ink, dark ? 0.35 : 0.14);
    const boards = Array.from({ length: 19 }, (_, i) => i - 9).map((i) => `M${720 + i * 88} 470L${720 + i * 210} 860`).join('');
    const who = nameOf(cast[0]).toLowerCase();
    const frame = mix(p.bg, '#ffffff', dark ? 0.26 : 0.6);
    const sky = dark ? mix('#86a8ea', p.bg, 0.45) : mix('#0d1636', p.bg, 0.25);
    return `
    <section class="wk-lost-404">
      <input class="wk-in" type="checkbox" id="wk-pull" aria-label="Pull the sheet off the ghost">
      <svg class="wk-room" viewBox="0 0 1440 860" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <g stroke="${mix(p.bg, dark ? '#ffffff' : p.ink, 0.07)}" stroke-width="26">${Array.from({ length: 17 }, (_, i) => `<path d="M${40 + i * 85} 0v470"/>`).join('')}</g>
        <path fill="${floor}" d="M0 470h1440v390H0z"/><path stroke="${seam}" stroke-width="3" d="${boards}"/><path fill="${mix(p.bg, '#ffffff', dark ? 0.16 : 0.5)}" d="M0 446h1440v18H0z"/><path fill="${seam}" d="M0 464h1440v10H0z"/>
        <g transform="translate(-62 -34)"><path fill="${frame}" d="M112 398V188a93 93 0 0 1 186 0v210z"/><path fill="${sky}" d="M128 384V188a77 77 0 0 1 154 0v196z"/><circle cx="240" cy="184" r="27" fill="#fffbe6"/><path fill="#fffbe6" d="M158 246l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM170 160l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM246 270l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path fill="${mix(sky, '#0d1636', 0.55)}" d="M128 340q30-34 60-18t50-14 44 8v68H128z"/><path stroke="${frame}" stroke-width="9" d="M205 100v290M124 236h162M124 312h162"/><path fill="${mix(frame, '#ffffff', 0.25)}" d="M98 392h214v16H98z"/></g>
        <path fill="#ffffff" opacity="${dark ? 0.1 : 0.3}" d="M66 350V156l154-60v254l640 364H380z"/>
        <g fill="none" stroke="${mix(p.bg, dark ? '#ffffff' : p.ink, 0.3)}" stroke-width="2"><path d="M1440 0l-190 40M1440 0l-140 130M1440 0l-44 190M1386 11q-10 34 0 64M1330 23q-16 46 6 80M1278 34q-12 60 32 88M1386 75q30 0 40 24M1336 103q40 0 62 42M1310 122q40 10 82 62"/></g>
      </svg>
      <svg class="wk-bulb" viewBox="0 0 80 150" aria-hidden="true"><path stroke="${mix(p.bg, '#05070f', 0.6)}" stroke-width="4" d="M40 0v86"/><path fill="${mix(p.bg, '#05070f', 0.6)}" d="M29 82h22v20H29z"/><circle cx="40" cy="120" r="22"/></svg>
      <div class="wk-404" aria-hidden="true"><b>4</b><label class="wk-who" for="wk-pull"><div class="wk-under">${art(0)}</div><div class="wk-sheet">${drape(cast[0], style)}</div><span class="wk-tag">Pull me</span></label><b>4</b></div>
      <div class="wk-words">
        <div class="wk-boo"><h1>This page passed away</h1><p>The link is old or mistyped. Everything else is still alive and well.</p></div>
        <div class="wk-aha"><b>It was the ${who} all along</b><p>The page is still missing, but at least we know who to ask.</p></div>
      </div>
      ${actions('Back to the homepage')}
    </section>`;
  },
});
