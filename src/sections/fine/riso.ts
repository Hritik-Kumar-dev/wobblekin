import { add } from '../kit.ts';
import { bar, base, button, grain, menu, on } from './parts.ts';

// A gig poster in two inks: the live bird is separated into both, screened, and printed over the title.

/** Rows of dots that shrink upwards. A row is one dashed line, so a whole screen costs a few hundred letters. */
const screen = (rows: number, pitch: number, most: number) => Array.from({ length: rows }, (_, i) => `<path d="M${i % 2 ? pitch / 2 : 0} ${((rows - i) * pitch) / 2}H1010" stroke-width="${(most * (1 - i / rows) ** 0.8).toFixed(1)}"/>`).join('');
const NIGHTS = [['Friday 4', 'Ash Parade', 'Nils Varg Brass', 'The Low Tide'], ['Saturday 5', 'Kiln', 'Mother of Sparks', 'Okoro Six'], ['Sunday 6', 'Salt Choir', 'Harbour Fire', 'Everyone, at once']];

add({
  id: 'hero-riso', kind: 'Heroes', fine: true, name: 'Two-ink poster with a phoenix', tags: 'festival music event gig poster risograph riso halftone print phoenix 3d webgl creature art culture interactive', height: 900, fonts: ['dela'], body: 'geist',
  palette: { bg: '#eceef0', ink: '#1b3fd6', accent: '#ff4f5a', soft: '#d5dae2' },
  creature: { id: 'phoenix', options: "{ print: 'dots', backdrop: false, ...(canvas.clientWidth > 900 ? { zoom: 1.12, shift: [0.02, -0.03], gap: 5 } : { zoom: 1.15, shift: [0, 0.06], gap: 4 }), ready: () => canvas.animate({ opacity: [0, 1] }, 900) }" },
  css: ({ p, dark }) => `${base(p)}${button('var(--accent)', on(p.accent, dark ? p.bg : '#17131f'))}${bar}
    --side: clamp(1.25rem, 5.5vw, 7rem);
    display: grid; grid-template-rows: auto 1fr auto; height: 56.25rem;
    &::after { content: ''; position: absolute; z-index: 3; inset: 0; ${grain(0.35)} }
    h1 { position: absolute; left: 0; right: 0; top: 5.2rem; font: 400 23.6vw/0.86 'Dela Gothic One', 'Arial Black', sans-serif; letter-spacing: -0.055em; text-align: center; text-indent: -0.05em; white-space: nowrap; text-shadow: 0.014em -0.012em 0 color-mix(in oklab, var(--accent) 80%, transparent); }
    .wk-screen { position: absolute; left: 0; bottom: 0; width: 100%; height: 26rem; stroke: var(--ink); stroke-linecap: round; stroke-dasharray: 0 10; opacity: ${dark ? 0.35 : 0.9}; }
    canvas { position: absolute; z-index: 1; inset: 0; width: 100%; height: 100%; color: var(--ink); caret-color: var(--accent); mix-blend-mode: ${dark ? 'normal' : 'multiply'}; }
    .wk-nav, .wk-foot { z-index: 4; font-weight: 550; }
    .wk-foot { position: relative; grid-row: 3; display: grid; grid-template-columns: minmax(0, 24rem) auto; justify-content: space-between; align-items: end; gap: 2rem; padding: 0 var(--side) 2.75rem; pointer-events: none; }
    .wk-foot a { pointer-events: auto; }
    .wk-say, .wk-nights div { background: var(--bg); box-shadow: 0 0 0 0.75rem var(--bg); }
    .wk-say p { font-size: 1.375rem; font-weight: 600; line-height: 1.25; letter-spacing: -0.025em; text-wrap: balance; }
    .wk-do { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1.25rem; }
    .wk-btn { border-radius: 0; box-shadow: none; }
    .wk-nights { display: grid; grid-template-columns: repeat(3, auto); gap: 2.5rem; margin: 0; font-size: 1rem; line-height: 1.45; }
    .wk-nights dt { margin-bottom: 0.35rem; font: 400 1.125rem/1.2 'Dela Gothic One', sans-serif; letter-spacing: -0.02em; }
    .wk-nights dd { margin: 0; }
    @media (max-width: 60rem) { height: 50rem; h1 { top: 5rem; } .wk-screen { height: 18rem; } .wk-foot { grid-template-columns: minmax(0, 1fr); padding-bottom: 1.75rem; } .wk-nights { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; font-size: 0.8125rem; } .wk-nights dt { font-size: 0.875rem; } }`,
  html: () => `
    <section class="wk-hero-riso">
      <svg class="wk-screen" viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g transform="matrix(1 0 0 -1 0 300)">${screen(44, 10, 9.2).replace(/ (\d+(?:\.\d)?)H/g, (_, y) => ` ${(220 - +y).toFixed(0)}H`)}</g></svg>
      <h1>Cinder</h1>
      <canvas role="img" aria-label="A phoenix printed in two inks. It follows the pointer and bursts into flame when clicked."></canvas>
      ${menu('bolt', 'Cinder 2027', ['Line-up', 'Getting here', 'Camping', 'Volunteer'], 'Your tickets')}
      <div class="wk-foot">
        <div class="wk-say">
          <p>Three nights of brass and fire on Ystad harbour, 4 to 6 September</p>
          <div class="wk-do"><a class="wk-btn" href="#">Buy a three-night ticket</a><a class="wk-btn wk-soft" href="#">Single nights</a></div>
        </div>
        <dl class="wk-nights">${NIGHTS.map(([day, ...acts]) => `<div><dt>${day}</dt>${acts.map((a) => `<dd>${a}</dd>`).join('')}</div>`).join('')}</dl>
      </div>
    </section>`,
});
