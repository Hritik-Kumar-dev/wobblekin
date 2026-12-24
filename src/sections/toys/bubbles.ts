import { actions, add, isWide, mix, on } from '../kit.ts';
import { pairCss, spring } from './parts.ts';

// Nothing to do, so here is some bubble wrap. Every bubble pops, and the last one sets the drawing free.

const ROWS = [7, 6, 7, 6, 7];
const COUNT = ROWS.reduce((a, b) => a + b);
const data = (svg: string) => `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E').replace(/#/g, '%23').replace(/"/g, "'").replace(/ /g, '%20')}")`;
/** What is left of a bubble: film that has slumped into folds, lit from the top left. */
const FOLDS = 'M13 29C17 17 31 11 42 16c8 4 11 12 8 20M22 47c8 6 20 5 26-3M21 35c5-7 12-6 14 0 2 7 9 6 12 0M35 35c-1 5-5 8-10 8';
const creases = data(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round"><path d="M13 29C17 17 31 11 42 16c8 4 11 12 8 20-3 9-15 16-26 13-9-3-14-11-11-20z" fill="#fff" fill-opacity=".16"/><path d="${FOLDS}" stroke="#0a1e50" stroke-opacity=".3" stroke-width="2.4" transform="translate(1.300 1.900)"/><path d="${FOLDS}" stroke="#fff" stroke-opacity=".85" stroke-width="2.2"/></svg>`);

add({
  id: 'empty-state', kind: 'Page moments', name: 'Bubble wrap', tags: 'empty inbox zero nothing dashboard onboarding bubble wrap pop fidget', height: 792, fonts: ['familjen'], toy: true,
  palette: { bg: '#ffffff', ink: '#14203f', accent: '#1f6bff', soft: '#e6f1ff' }, style: 'flat', cast: ['sleepy-cat'],
  css: ({ p, cast }) => {
    const all = '.wk-box:not(:has([type="checkbox"]:not(:checked)))';
    const b = (n: number) => `calc(var(--b) * ${n})`;
    return `${pairCss(p, '12px')}
    padding: clamp(0.75rem, 2vw, 1.75rem);
    .wk-box { --b: clamp(2.7rem, (100vw - 4.4rem) / 7.5, 4.7rem); display: grid; justify-items: center; align-content: center; gap: 0.9rem; min-height: 46rem; padding: 2.5rem 1rem; border-radius: 28px; background: var(--soft); color: ${on(p.soft)}; text-align: center; }
    .wk-parcel { position: relative; display: grid; place-items: center; width: ${b(7.5)}; height: ${b(5.05)}; margin-bottom: 3.6rem; border-radius: 22px; background: radial-gradient(80% 90% at 40% 20%, ${mix(p.accent, '#ffffff', 0.26)}, ${p.accent}); box-shadow: 0 1.6rem 2.2rem -1rem ${mix(p.accent, '#000020', 0.5)}; }
    .wk-art { width: ${isWide(cast[0]) ? '92%' : '66%'}; height: 82%; }
    .wk-art svg { width: 100%; height: 100%; }
    ${all} .wk-art { animation: wk-free 900ms 700ms ${spring(4, 1.8, 24)}; }

    .wk-film { position: absolute; inset: ${b(-0.16)}; display: grid; align-content: center; justify-items: center; background: linear-gradient(115deg, transparent 12%, rgb(255 255 255 / 0.26) 17% 24%, transparent 29% 52%, rgb(255 255 255 / 0.18) 57% 60%, transparent 64%), rgb(214 234 255 / 0.17); box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 0.55); clip-path: polygon(${Array.from({ length: 25 }, (_, i) => `${((i / 24) * 100).toFixed(1)}% ${i % 2 ? '0' : '7px'}`).join(', ')}, ${Array.from({ length: 25 }, (_, i) => `${(100 - (i / 24) * 100).toFixed(1)}% ${i % 2 ? '100%' : 'calc(100% - 7px)'}`).join(', ')}); transform-origin: 50% 0; transition: transform 700ms cubic-bezier(0.2, 1.1, 0.4, 1), opacity 300ms; }
    ${all} .wk-film { opacity: 0; transform: translate(9rem, 34rem) rotate(28deg); transition: transform 1100ms 420ms cubic-bezier(0.55, 0, 0.9, 0.5), opacity 200ms 1320ms; pointer-events: none; }
    .wk-film div { display: flex; height: ${b(0.93)}; }
    .wk-film label { position: relative; display: block; width: ${b(1.04)}; height: ${b(1.04)}; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .wk-film input { position: absolute; opacity: 0; pointer-events: none; }
    .wk-film i { position: absolute; inset: 5%; border-radius: 50%; background: radial-gradient(circle at 32% 26%, #ffffff 0 5%, rgb(255 255 255 / 0.85) 9%, rgb(255 255 255 / 0.16) 22%, transparent 32%), radial-gradient(circle at 70% 78%, rgb(255 255 255 / 0.7) 0 4%, rgb(255 255 255 / 0.2) 13%, transparent 25%), radial-gradient(circle at 50% 50%, rgb(255 255 255 / 0.05) 42%, rgb(255 255 255 / 0.36) 60%, rgb(255 255 255 / 0.12) 66%, rgb(8 30 90 / 0.3) 70%); box-shadow: 0 3px 5px rgb(8 30 90 / 0.3), inset 0 0 0 1px rgb(255 255 255 / 0.4); transition: scale 120ms; }
    @media (hover: hover) { .wk-film label:hover i { scale: 0.93; } }
    .wk-film label:active i { scale: 0.84; transition-duration: 40ms; }
    .wk-film :checked + i { background: ${creases} 50% 50% / 100%, radial-gradient(circle, rgb(8 30 90 / 0.15) 0 58%, rgb(255 255 255 / 0.4) 61% 66%, transparent 69%); box-shadow: none; rotate: var(--r); animation: wk-pop 240ms ease-out; }
    .wk-film i::after { content: ''; position: absolute; inset: -12%; border: 3px solid #ffffff; border-radius: 50%; opacity: 0; } .wk-film :checked + i::after { animation: wk-ring 340ms ease-out; }
    .wk-tape { position: absolute; z-index: 1; width: ${b(1.5)}; height: ${b(0.5)}; background: linear-gradient(90deg, rgb(255 255 255 / 0.3) 0 4px, transparent 4px calc(100% - 4px), rgb(255 255 255 / 0.3) calc(100% - 4px)), rgb(226 178 98 / 0.86); transition: opacity 260ms, translate 500ms; pointer-events: none; } .wk-tape:nth-of-type(1) { left: ${b(-0.66)}; top: ${b(-0.12)}; rotate: -40deg; } .wk-tape:nth-of-type(2) { right: ${b(-0.66)}; top: ${b(-0.12)}; rotate: 40deg; }
    ${all} .wk-tape { opacity: 0; translate: 0 -2rem; transition-delay: 300ms; }

    h2 { font: 700 clamp(2.1rem, 3.6vw, 3.3rem)/1 'Familjen Grotesk', sans-serif; letter-spacing: -0.04em; }
    .wk-says { display: grid; max-width: 44ch; } .wk-says span { grid-area: 1 / 1; } .wk-says span + span, ${all} .wk-says span:first-child { visibility: hidden; } ${all} .wk-says span + span { visibility: visible; }
    .wk-tally { position: absolute; top: calc(100% + 0.9rem); display: flex; align-items: center; gap: 1rem; font-weight: 600; white-space: nowrap; opacity: 0; transition: opacity 200ms; } .wk-box:has(:checked) .wk-tally { opacity: 1; }
    .wk-box { counter-reset: wk-popped; } .wk-film :checked { counter-increment: wk-popped; } .wk-tally span::before { content: counter(wk-popped); font-variant-numeric: tabular-nums; }
    .wk-tally button { min-height: 2.6rem; padding: 0 0.4rem; border: 0; background: none; color: inherit; font: inherit; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; } .wk-box:not(:has(:checked)) .wk-tally button { visibility: hidden; }
    .wk-actions { justify-content: center; margin-top: 0.5rem; }
    @media (prefers-reduced-motion: reduce) { .wk-film, .wk-art, .wk-film i, .wk-film i::after { animation: none !important; transition: none !important; } }`;
  },
  after: `@keyframes wk-pop { 0% { scale: 1.12; } 40% { scale: 0.86; } 100% { scale: 1; } }
@keyframes wk-ring { 0% { opacity: 0.9; scale: 0.7; } 100% { opacity: 0; scale: 1.35; } }
@keyframes wk-free { from { transform: scale(0.8); } to { transform: none; } }`,
  html: ({ art }) => {
    let n = 0;
    return `
    <section class="wk-empty-state">
      <form class="wk-box" action="#">
        <div class="wk-parcel">
          <div class="wk-art">${art(0)}</div>
          <div class="wk-film" aria-hidden="true">
            ${ROWS.map((k) => `<div>${Array.from({ length: k }, () => `<label style="--r:${(n++ * 47) % 360}deg"><input type="checkbox" tabindex="-1"><i></i></label>`).join('')}</div>`).join('\n            ')}
          </div>
          <i class="wk-tape"></i><i class="wk-tape"></i>
          <p class="wk-tally"><span> of ${COUNT} popped</span><button type="reset">New sheet</button></p>
        </div>
        <h2>Nothing to do right now</h2>
        <p class="wk-says"><span>New tasks land here. Add the first one, or pop a few of these.</span><span>You popped every single one. That counts as a task.</span></p>
        ${actions('Add a task')}
      </form>
    </section>`;
  },
});
