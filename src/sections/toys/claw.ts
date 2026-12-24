import { actions, add, contrast, hiddenInputs, nameOf, nav, navCss, shapeOf } from '../kit.ts';
import type { Palette } from '../kit.ts';
import { twice } from '../fine/parts.ts';
import { pairCss } from './parts.ts';

// A claw machine from the days of one bit. Everything sits on a grid of whole pixels, `--q` wide, and moves
// a pixel at a time. Shade is dither, never grey.

const q = (n: number | string) => `calc(var(--q) * ${typeof n === 'number' ? n : `(${n})`})`;
/** Rows of characters to one path, a square for every place the character stands. */
const pixels = (map: string, ch: string) => map.trim().split('\n').map((row, y) => [...row.trim().matchAll(new RegExp(`[${ch}]+`, 'g'))].map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`).join('')).join('');
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** A fade from one share of ink to another, as a strip four pixels wide that repeats sideways. */
const dither = (ink: string, rows: number, from: number, to: number) => {
  let d = '';
  for (let y = 0; y < rows; y++) {
    const level = from + ((to - from) * (y + 0.5)) / rows;
    const row = [0, 1, 2, 3].filter((x) => level * 16 > BAYER[(y % 4) * 4 + x] + 0.5);
    d += row.length === 4 ? `M0 ${y}h4v1h-4z` : row.map((x) => `M${x} ${y}h1v1h-1z`).join('');
  }
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='${rows}'%20shape-rendering='crispEdges'%3E%3Cpath fill='${ink.replace('#', '%23')}' d='${d}'/%3E%3C/svg%3E")`;
};
/** A box with its corners cut in steps. */
const cut = (r: 1 | 2 | 4) => {
  const corner = { 1: [[0, 1], [1, 1], [1, 0]], 2: [[0, 2], [1, 2], [1, 1], [2, 1], [2, 0]], 4: [[0, 4], [1, 4], [1, 2], [2, 2], [2, 1], [4, 1], [4, 0]] }[r];
  const at = (v: number, far: boolean) => (far ? `calc(100% - var(--q) * ${v})` : q(v));
  const turn = (right: boolean, low: boolean) => (right === low ? corner : [...corner].reverse()).map(([x, y]) => `${at(x, right)} ${at(y, low)}`);
  return `clip-path: polygon(${[...turn(false, false), ...turn(true, false), ...turn(true, true), ...turn(false, true)].join(', ')});`;
};

const CLAW = `
.........#####.........
.........#ooo#.........
......###########......
.....#ooooooooooo#.....
.....#o#########o#.....
.....#ooooooooooo#.....
......###########......
....###..#ooo#..###....`;
const OPEN = `${CLAW}
...#oo#...###...#oo#...
..#oo#...........#oo#..
.#oo#.............#oo#.
#oo#...............#oo#
#oo#...............#oo#
#oo#...............#oo#
.#oo#.............#oo#.
.#oo#.............#oo#.
..#oo#...........#oo#..
...###...........###...`;
const SHUT = `${CLAW}
...#oo#...###...#oo#...
..#oo#...........#oo#..
..#oo#...........#oo#..
..#oo#...........#oo#..
..#oo#...........#oo#..
...#oo#.........#oo#...
....#oo#.......#oo#....
.....#oo#.....#oo#.....
......#oo#...#oo#......
.......###...###.......`;
const STICK = `
.....######.....
....#aaaaaa#....
...#aooaaaaa#...
...#aoaaaaaa#...
...#aaaaaaaa#...
...#aaaaaaaa#...
....#aaaaaa#....
.....######.....
.......##.......
.......##.......
.......##.......
....########....
...#oooooooo#...
..############..`;
const LEAN = `
................
.######.........
#aaaaaa#........
aooaaaaa#.......
aoaaaaaa#.......
aaaaaaaa#.......
aaaaaaaa#.......
#aaaaaa#........
.######.........
.....###........
......###.......
....########....
...#oooooooo#...
..############..`;
const ARROW = `
......#.....
.....##.....
....########
...#########
..##########
.###########
..##########
...#########
....########
.....##.....
......#.....`;

const COLUMNS = [33, 48, 63, 78, 91];
const CHUTE = 11;
const DROP = 33;
const T = 4400;
/** Prizes in front, which can be won, and the ones behind them, which are there to make you greedy. */
const BEHIND = [[41, 13, 21], [56, 15, 19], [71, 12, 19], [86, 16, 20], [97, 11, 18]];

const tone = (p: Palette) => [p.soft, p.accent, p.bg].find((c) => c !== p.ink && contrast(c, p.ink) >= 3.4) ?? p.bg;

add({
  id: 'hero-pile', kind: 'Heroes', name: 'Claw machine', tags: 'agency studio retro black white 8-bit pixel arcade game claw machine prize', height: 864, fonts: ['pixel'], toy: true,
  palette: { bg: '#ffffff', ink: '#111111', accent: '#111111', soft: '#36e0a0' }, style: 'bitmap', cast: ['rocket', 'cat', 'trophy', 'robot', 'ghost', 'computer', 'window', 'boba', 'crown', 'chat'],
  css: ({ p }) => {
    const mint = tone(p);
    const plate = (fill: string, r: 1 | 2 | 4) => `background: ${p.ink}; ${cut(r)} &::before { content: ''; position: absolute; inset: var(--q); background: ${fill}; ${cut(r)} }`;
    const half = `conic-gradient(${p.ink} 25%, transparent 0 50%, ${p.ink} 0 75%, transparent 0) 0 0 / ${q(2)} ${q(2)}`;
    return `${navCss}${pairCss(p, '0')}${hiddenInputs('.wk-in')}
    --q: 5px; position: relative; overflow: hidden; box-sizing: border-box; min-height: 54rem; background: linear-gradient(${mint}, ${mint}) 0 100% / 100% ${q(18)} no-repeat, ${dither(mint, 36, 0, 1)} 0 calc(100% - ${q(18)}) / ${q(4)} ${q(36)} repeat-x, ${p.bg}; color: ${p.ink}; isolation: isolate;
    .wk-nav { font-family: 'Pixelify Sans', monospace; font-weight: 500; }
    .wk-nav nav { font-size: 1.15rem; }
    .wk-stage { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 3rem; padding: 0 clamp(1.25rem, 6vw, 5.5rem); }
    .wk-copy { position: relative; z-index: 2; display: grid; align-content: center; justify-items: start; gap: 1.6rem; padding-bottom: 9.5rem; }
    h1 { max-width: 11ch; font: 600 clamp(3rem, 5.9vw, 5.5rem)/0.92 'Pixelify Sans', monospace; letter-spacing: -0.02em; }
    .wk-copy p { max-width: 38ch; font-size: 1.25rem; }
    .wk-btn { background: ${p.bg}; font-family: 'Pixelify Sans', monospace; font-size: 1.3rem; font-weight: 500; }
    .wk-main { background: var(--accent); }

    .wk-machine { position: relative; width: ${q(120)}; height: ${q(151)}; margin-top: -0.5rem; font: 600 ${q(10)}/1 'Pixelify Sans', monospace; -webkit-tap-highlight-color: transparent; user-select: none; }
    .wk-machine > *, .wk-glass > *, .wk-deck > *, .wk-tray > * { position: absolute; }
    .wk-machine svg { shape-rendering: crispEdges; }
    .wk-shade { left: ${q(-6)}; right: ${q(-14)}; bottom: ${q(-4)}; height: ${q(6)}; background: ${half}; ${cut(4)} }
    .wk-foot { bottom: 0; width: ${q(18)}; height: ${q(6)}; background: ${p.ink}; }
    .wk-foot:nth-of-type(2) { left: ${q(10)}; }
    .wk-foot:nth-of-type(3) { right: ${q(10)}; }
    .wk-body { inset: ${q(14)} ${q(3)} ${q(4)}; ${plate(mint, 2)} }
    .wk-body::after { content: ''; position: absolute; inset: var(--q) var(--q) var(--q) auto; width: ${q(6)}; background: ${half}; }

    .wk-top { left: ${q(5)}; top: 0; width: ${q(110)}; height: ${q(25)}; background: ${p.ink}; ${cut(4)} }
    .wk-top::before { content: ''; position: absolute; inset: ${q(3)} ${q(4)}; background: repeating-linear-gradient(90deg, ${p.bg} 0 ${q(2)}, transparent 0 ${q(5)}) 0 0 / 100% ${q(2)} no-repeat, repeating-linear-gradient(90deg, ${mint} 0 ${q(2)}, transparent 0 ${q(5)}) 0 100% / 100% ${q(2)} no-repeat; animation: wk-blink 1s steps(1) infinite; }
    .wk-top b { position: absolute; inset: 0; display: grid; place-items: center; color: ${p.bg}; font-weight: 600; visibility: hidden; }
    .wk-top .wk-ready { visibility: visible; }

    .wk-glass { left: ${q(9)}; top: ${q(28)}; width: ${q(102)}; height: ${q(72)}; overflow: hidden; border: var(--q) solid ${p.ink}; background: ${dither(p.ink, 48, 0.5, 0)} 0 0 / ${q(4)} ${q(48)} repeat-x, ${p.bg}; }
    .wk-in:focus-visible ~ .wk-glass { outline: ${q(1)} dashed ${p.ink}; outline-offset: ${q(1)}; }
    .wk-rail { inset: 0 0 auto; height: ${q(5)}; border-bottom: var(--q) solid ${p.ink}; background: repeating-linear-gradient(90deg, ${p.ink} 0 var(--q), ${p.bg} 0 ${q(4)}); }
    .wk-back { left: ${q('var(--x)')}; bottom: ${q('var(--y)')}; width: ${q('var(--w)')}; translate: -50% 0; }
    .wk-prize { left: ${q('var(--c)')}; bottom: 0; z-index: 1; width: ${q('var(--w)')}; margin-left: ${q('var(--w) / -2')}; cursor: pointer; transition: translate 160ms steps(2); }
    @media (hover: hover) { .wk-prize:hover { translate: 0 ${q(-3)}; } }
    .wk-chute { z-index: 2; left: 0; bottom: 0; width: ${q(22)}; height: ${q(24)}; border: solid ${p.ink}; border-width: var(--q) var(--q) 0 0; background: ${dither(p.ink, 23, 0.06, 0.5)} 0 0 / ${q(4)} ${q(23)} repeat-x, ${p.bg}; }
    .wk-chute::before { content: ''; position: absolute; left: 0; right: 0; top: ${q(-4)}; height: ${q(3)}; background: ${half}; }
    .wk-chute svg { position: absolute; left: 50%; top: 50%; width: ${q(12)}; translate: -50% -50%; rotate: -90deg; background: none; }
    .wk-claw { z-index: 3; left: ${q('var(--c) - 11.5')}; top: ${q(6)}; width: ${q(23)}; height: ${q(18)}; filter: drop-shadow(var(--q) 0 0 ${p.bg}) drop-shadow(${q(-1)} 0 0 ${p.bg}) drop-shadow(0 var(--q) 0 ${p.bg}); transition: left 420ms steps(6); }
    .wk-claw::before { content: ''; position: absolute; left: ${q(10)}; bottom: 100%; width: ${q(3)}; height: ${q(60)}; background: repeating-linear-gradient(0deg, ${p.ink} 0 var(--q), transparent 0 ${q(3)}), linear-gradient(90deg, ${p.ink} var(--q), ${p.bg} 0 ${q(2)}, ${p.ink} 0); }
    .wk-claw svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .wk-claw svg + svg { visibility: hidden; }
    .wk-shine { right: 0; top: ${q(6)}; width: ${q(40)}; height: ${q(52)}; }

    .wk-deck { left: 0; top: ${q(99)}; width: 100%; height: ${q(22)}; filter: drop-shadow(0 ${q(2)} 0 ${p.ink}); }
    .wk-deck::before { content: ''; position: absolute; inset: 0; background: ${p.ink}; ${cut(2)} }
    .wk-deck::after { content: ''; position: absolute; inset: var(--q); background: linear-gradient(${p.bg} ${q(16)}, transparent 0), ${half}, ${p.bg}; ${cut(2)} }
    .wk-key { z-index: 1; top: ${q(4)}; width: ${q(18)}; height: ${q(13)}; }
    .wk-key svg, .wk-grab span { transition: translate 60ms steps(1); }
    .wk-key svg { width: ${q(12)}; margin: ${q(0.5)} auto 0; }
    .wk-left { left: ${q(6)}; }
    .wk-right { left: ${q(46)}; }
    .wk-right svg { scale: -1 1; }
    .wk-hit { z-index: 2; top: ${q(1)}; width: ${q(20)}; height: ${q(18)}; cursor: pointer; visibility: hidden; }
    .wk-prev { left: ${q(5)}; }
    .wk-next { left: ${q(45)}; }
    .wk-stick { z-index: 1; left: ${q(27)}; top: ${q(-1)}; width: ${q(16)}; }
    .wk-stick svg { position: absolute; }
    .wk-stick svg:nth-child(n + 2) { visibility: hidden; }
    .wk-stick svg:nth-child(3) { scale: -1 1; }
    &:has(.wk-prev:active) { .wk-stick svg { visibility: hidden; } .wk-stick svg:nth-child(2) { visibility: visible; } .wk-left svg { translate: 0 var(--q); } }
    &:has(.wk-next:active) { .wk-stick svg { visibility: hidden; } .wk-stick svg:nth-child(3) { visibility: visible; } .wk-right svg { translate: 0 var(--q); } }
    .wk-grab { z-index: 2; right: ${q(6)}; top: ${q(3)}; width: ${q(42)}; height: ${q(14)}; cursor: pointer; }
    .wk-grab::before { content: ''; position: absolute; inset: ${q(2)} 0 0; background: ${half}, ${p.bg}; box-shadow: inset 0 0 0 var(--q) ${p.ink}; ${cut(2)} }
    .wk-grab span { position: absolute; inset: 0 0 ${q(2)}; display: grid; place-items: center; background: ${p.ink}; color: ${mint}; ${cut(2)} }
    .wk-grab:active span { translate: 0 ${q(2)}; }
    .wk-grab span + span { visibility: hidden; }

    .wk-tray { left: ${q(10)}; bottom: ${q(8)}; width: ${q(46)}; height: ${q(19)}; overflow: hidden; background: ${dither(p.bg, 10, 0.3, 0)} 0 ${q(5)} / ${q(4)} ${q(10)} repeat-x, ${p.ink}; ${cut(2)} }
    .wk-tray div { left: 50%; bottom: 0; width: ${q('var(--w)')}; margin-left: ${q('var(--w) / -2')}; visibility: hidden; }
    .wk-tray::before { content: ''; position: absolute; inset: var(--q) var(--q) auto; height: ${q(4)}; background: ${mint}; }
    .wk-slot { right: ${q(16)}; bottom: ${q(9)}; width: ${q(40)}; display: grid; gap: ${q(3)}; justify-items: center; font-size: ${q(7)}; font-weight: 500; white-space: nowrap; }
    .wk-slot::before { content: ''; width: ${q(14)}; height: ${q(7)}; background: linear-gradient(90deg, transparent ${q(6)}, ${p.ink} 0 ${q(8)}, transparent 0) 0 ${q(2)} / 100% ${q(3)} no-repeat, ${p.bg}; box-shadow: 0 0 0 var(--q) ${p.ink}; }

    ${COLUMNS.map((c, i) => `&:has(#wk-col-${i}:checked) { .wk-claw { --c: ${c}; } .wk-prev:nth-of-type(${i}), .wk-next:nth-of-type(${i + 5}) { visibility: visible; } }`).join('\n    ')}
    &:has(#wk-grab:checked) {
      .wk-hit { display: none; }
      .wk-prize { pointer-events: none; }
      .wk-claw { transform: translateX(${q(`${CHUTE} - var(--c)`)}); animation: wk-claw-go ${T}ms; }
      .wk-claw svg { animation: wk-open ${T}ms; }
      .wk-claw svg + svg { animation-name: wk-shut; }
      .wk-top b { visibility: hidden; }
      .wk-top .wk-steady { animation: wk-during ${T}ms; }
      .wk-grab span { visibility: hidden; }
      .wk-grab span + span { visibility: visible; animation: wk-after ${T}ms; }
      ${COLUMNS.map((_, i) => `&:has(#wk-col-${i}:checked) { .wk-prize:nth-of-type(${i + 1}) { visibility: hidden; animation: wk-prize-go ${T}ms; } .wk-tray div:nth-child(${i + 1}) { visibility: visible; animation: wk-after ${T}ms, wk-land 360ms ${T}ms steps(5) backwards; } .wk-got:nth-of-type(${i + 3}) { visibility: visible; animation: wk-after ${T}ms; } }`).join('\n      ')}
    }
    @media (max-width: 80rem) { --q: 4px; min-height: 0; .wk-stage { padding-bottom: 1.5rem; } }
    @media (max-width: 62rem) {
      .wk-stage { grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 2.5rem; }
      .wk-copy { justify-self: start; padding: 1rem 0 0; }
      .wk-machine { margin: 0; }
    }
    @media (max-width: 34rem) { --q: min(3px, 0.77vw); .wk-slot { font-size: ${q(8)}; } }
    @media (prefers-reduced-motion: reduce) { *, *::before { animation: none !important; transition: none !important; } }`;
  },
  after: `@keyframes wk-blink { 50% { transform: scaleY(-1); } }
@keyframes wk-claw-go { 0%, 5% { transform: none; animation-timing-function: steps(14); } 32% { transform: translateY(calc(var(--q) * ${DROP})); } 42% { transform: translateY(calc(var(--q) * ${DROP})); animation-timing-function: steps(14); } 64% { transform: none; } 67% { transform: none; animation-timing-function: steps(12); } 84%, 100% { transform: translateX(calc(var(--q) * (${CHUTE} - var(--c)))); } }
@keyframes wk-prize-go { 0% { visibility: visible; } 42% { transform: none; animation-timing-function: steps(14); } 64% { transform: translateY(calc(var(--q) * -${DROP})); } 67% { transform: translateY(calc(var(--q) * -${DROP})); animation-timing-function: steps(12); } 84%, 88% { transform: translate(calc(var(--q) * (${CHUTE} - var(--c))), calc(var(--q) * -${DROP})); animation-timing-function: steps(9); } 99% { visibility: visible; } 100% { visibility: visible; transform: translate(calc(var(--q) * (${CHUTE} - var(--c))), calc(var(--q) * 26)); } }
@keyframes wk-open { 0% { visibility: visible; } 36% { visibility: hidden; } 87% { visibility: hidden; } 88%, 100% { visibility: visible; } }
@keyframes wk-shut { 0%, 35% { visibility: hidden; } 36%, 87% { visibility: visible; } 88%, 100% { visibility: hidden; } }
@keyframes wk-during { 0%, 99% { visibility: visible; } 100% { visibility: hidden; } }
@keyframes wk-after { 0%, 99% { visibility: hidden; } 100% { visibility: visible; } }
@keyframes wk-land { from { transform: translateY(-100%); } }`,
  html: ({ p, art, cast, style }) => {
    const mint = tone(p);
    const wide = (id: string, tall = 24, most = 20) => +Math.min(most, tall * shapeOf(id, style)).toFixed(1);
    const bit = (map: string) => {
      const [, w, h] = [0, map.trim().split('\n')[0].trim().length, map.trim().split('\n').length];
      return `<svg viewBox="0 0 ${w} ${h}">${pixels(map, 'o') && `<path fill="${p.bg}" d="${pixels(map, 'o')}"/>`}${pixels(map, 'a') && `<path fill="${mint}" d="${pixels(map, 'a')}"/>`}<path fill="${p.ink}" d="${pixels(map, '#')}"/></svg>`;
    };
    const prizes = COLUMNS.map((_, i) => twice(art(i), `wk-prize-${i}`));
    const name = (i: number) => nameOf(cast[i]).toLowerCase();
    return `
    <section class="wk-hero-pile">
      ${nav('Bitwise', ['Work', 'Services', 'Pricing', 'Questions'], 'Say hello')}
      <div class="wk-stage">
        <div class="wk-copy">
          <h1>One small studio for every pixel you need.</h1>
          <p>Brand, product and web design on a single monthly plan. Send a request on Monday, see it on Wednesday.</p>
          ${actions('Start a project', 'See the work')}
        </div>
        <div class="wk-machine">
          <i class="wk-shade"></i><i class="wk-foot"></i><i class="wk-foot"></i><i class="wk-body"></i>
          ${COLUMNS.map((_, i) => `<input class="wk-in" type="radio" name="wk-col" id="wk-col-${i}"${i === 1 ? ' checked' : ''} aria-label="The ${name(i)}">`).join('')}
          <input class="wk-in" type="checkbox" id="wk-grab" aria-label="Grab it">
          <div class="wk-top"><b class="wk-ready">Pick a prize</b><b class="wk-steady">Steady now</b>${COLUMNS.map((_, i) => `<b class="wk-got">Got the ${name(i)}</b>`).join('')}</div>
          <div class="wk-glass">
            <i class="wk-rail"></i>
            <svg class="wk-shine" viewBox="0 0 40 52" aria-hidden="true"><path fill="${p.bg}" d="${Array.from({ length: 26 }, (_, i) => `M${33 - i} ${i * 2}h5v2h-5zM${27 - i} ${i * 2}h2v2h-2z`).join('')}"/></svg>
            ${BEHIND.map(([x, y, w], i) => `<div class="wk-back" style="--x:${x};--y:${y};--w:${Math.min(w, wide(cast[i + 5], 22))}">${art(i + 5)}</div>`).join('')}
            ${COLUMNS.map((c, i) => `<label class="wk-prize" for="wk-col-${i}" style="--c:${c};--w:${wide(cast[i])}">${prizes[i][0]}</label>`).join('')}
            <div class="wk-chute">${bit(ARROW)}</div>
            <div class="wk-claw">${bit(OPEN)}${bit(SHUT)}</div>
          </div>
          <div class="wk-deck">
            ${COLUMNS.slice(0, 4).map((_, i) => `<label class="wk-hit wk-prev" for="wk-col-${i}"></label>`).join('')}${COLUMNS.slice(1).map((_, i) => `<label class="wk-hit wk-next" for="wk-col-${i + 1}"></label>`).join('')}
            <div class="wk-key wk-left">${bit(ARROW)}</div>
            <div class="wk-stick">${bit(STICK)}${bit(LEAN)}${bit(LEAN)}</div>
            <div class="wk-key wk-right">${bit(ARROW)}</div>
            <label class="wk-grab" for="wk-grab"><span>Grab</span><span>Again</span></label>
          </div>
          <div class="wk-tray" aria-hidden="true">${COLUMNS.map((_, i) => `<div style="--w:${wide(cast[i], 14, 30)}">${prizes[i][1]}</div>`).join('')}</div>
          <div class="wk-slot">Free play</div>
        </div>
      </div>
    </section>`;
  },
});
