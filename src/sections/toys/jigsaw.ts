import { add, contrast, hiddenInputs, isWide, mix, shapeOf } from '../kit.ts';
import { pairCss, placed } from './parts.ts';

// Everything in one calm place, once the pieces are back in the box lid. Press a loose piece and it goes
// home by itself, or tidy up in one go.

const COLS = 5;
const ROWS = 4;
const CELL = 200;
type Pt = [number, number];
/** The edge of a piece from one corner to the next, with its knob. `out` says which way the knob points. */
const edge = ([ax, ay]: Pt, [bx, by]: Pt, out: number, slip: number) => {
  const at = (t: number, k: number): Pt => [ax + (bx - ax) * t + (ay - by) * k * out, ay + (by - ay) * t + (bx - ax) * k * out];
  const p = (list: [number, number][]) => list.map(([t, k]) => at(t + slip, k).map(Math.round).join(' ')).join(' ');
  return `C${p([[0.3 - slip, -0.03], [0.48, -0.05], [0.41, 0.08]])}C${p([[0.32, 0.25], [0.68, 0.25], [0.59, 0.08]])}C${p([[0.52, -0.05], [0.7 - slip, -0.03]])} ${bx} ${by}`;
};
/** Which way each knob points, and a little off the middle so that no two pieces are the same. */
const knob = (i: number) => ((i * 7 + (i >> 2) * 3) % 5 < 2 ? 1 : -1);
const slip = (i: number) => (((i * 37) % 11) - 5) / 100;
const PIECES = Array.from({ length: ROWS * COLS }, (_, i) => {
  const [c, r] = [i % COLS, Math.floor(i / COLS)];
  const [x, y] = [c * CELL, r * CELL];
  const [a, b, d, e]: Pt[] = [[x, y], [x + CELL, y], [x + CELL, y + CELL], [x, y + CELL]];
  const line = ([px, py]: Pt) => `L${px} ${py}`;
  const [up, right, down, left] = [40 + (r - 1) * COLS + c, r * COLS + c, 40 + r * COLS + c, r * COLS + c - 1];
  return {
    x, y,
    d: `M${a.join(' ')}${r ? edge(a, b, knob(up), slip(up)) : line(b)}${c < COLS - 1 ? edge(b, d, knob(right), slip(right)) : line(d)}${r < ROWS - 1 ? edge(d, e, -knob(down), -slip(down)) : line(e)}${c ? edge(e, a, -knob(left), -slip(left)) : line(a)}z`,
  };
});
/** Pieces on the loose: which, how far from home in shares of the picture's width, how far round. The second pair is for phones. */
const LOOSE: [piece: number, x: number, y: number, turn: number, px: number, py: number][] = [
  [3, 0.34, -0.12, 38, 0.02, -0.29], [7, -0.44, 0.02, -64, -0.18, 0.62], [9, 0.36, 0.57, 24, 0.02, 0.5], [11, -0.36, 0.2, 52, -0.04, 0.46], [14, 0.93, 0.33, -34, -0.2, 0.34], [16, -0.3, 0.1, -28, 0.2, 0.2], [18, 0.24, 0.13, 70, 0.08, 0.19], [5, -0.12, -0.3, 22, 0.14, -0.46],
];

add({
  id: 'feature-spot', kind: 'Features', name: 'Jigsaw', tags: 'text image row about simple puzzle jigsaw pieces tidy calm', height: 780, fonts: ['familjen'], toy: true,
  palette: { bg: '#8ecbf2', ink: '#0d2540', accent: '#0d2540', soft: '#ffd166' }, style: 'flat', cast: ['capybara'],
  css: ({ p }) => `${pairCss(p, '12px')}${hiddenInputs()}
    position: relative; box-sizing: border-box; overflow: hidden; display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); align-items: center; gap: clamp(3rem, 9vw, 9rem); min-height: 48.75rem; padding: 5rem clamp(1.25rem, 6vw, 5.5rem); background: linear-gradient(140deg, ${mix(p.bg, '#ffffff', 0.16)}, ${p.bg} 50%, ${mix(p.bg, '#000000', 0.1)}); color: ${p.ink}; counter-reset: left ${LOOSE.length}; isolation: isolate;
    .wk-puzzle { position: relative; container-type: inline-size; aspect-ratio: ${COLS} / ${ROWS}; border-radius: 0.5cqw; background: ${mix(p.bg, '#000000', 0.07)}; box-shadow: inset 0 0 0 2px ${mix(p.bg, '#000000', 0.12)}, inset 0.4cqw 0.5cqw 1.2cqw rgb(0 0 0 / 0.14); }
    .wk-piece { position: absolute; width: ${100 / COLS}%; height: ${100 / ROWS}%; filter: drop-shadow(0 1px 1px rgb(0 10 30 / 0.28)); transition: transform 760ms cubic-bezier(0.3, 1.15, 0.4, 1), filter 760ms; -webkit-tap-highlight-color: transparent; }
    .wk-piece svg { display: block; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
    .wk-loose { z-index: 1; cursor: pointer; transform: translate(calc(var(--x) * 1cqw), calc(var(--y) * 1cqw)) rotate(var(--turn)); filter: drop-shadow(0.7cqw 1.1cqw 0.9cqw rgb(0 10 30 / 0.34)); }
    @media (hover: hover) { .wk-loose:hover { transform: translate(calc(var(--x) * 1cqw), calc(var(--y) * 1cqw - 1.2cqw)) rotate(calc(var(--turn) * 0.72)); filter: drop-shadow(1cqw 2.2cqw 1.4cqw rgb(0 10 30 / 0.3)); transition-duration: 260ms; } }
    ${LOOSE.map(([k], i) => `&:has(#wk-home-${i}:checked) .wk-piece:nth-of-type(${k + 1})`).join(', ')}, &:has(#wk-tidy:checked) .wk-loose { transform: none; filter: drop-shadow(0 1px 1px rgb(0 10 30 / 0.28)); transition-duration: 760ms; }
    ${LOOSE.map(([k], i) => `&:has(#wk-tidy:checked) .wk-piece:nth-of-type(${k + 1}) { transition-delay: ${i * 70}ms; }`).join(' ')}
    ${LOOSE.map(([k], i) => `&:has(#wk-home-${i}:focus-visible) .wk-piece:nth-of-type(${k + 1}) svg`).join(', ')} { outline: 3px dashed ${p.ink}; }
    .wk-shine { position: absolute; z-index: 2; inset: 0; pointer-events: none; background: linear-gradient(112deg, transparent 42%, rgb(255 255 255 / 0.7) 50%, transparent 58%) 160% 0 / 300% 100% no-repeat; }
    &:has(#wk-tidy:checked) .wk-shine, &${LOOSE.map((_, i) => `:has(#wk-home-${i}:checked)`).join('')} .wk-shine { background-position: -60% 0; transition: background-position 900ms 1100ms ease-in-out; }

    .wk-copy { position: relative; z-index: 3; display: grid; justify-items: start; gap: 1.5rem; }
    h2 { font: 700 clamp(2.9rem, 5vw, 4.9rem)/0.98 'Familjen Grotesk', sans-serif; letter-spacing: -0.04em; text-wrap: balance; }
    .wk-copy p { max-width: 34ch; font-size: 1.25rem; }
    .wk-tidy { background: ${mix(p.bg, '#ffffff', 0.2)}; }
    .wk-tidy span + span { display: none; }
    &:has(#wk-tidy:checked) .wk-tidy { span { display: none; } span + span { display: inline; } }
    &:has(#wk-tidy:focus-visible) .wk-tidy { outline: 3px solid ${p.ink}; outline-offset: 3px; }
    .wk-in[id^="wk-home"]:checked { counter-increment: left -1; }
    .wk-left { font-weight: 700; }
    .wk-left b::after { content: counter(left); }
    .wk-left i { display: none; font-style: normal; }
    &:has(#wk-tidy:checked) .wk-left, &${LOOSE.map((_, i) => `:has(#wk-home-${i}:checked)`).join('')} .wk-left { b { display: none; } i { display: inline; } }
    @media (max-width: 62rem) {
      grid-template-columns: minmax(0, 1fr); min-height: 0; gap: 0; padding-top: 4rem; padding-bottom: 62cqw;
      .wk-copy { order: -1; margin-bottom: 31vw; }
      .wk-loose { transform: translate(calc(var(--px) * 1cqw), calc(var(--py) * 1cqw)) rotate(var(--turn)); }
    }
    @media (prefers-reduced-motion: reduce) { * { transition-duration: 1ms !important; transition-delay: 0s !important; } }`,
  html: ({ p, art, cast, style }) => {
    const [W, H] = [COLS * CELL, ROWS * CELL];
    const s = shapeOf(cast[0], style);
    const wide = isWide(cast[0]);
    const w = wide ? W : Math.min(620, 560 * s);
    const sun = p.soft;
    const hill = (t: number) => mix(p.bg, contrast(p.accent, p.bg) > 1.6 ? p.accent : p.ink, t);
    const picture = `<rect width="${W}" height="${H}" fill="${mix(sun, '#ffffff', 0.36)}"/><circle cx="700" cy="250" r="330" fill="${mix(sun, '#ffffff', 0.12)}"/><circle cx="700" cy="250" r="215" fill="${sun}"/><path fill="${hill(0.16)}" d="M0 470q160-150 330-70t330-20 340-30v450H0z"/><path fill="${hill(0.34)}" d="M0 600q190-120 420-40t580-70v310H0z"/><path fill="${hill(0.54)}" d="M0 690q260-60 500-20t500-30v160H0z"/><path fill="none" stroke="${mix(sun, '#ffffff', 0.6)}" stroke-width="9" stroke-linecap="round" d="M90 150q34-26 68 0t68 0M150 215q34-26 68 0t68 0M842 132q26-20 52 0t52 0"/>${placed(art(0), (W - w) / 2, wide ? H - w / s : H - 70 - w / s, w, w / s)}`;
    const loose = new Map(LOOSE.map((l, i) => [l[0], [...l, i]]));
    return `
    <section class="wk-feature-spot">
      ${LOOSE.map((_, i) => `<input class="wk-in" type="checkbox" id="wk-home-${i}" aria-label="Loose piece ${i + 1}">`).join('')}
      <input class="wk-in" type="checkbox" id="wk-tidy" aria-label="Tidy up">
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="wk-lid">${picture}</g>${PIECES.map(({ d }, i) => `<path id="wk-cut-${i}" d="${d}"/><clipPath id="wk-clip-${i}"><use href="#wk-cut-${i}"/></clipPath>`).join('')}</defs></svg>
      <div class="wk-puzzle">
        ${PIECES.map(({ x, y }, i) => {
          const l = loose.get(i);
          const drawing = `<svg viewBox="${x} ${y} ${CELL} ${CELL}" aria-hidden="true"><g clip-path="url(#wk-clip-${i})"><use href="#wk-lid"/><use href="#wk-cut-${i}" fill="none" stroke="#ffffff" stroke-opacity=".6" stroke-width="7" transform="translate(2 2.5)"/><use href="#wk-cut-${i}" fill="none" stroke="#001428" stroke-opacity=".34" stroke-width="6" transform="translate(-1.5 -2)"/></g></svg>`;
          const at = `left:${(x / W) * 100}%;top:${(y / H) * 100}%`;
          return l ? `<label class="wk-piece wk-loose" for="wk-home-${l[6]}" style="${at};--x:${l[1] * 100};--y:${l[2] * 100};--px:${l[4] * 100};--py:${l[5] * 100};--turn:${l[3]}deg">${drawing}</label>` : `<label class="wk-piece" style="${at}">${drawing}</label>`;
        }).join('\n        ')}
        <i class="wk-shine"></i>
      </div>
      <div class="wk-copy">
        <h2>Everything in one calm place</h2>
        <p>Notes, files and decisions stay together, so nobody has to ask where the latest version is.</p>
        <div class="wk-actions"><a class="wk-btn wk-main" href="#">See how it works</a><label class="wk-btn wk-tidy" for="wk-tidy"><span>Tidy up</span><span>Tip it out again</span></label></div>
        <p class="wk-left"><b>Loose pieces: </b><i>All there. Lovely.</i></p>
      </div>
    </section>`;
  },
});
