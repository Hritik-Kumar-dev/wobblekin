import { add, isWide, mix, on } from '../kit.ts';
import { light } from '../../lib/color.ts';
import { rng } from '../../lib/geometry.ts';
import { CELL } from '../../lib/grid.ts';
import { STYLES, cropOf } from '../../lib/index.ts';
import type { StyleId } from '../../lib/index.ts';
import { twice } from '../fine/parts.ts';
import { asUrl, placed, spring } from './parts.ts';

// A colouring book. The form is one page and the picture is the other: each line that is filled in well sends a crayon across to colour a third of it.

/** Each line has its own crayon: id, label, type, autocomplete, wax, the wash inside the field. */
const LINES = [
  ['name', 'Name', 'text', 'name', '#ffbf2b', '#ffe49c'],
  ['mail', 'Email', 'email', 'email', '#3d8df0', '#cde4ff'],
  ['pass', 'Password', 'password', 'new-password', '#37b159', '#caf0cd'],
] as const;
/** Where each crayon lies when it is not in use: its tip and its angle. */
const REST = [[26, 688, 2], [352, 704, -4], [168, 736, 1]];
const [W, H, RUBS, SLANT, FROM] = [600, 660, 24, 62, -62];
const STEP = (W + 28 - FROM) / RUBS;
/** The top and the bottom of the third that each crayon does. */
const BANDS = [[16, 216], [236, 428], [446, 640]];
/** Back and forth between the bottom of a band and its top, a little further along each time. */
const rub = ([y0, y1]: number[], step = STEP, from = FROM, rubs = RUBS, slant = SLANT) => Array.from({ length: rubs + 1 }, (_, i) => `${i ? 'L' : 'M'}${+(from + i * step + (i % 2 ? slant : 0)).toFixed(1)} ${i % 2 ? y0 : y1}`).join('');
/** Where the wax missed the paper. */
const missed = () => {
  const r = rng('wax');
  return Array.from({ length: 22 }, () => {
    const [x, y, l] = [r() * 120, r() * 120, 12 + r() * 30];
    return `M${x.toFixed(0)} ${y.toFixed(0)}l${(l * 0.56).toFixed(0)} ${(-l).toFixed(0)}`;
  }).join('');
};
const MISSED = missed();
const scratches = asUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><path d="${MISSED}" stroke="#fff" stroke-opacity=".4" stroke-width="1.7" stroke-linecap="round"/></svg>`);
/** One pair of rings through both pages. On a phone the book lies on its side, so the tile does too. */
const ring = (turned: boolean) => asUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${turned ? 38 : 64}" height="${turned ? 64 : 38}"><g${turned ? ' transform="matrix(0 1 1 0 0 0)"' : ''} fill="none"><path d="M9 12v14M55 12v14" stroke="#2b2936" stroke-width="9" stroke-linecap="round"/><path d="M9 15C12 5 52 5 55 15M9 25C12 15 52 15 55 25" stroke="#666d77" stroke-width="5" stroke-linecap="round"/><path d="M10 13.500C14 5 50 5 54 13.500M10 23.500C14 15 50 15 54 23.500" stroke="#f1f4f6" stroke-width="1.800" stroke-linecap="round"/></g></svg>`);

add({
  id: 'sign-up-spot', kind: 'Page moments', name: 'Colouring book', tags: 'login register account form auth sign up colouring crayon', height: 860, fonts: ['capra'], toy: true,
  palette: { bg: '#2fb3a3', ink: '#1d2138', accent: '#d6301f', soft: '#ffffff' }, style: 'crayon', cast: ['dragon'],
  css: ({ p }) => {
    const ink = light(p.ink) < 0.4 ? p.ink : '#1d2138';
    const ok = (id: string) => `&:has(#wk-${id}:valid)`;
    const all = `&${LINES.map(([id]) => `:has(#wk-${id}:valid)`).join('')}`;
    const stack = mix('#ffffff', ink, 0.1);
    return `
    --line: ${ink};
    display: grid; align-items: center; box-sizing: border-box; min-height: max(50rem, 100vh); padding: 3rem 1.25rem 4rem; background: linear-gradient(90deg, ${p.bg}8c 50%, transparent 0) 50% 0 / 92px 92px, linear-gradient(${p.bg}8c 50%, transparent 0) 50% 0 / 92px 92px, ${p.soft};
    .wk-book { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); width: min(100%, 77rem); margin: 0 auto; border-radius: 12px; background: #ffffff; color: var(--line); box-shadow: 0 3px 0 ${stack}, 0 5px 0 #ffffff, 0 8px 0 ${stack}, 0 10px 0 #ffffff, 0 13px 0 ${stack}, 0 2.6rem 2.6rem -0.9rem ${mix(p.bg, '#05060f', 0.72)}99; }
    .wk-wire { position: absolute; z-index: 1; top: 1.1rem; bottom: 1.1rem; left: calc(100% / 2.1 - 32px); width: 64px; background: ${ring(false)} repeat-y; pointer-events: none; }
    form { display: grid; align-content: center; gap: 1.15rem; padding: 3rem clamp(3.4rem, 5vw, 5rem) 3rem clamp(1.75rem, 5vw, 5rem); background: linear-gradient(270deg, rgb(20 20 50 / 0.13), transparent 4.5rem); }

    h1 { max-width: 4.3em; font: 400 clamp(3rem, 5vw, 4.6rem)/0.96 'Caprasimo', serif; letter-spacing: -0.01em; color: transparent; -webkit-text-stroke: 2.5px var(--line); background: ${scratches}, linear-gradient(${p.accent}, ${p.accent}) no-repeat 0 0 / calc(var(--a, 0%) + var(--b, 0%) + var(--c, 0%)) 100%, #ffffff; background-clip: text; -webkit-background-clip: text; transition: background-size 2400ms 300ms linear; }
    ${ok('name')} { --a: 34%; } ${ok('mail')} { --b: 34%; } ${ok('pass')} { --c: 34%; }
    form p { max-width: 34ch; margin-bottom: 0.6rem; }
    label { display: grid; grid-template-columns: 1fr auto; align-items: baseline; gap: 0.4rem; font-weight: 700; } small { font-size: 0.9375rem; font-weight: 400; }
    input { grid-column: 1 / -1; width: 100%; min-height: 3.6rem; padding: 0 1.1rem; border: 2.5px solid var(--line); border-radius: 15px 18px 14px 19px; color: inherit; font: inherit; font-weight: 600; background: ${scratches}, linear-gradient(var(--wash), var(--wash)) no-repeat 0 0 / 0% 100%, #ffffff; transition: background-size 500ms; }
    input:valid { background-size: auto, 100% 100%, auto; transition: background-size 900ms linear; }
    input:focus-visible, .wk-go:focus-visible { outline: 3px solid var(--line); outline-offset: 3px; }
    .wk-go { min-height: 3.8rem; margin-top: 0.6rem; border: 2.5px solid var(--line); border-radius: 18px 15px 19px 14px; color: inherit; font: inherit; font-size: 1.1875rem; font-weight: 700; cursor: pointer; background: ${scratches}, linear-gradient(${p.accent}, ${p.accent}) no-repeat 0 0 / 0% 100%, #ffffff; transition: background-size 400ms, color 200ms, transform 160ms; } .wk-go:active { transform: scale(0.98); }
    ${all} .wk-go { background-size: auto, 100% 100%, auto; color: ${on(p.accent)}; transition: background-size 700ms 2700ms linear, color 200ms 3000ms, transform 160ms; }
    @media (hover: hover) { .wk-go:hover, ${all} .wk-go:hover { background-size: auto, 100% 100%, auto; color: ${on(p.accent)}; transition-delay: 0s; } }

    .wk-page { position: relative; z-index: 2; display: grid; padding: 2rem 2.2rem 3rem 3.4rem; pointer-events: none; background: linear-gradient(90deg, rgb(20 20 50 / 0.13), transparent 4.5rem); }
    .wk-page > svg { height: 100%; max-height: 41rem; overflow: visible; }
    .wk-over { mix-blend-mode: multiply; }
    .wk-wax path { fill: none; stroke: #ffffff; stroke-width: 62; stroke-linejoin: round; stroke-dasharray: 1 1.2; stroke-dashoffset: 1.05; transition: stroke-dashoffset 1ms 240ms; }
    .wk-tint { opacity: 0; transition: opacity 240ms; } ${LINES.map(([id]) => ok(id)).join(', ')} { .wk-tint { opacity: 1; transition-duration: 1ms; } }
    .wk-stick { translate: var(--x) var(--y); rotate: var(--r); filter: drop-shadow(0 5px 3px rgb(10 10 30 / 0.3)); }
    ${LINES.map(([id], i) => `${ok(id)} { .wk-wax path:nth-child(${i + 1}) { stroke-dashoffset: 0; transition: stroke-dashoffset 2400ms 300ms linear; } .wk-stick-${i} { animation: wk-draw-${i} 3000ms; } .wk-stick-${i} > g { animation: wk-rub 100ms 300ms linear ${RUBS} alternate; } }`).join('\n    ')}
    .wk-gold { transform-box: fill-box; transform-origin: 50% 50%; opacity: 0; scale: 2.2; rotate: 30deg; filter: drop-shadow(0 4px 3px rgb(10 10 30 / 0.3)); transition: opacity 200ms, scale 0s 200ms, rotate 0s 200ms; }
    ${all} .wk-gold { opacity: 1; scale: 1; rotate: 12deg; transition: opacity 120ms 2900ms, scale 520ms 2900ms ${spring(6, 1.2, 18)}, rotate 520ms 2900ms; }
    .wk-friend { transform-origin: 300px 604px; } ${all} .wk-friend { animation: wk-hop 1300ms 3300ms; }

    @media (max-width: 56rem) {
      padding: 1rem 0.75rem 2.5rem; .wk-book { grid-template-columns: minmax(0, 1fr); }
      .wk-page { order: -1; padding: 1rem 1rem 3.2rem; background: linear-gradient(0deg, rgb(20 20 50 / 0.13), transparent 4rem); } .wk-page > svg { height: 20rem; }
      .wk-wire { top: 22.2rem; bottom: auto; left: 0.6rem; right: 0.6rem; width: auto; height: 64px; background: ${ring(true)} repeat-x 50% 0; }
      form { padding: 3.4rem 1.25rem 2rem; background: linear-gradient(rgb(20 20 50 / 0.13), transparent 4rem); }
    }
    @media (prefers-reduced-motion: reduce) { *, .wk-stick, .wk-stick > g, .wk-friend { animation: none !important; transition-duration: 1ms !important; transition-delay: 0s !important; } }`;
  },
  after: `@keyframes wk-rub { to { translate: ${SLANT}px var(--up); } }
@keyframes wk-hop { 0%, 100% { transform: none; } 12% { transform: scale(1.06, 0.9); } 32% { transform: translateY(-54px) scale(0.97, 1.05); } 50% { transform: scale(1.05, 0.92); } 66% { transform: translateY(-20px); } 82% { transform: scale(1.02, 0.97); } }
${BANDS.map(([, y1], i) => `@keyframes wk-draw-${i} { 10% { translate: ${FROM}px ${y1}px; rotate: -52deg; animation-timing-function: linear; } 90% { translate: ${W}px ${y1}px; rotate: -52deg; } }`).join('\n')}`,
  html: ({ art, p, cast, style }) => {
    const id = cast[0];
    const wide = isWide(id);
    const ink = light(p.ink) < 0.4 ? p.ink : '#1d2138';
    // a style with a single ink has no colours to fill in, so those pictures are coloured with crayon
    const look: StyleId = STYLES[style].mono ? 'crayon' : style;
    const box = (s: StyleId) => cropOf(id, s).map((n) => n * (STYLES[s].view ? CELL : 1));
    const [x, y, w, h] = box(wide ? look : 'line');
    const k = wide ? W / w : Math.min(452 / w, 440 / h);
    const [left, top] = [W / 2 - (w * k) / 2, (wide ? 540 : 604) - h * k];
    const put = (s: StyleId, svg: string) => {
      const [a, b, c, d] = box(s);
      return placed(svg, left + (a - x) * k, top + (b - y) * k, c * k, d * k);
    };
    // a wide scene is too long to draw twice, so its print is the same drawing without its colours
    const [colour, again] = wide ? twice(put(look, art(0, { style: look })), 'wk-scene') : [put(look, art(0, { style: look })), ''];
    const print = wide ? `<g style="filter:grayscale(1) contrast(0.6) brightness(1.5)">${again}</g>` : put('line', art(0, { style: 'line', ink, weight: 0.8 }));
    const cloud = 'M0 44c-20 0-26-26-7-31 0-22 28-28 37-12 12-20 46-14 47 9 22-1 24 34 1 34z';
    const flower = (fx: number, fy: number, s: number) => `<use href="#wk-flower" transform="translate(${fx} ${fy}) scale(${s})"/>`;
    const land = `${wide ? '' : '<path d="M0 470C96 404 196 408 290 448S508 470 600 408V660H0z" fill="var(--hill,#fff)"/>'}
              <path d="M0 ${wide ? 520 : 556}C120 ${wide ? 490 : 512} 250 ${wide ? 516 : 534} 352 ${wide ? 528 : 560}S530 ${wide ? 536 : 570} 600 ${wide ? 508 : 534}V660H0z" fill="var(--grass,#fff)"/>
              <circle cx="92" cy="94" r="38" fill="var(--sun,#fff)"/><path d="${Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2; const at = (r: number) => `${(92 + Math.cos(a) * r).toFixed(0)} ${(94 + Math.sin(a) * r).toFixed(0)}`; return `M${at(52)}L${at(i % 2 ? 68 : 76)}`; }).join('')}" stroke="var(--ray,${ink})"/>
              <path d="${cloud}" transform="translate(236 58) scale(1.150)" fill="var(--cloud,#fff)"/><path d="${cloud}" transform="translate(${wide ? 446 : 474} 172)" fill="var(--cloud,#fff)"/>`;
    const blooms = [[56, 640, 1.05], [128, 650, 0.8], [494, 646, 1], [556, 640, 0.8]].map(([a, b, c]) => flower(a, b, c)).join('');
    const inked = `fill="none" stroke="${ink}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"`;
    return `
    <main class="wk-sign-up-spot">
      <div class="wk-book">
        <form action="#">
          <h1>Make an account</h1>
          <p>Each line you fill in colours part of the picture.</p>
          ${LINES.map(([key, label, type, auto, , wash]) => `<label>${label}${key === 'pass' ? '<small>8 characters or more</small>' : ''}<input id="wk-${key}" style="--wash:${wash}" type="${type}" name="${auto}" autocomplete="${auto}"${key === 'pass' ? ' minlength="8"' : ''} required></label>`).join('\n          ')}
          <button class="wk-go">Sign up</button>
        </form>
        <div class="wk-page">
          <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="A picture to colour in">
            <defs>
              <pattern id="wk-missed" width="120" height="120" patternUnits="userSpaceOnUse"><path d="${MISSED}" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/></pattern>
              <mask id="wk-waxed" maskUnits="userSpaceOnUse" x="-60" y="-60" width="720" height="790"><g class="wk-wax">${BANDS.map((b) => `<path pathLength="1" d="${rub(b)}"/>`).join('')}</g></mask>
              <g id="wk-flower"><path d="M0 0C2-20-2-34 0-50M0-10C10-26 24-26 28-20 22-8 10-6 0-10M0-6C-8-20-20-20-25-14-20-4-8-2 0-6" fill="var(--leaf,#fff)"/><g fill="var(--petal,#fff)">${Array.from({ length: 5 }, (_, i) => `<circle cx="${(Math.sin(i * 1.2566) * 15).toFixed(1)}" cy="${(-66 - Math.cos(i * 1.2566) * 15).toFixed(1)}" r="11"/>`).join('')}</g><circle cy="-66" r="9" fill="var(--sun,#fff)"/></g>
              <linearGradient id="wk-foil" x2="1" y2="1"><stop stop-color="#fff3b0"/><stop offset=".35" stop-color="#ffc62b"/><stop offset=".6" stop-color="#e79a10"/><stop offset="1" stop-color="#ffe07a"/></linearGradient>
              <g id="wk-crayon"><path d="M2-3Q-2 0 2 3L38 12V-12z" fill="var(--wax)"/><path d="M4-2L38-12v8zM4 2L38 12V5z" fill="#fff" fill-opacity=".45"/><path d="M36-14h16v28H36z" fill="var(--wax)"/><path d="M36 4h16v10H36z" fill="#000" fill-opacity=".2"/><path d="M50-19h206q6 0 6 6v26q0 6-6 6H50z" fill="var(--wax)"/><path d="M50-19h206q6 0 6 6v3H50z" fill="#fff" fill-opacity=".4"/><path d="M50 9h212v4q0 6-6 6H50z" fill="#000" fill-opacity=".18"/><path d="M62-19v38M72-19v38M236-19v38M246-19v38" stroke="#20202c" stroke-width="4"/><ellipse cx="154" rx="54" ry="12" fill="#20202c"/><path d="M118 1q9-11 18 0t18 0 18 0 18 0" fill="none" stroke="var(--wax)" stroke-width="4" stroke-linecap="round"/></g>
            </defs>
            <g id="wk-land" ${inked}>${land}</g><g class="wk-friend"><g id="wk-figure">${print}</g></g><g id="wk-blooms" ${inked}>${blooms}</g>
            <g class="wk-tint" mask="url(#wk-waxed)" style="--hill:#a5db7c;--grass:#5cbf62;--sun:#ffce3a;--ray:#c97a10;--cloud:#eaf6ff;--leaf:#2f9a4c;--petal:#ff6f91">
              <path d="${rub([14, 588], 9.5, 8, wide ? 48 : 39, 5)}" transform="matrix(0 1 1 0 0 0)" fill="none" stroke="#a9dcf7" stroke-width="11" stroke-linejoin="round"/>
              <use href="#wk-land"/>
              <path d="M0 0h600v660H0z" fill="url(#wk-missed)"/>
              <g class="wk-friend">${colour}</g>
              <use href="#wk-blooms"/>
            </g>
            ${wide || STYLES[look].craft || STYLES[look].view ? '' : '<g class="wk-friend wk-over"><use href="#wk-figure"/></g>'}
            <path d="M0 0h600v660H0z" fill="none" stroke="${ink}" stroke-width="4.500"/>
            <path class="wk-gold" d="M508 26l22 45 50 7-36 35 9 50-45-24-45 24 9-50-36-35 50-7z" fill="url(#wk-foil)" stroke="#fff" stroke-width="9" stroke-linejoin="round" paint-order="stroke"/>
            ${LINES.map(([, , , , wax], i) => `<g class="wk-stick wk-stick-${i}" style="--wax:${wax};--x:${REST[i][0]}px;--y:${REST[i][1]}px;--r:${REST[i][2]}deg;--up:${BANDS[i][0] - BANDS[i][1]}px"><g><use href="#wk-crayon"/></g></g>`).join('\n            ')}
          </svg>
        </div>
        <div class="wk-wire"></div>
      </div>
    </main>`;
  },
});
