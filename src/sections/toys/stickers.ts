import { actions, add, btnCss, hiddenInputs, mix, nameOf, nav, navCss, on, shapeOf } from '../kit.ts';
import { twice } from '../fine/parts.ts';

// A sheet of stickers to peel. The corner that comes up is real folding: the front is cut along a line,
// and the blank back is mirrored over that same line.

type Spot = [x: number, y: number, turn: number, size: number];
/** All places are the middle of a sticker, in parts of a table 100 wide. First where the sheet lies, then where each one lands. */
const desk = {
  sheet: [59, 2], size: 10.9, home: (i: number) => [6.7 + (i % 3) * 11.3, 13 + Math.floor(i / 3) * 11.8],
  land: [[48.4, 28.6, -9, 1.5], [7.6, 34.6, -16, 0.82], [33.9, 4.6, 7, 0.78], [53.4, 17, 11, 1.02], [9.6, 21, -6, 0.8], [30, 34.4, 12, 0.8], [34.6, 22.6, 26, 0.7], [55.6, 6, 12, 0.92]] as Spot[],
};
const phone = {
  sheet: [5, 49.7], size: 19, home: (i: number) => [12.6 + (i % 4) * 21.6, 27.4 + Math.floor(i / 4) * 21.4],
  land: [[77, 35, -9, 1.3], [9, 45.6, -16, 0.66], [49.5, 1.6, 7, 0.64], [80, 18, 11, 0.86], [9.6, 24.2, -6, 0.68], [40, 45.6, 12, 0.66], [47, 28.4, 26, 0.6], [86, 4, 12, 0.8]] as Spot[],
};
const n = (v: number) => +v.toFixed(2);
const places = ({ sheet, home, land }: typeof desk | typeof phone) => land.map(([x, y, turn, size], i) => {
  const [hx, hy] = home(i);
  return `.wk-gap:nth-of-type(${i + 1}), .wk-sticker:nth-of-type(${i + 1}) { --x: ${n(hx)}; --y: ${n(hy)}; --to-x: ${n(x - sheet[0] - hx)}; --to-y: ${n(y - sheet[1] - hy)}; --turn: ${turn}deg; --big: ${size}; }`;
}).join('\n    ');
/** The fold runs where x + y = k: everything beyond it is turned over. */
const front = (k: number) => `polygon(0 0, 100% 0, 100% ${k - 100}%, ${k - 100}% 100%, 0 100%)`;
const back = (k: number) => `clip-path: polygon(100% ${k - 100}%, 100% 100%, ${k - 100}% 100%); transform: translate(${k}%, ${k}%) matrix(0, -1, -1, 0, 0, 0);`;

add({
  id: 'hero-stickers', kind: 'Heroes', name: 'Stickers to peel', tags: 'event festival kids school sticker sheet peel playful', height: 860, fonts: ['bagel'], toy: true,
  palette: { bg: '#3557ff', ink: '#ffffff', accent: '#ffe04a', soft: '#ffffff' }, style: 'sticker', cast: ['monster', 'bulb', 'frog', 'astronaut', 'donut', 'octopus', 'pencil', 'fox'],
  css: ({ p }) => `${navCss}${btnCss()}${hiddenInputs()}
    --line: color-mix(in srgb, var(--ink) 8%, transparent);
    background: radial-gradient(60rem 40rem at 78% 40%, rgb(255 255 255 / 0.22), transparent 70%), ${['0deg', '90deg'].map((a) => `repeating-linear-gradient(${a}, var(--line) 0 2px, transparent 2px 10rem), repeating-linear-gradient(${a}, var(--line) 0 1px, transparent 1px 2rem)`).join(', ')}, var(--bg);
    .wk-main { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (hover: hover) { .wk-main:hover { background: ${mix(p.accent, '#ffffff', 0.25)}; } .wk-btn:not(.wk-main):hover { background: var(--ink); color: var(--bg); } }
    .wk-room { container-type: inline-size; }
    .wk-table { --u: min(1cqw, 1rem); position: relative; display: grid; grid-template: 'title sheet' auto 'words sheet' 1fr / calc(var(--u) * 53) calc(var(--u) * 36); width: calc(var(--u) * 100); min-height: 47.5rem; margin: 0 auto; padding: calc(var(--u) * 2) calc(var(--u) * 5) calc(var(--u) * 5) calc(var(--u) * 6); }
    h1 { grid-area: title; margin-top: calc(var(--u) * 1.4); font: 400 calc(var(--u) * 10.6)/0.9 'Bagel Fat One', sans-serif; letter-spacing: -0.03em; text-wrap: wrap; }
    .wk-words { grid-area: words; display: grid; align-content: start; justify-items: start; gap: 1.75rem; margin-top: calc(var(--u) * 5.6); }
    .wk-words p { max-width: 46ch; font-size: 1.25rem; }
    .wk-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }

    .wk-sheet { grid-area: sheet; position: relative; z-index: 2; height: calc(var(--u) * 43.4); border-radius: calc(var(--u) * 1.6); counter-reset: stuck; color: #17131f; rotate: 2.5deg; transform-origin: 0 0;
      background: linear-gradient(112deg, rgb(255 255 255 / 0) 30%, #ffffff 38% 46%, rgb(255 255 255 / 0) 54%), linear-gradient(#f4f6fb, #e6eaf4); box-shadow: 0 0 0 1px rgb(255 255 255 / 0.7), 0.3rem 0.4rem 0 -0.1rem rgb(0 0 0 / 0.12), 0 2.5rem 3.5rem -1rem rgb(0 0 0 / 0.45); }
    .wk-head { position: absolute; inset: 0 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 1rem; height: calc(var(--u) * 6.4); padding: 0 calc(var(--u) * 1.8); border-radius: calc(var(--u) * 1.6) calc(var(--u) * 1.6) 0 0; background: var(--accent); color: ${on(p.accent)}; line-height: 1.2; }
    .wk-head p { font-weight: 600; font-size: 1.05rem; }
    .wk-head::before { content: ''; position: absolute; left: calc(50% - 2.4rem); top: calc(50% - 0.55rem); width: 4.8rem; height: 1.1rem; border-radius: 1rem; background: radial-gradient(circle at 50% 50%, ${mix(p.bg, '#000000', 0.3)}, ${mix(p.bg, '#000000', 0.3)}); box-shadow: inset 0 0.2rem 0.25rem rgb(0 0 0 / 0.45); }
    .wk-head button { padding: 0.6rem 0; border: 0; background: none; color: inherit; font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
    .wk-gap, .wk-sticker { position: absolute; left: calc(var(--u) * var(--x)); top: calc(var(--u) * var(--y)); width: calc(var(--u) * var(--size)); aspect-ratio: 1; margin: calc(var(--u) * var(--size) / -2); }
    .wk-table { --size: ${desk.size}; }
    ${places(desk)}
    .wk-gap { display: grid; place-items: center; filter: brightness(0) opacity(0.1); }
    .wk-gap svg, .wk-front svg, .wk-fold svg { width: var(--w); overflow: visible; }

    .wk-sticker { cursor: pointer; transition: translate 620ms cubic-bezier(0.32, 1.12, 0.4, 1), rotate 620ms cubic-bezier(0.34, 1.4, 0.64, 1), scale 620ms cubic-bezier(0.34, 1.4, 0.64, 1); -webkit-tap-highlight-color: transparent; }
    .wk-sticker > span { position: absolute; inset: 0; animation: wk-back 520ms cubic-bezier(0.23, 1, 0.32, 1) backwards; }
    .wk-front, .wk-fold { position: absolute; inset: 0; display: grid; place-items: center; transition: clip-path 340ms cubic-bezier(0.23, 1, 0.32, 1), transform 340ms cubic-bezier(0.23, 1, 0.32, 1); }
    .wk-front { clip-path: ${front(200)}; }
    .wk-fold { ${back(200)} transform-origin: 0 0; }
    .wk-fold svg { filter: brightness(0) invert(0.93); }
    .wk-lift { position: absolute; inset: 0; filter: drop-shadow(-0.15rem -0.15rem 0.2rem rgb(0 0 0 / 0.34)); }
    .wk-in:checked + .wk-sticker { z-index: 1; translate: calc(var(--u) * var(--to-x)) calc(var(--u) * var(--to-y)); rotate: calc(var(--turn) - 2.5deg); scale: var(--big); }
    .wk-in:checked + .wk-sticker > span { animation: wk-slap 620ms cubic-bezier(0.3, 0, 0.3, 1) backwards; }
    .wk-in:focus-visible + .wk-sticker { outline: 3px solid var(--ink); outline-offset: 2px; border-radius: 1rem; }
    @media (hover: hover) {
      .wk-sticker:hover .wk-front { clip-path: ${front(137)}; }
      .wk-sticker:hover .wk-fold { ${back(137)} }
    }
    .wk-sticker:active .wk-front { clip-path: ${front(118)}; }
    .wk-sticker:active .wk-fold { ${back(118)} }

    .wk-tally { position: absolute; left: calc(var(--u) * 24); top: calc(var(--u) * 32.2); width: calc(var(--u) * 10.6); text-align: center; font-weight: 600; line-height: 1.2; }
    .wk-tally::before { content: counter(stuck); display: block; font: 400 calc(var(--u) * 5.4)/1 'Bagel Fat One', sans-serif; }
    .wk-in:checked { counter-increment: stuck; }
    .wk-tally span { display: none; }
    .wk-sheet:not(:has(.wk-in:not(:checked))) .wk-tally { i { display: none; } span { display: inline; } }
    .wk-tally i { font-style: normal; }

    @media (max-width: 56rem) {
      .wk-table { --u: 1cqw; --size: ${phone.size}; grid-template: 'title' 'sheet' 'words' / minmax(0, 1fr); min-height: 0; padding: 0 calc(var(--u) * 5) 3rem; }
      h1 { margin: 0; font-size: calc(var(--u) * 15.8); }
      .wk-sheet { height: calc(var(--u) * 60.5); margin-top: calc(var(--u) * 7); rotate: none; border-radius: 1rem; }
      .wk-head { height: calc(var(--u) * 15); padding: 0 1rem; border-radius: 1rem 1rem 0 0; }
      .wk-head p { font-size: 1rem; }
      .wk-head::before { display: none; }
      .wk-tally { display: none; }
      .wk-in:checked + .wk-sticker { rotate: var(--turn); }
      ${places(phone)}
      .wk-words { margin-top: 2rem; }
    }
    @media (prefers-reduced-motion: reduce) { *, *::before { animation: none !important; transition-duration: 1ms !important; } }`,
  after: `@keyframes wk-slap { 0% { transform: rotate(0); } 45% { transform: scale(1.3) rotate(-13deg); } 78% { transform: scale(0.92); } }
@keyframes wk-back { 0% { transform: scale(1.24) rotate(8deg); } 70% { transform: scale(0.95); } }`,
  html: ({ art, cast, style }) => {
    const all = cast.map((id, i) => {
      const [first, again] = twice(art(i), `wk-peel-${i}`);
      return { id, first, again, w: `--w:${Math.round(Math.min(1, shapeOf(id, style)) * 96)}%` };
    });
    return `
    <section class="wk-hero-stickers">
      ${nav('Pocketfest', ['Programme', 'Workshops', 'Visit'], 'Tickets')}
      <div class="wk-room">
        <form class="wk-table">
          <h1>Three days of making a mess.</h1>
          <div class="wk-sheet">
            <div class="wk-head"><p>Peel one off.<br>Stick it up there.</p><button type="reset">Start over</button></div>
            ${all.map(({ again, w }) => `<b class="wk-gap" style="${w}" aria-hidden="true">${again}</b>`).join('')}
            ${all.map(({ id, first, again, w }, i) => `<input class="wk-in" type="checkbox" id="wk-stick-${i}" aria-label="Stick the ${nameOf(id).toLowerCase()} on the headline"${[0, 4, 7].includes(i) ? ' checked' : ''}><label class="wk-sticker" for="wk-stick-${i}" style="${w}"><span><span class="wk-front">${first}</span><span class="wk-lift"><span class="wk-fold">${again}</span></span></span></label>`).join('\n            ')}
            <p class="wk-tally"><i>stuck so far</i><span>That is a proper mess</span></p>
          </div>
          <div class="wk-words">
            <p>Build a robot, print a poster, name a star. A weekend festival for curious kids and the adults they drag along.</p>
            ${actions('Book tickets', 'See the programme')}
          </div>
        </form>
      </div>
    </section>`;
  },
});
