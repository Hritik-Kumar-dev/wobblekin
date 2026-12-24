import { add, contrast, hiddenInputs, mix, shapeOf } from '../kit.ts';
import type { Palette } from '../kit.ts';
import { bricks, cols, colsCss, gold } from './parts.ts';

// The last thing on the page is the sign over the door. Pull the chain and it goes out, and it turns out
// somebody was still up.

/** A sign needs the night: the darker of page and text becomes the wall, whatever is left becomes gas. */
const night = (p: Palette, dark: boolean) => {
  const [wall, words] = dark ? [p.bg, p.ink] : [p.ink, p.bg];
  const gas = [p.accent, p.soft, p.bg, '#ffffff'].filter((c, i, all) => contrast(c, wall) >= 3.4 && all.indexOf(c) === i);
  return { wall, words, one: gas[0], two: gas[1] ?? gas[0] };
};
/** Eyes in the dark: where, how big, and when they open. */
const EYES = [[14, 62, 1.1, 0.5], [33, 71, 0.7, 1.3], [57, 66, 0.9, 0.9], [71, 30, 0.75, 1.8], [90, 64, 1.25, 2.3], [46, 9, 0.6, 2.8]];

add({
  id: 'footer-night', kind: 'Footers', name: 'Neon sign', tags: 'dark night neon sign bricks lights off sleep bedtime glow', height: 800, fonts: ['bagel'], toy: true,
  palette: { bg: '#35191c', ink: '#fff1e6', accent: '#ff5fa8', soft: '#6fe3ff' }, style: 'neon', cast: ['moon', 'sleepy-cat'],
  css: ({ p, cast, style, dark }) => {
    const { wall, words, one, two } = night(p, dark);
    const tube = (c: string) => `color: transparent; -webkit-text-stroke: 0.042em ${mix(c, '#ffffff', 0.72)}; filter: drop-shadow(0 0 0.012em ${c}) drop-shadow(0 0 0.05em ${c}) drop-shadow(0 0 0.16em ${c});`;
    const dead = `color: transparent; -webkit-text-stroke: 0.042em ${mix(wall, '#c9c4d4', 0.34)}; filter: drop-shadow(0.03em 0.05em 0.02em rgb(0 0 0 / 0.7));`;
    return `${colsCss}${hiddenInputs()}
    box-sizing: border-box; display: grid; align-content: space-between; gap: 2.5rem; min-height: 50rem; padding: 4.5rem clamp(1.25rem, 6vw, 5.5rem) 1.75rem; background: ${bricks}, ${wall}; color: ${words}; isolation: isolate;
    &::before { content: ''; position: absolute; z-index: -1; inset: 0; background: linear-gradient(transparent 45%, rgb(0 0 0 / 0.6)), rgb(0 0 0 / 0.3); transition: background-color 300ms; }
    .wk-light { position: absolute; z-index: -1; inset: 0; background: radial-gradient(38% 34% at 27% 21%, ${one}, transparent), radial-gradient(34% 30% at 30% 44%, ${two}, transparent), radial-gradient(22% 34% at 74% 34%, ${two}, transparent); opacity: 0.46; mix-blend-mode: ${dark ? 'color-dodge' : 'screen'}; }
    .wk-sign { position: relative; display: flex; align-items: flex-start; justify-content: space-between; gap: 2rem; padding-right: 6.5rem; }
    h2 { font: 400 clamp(3.6rem, 10.6vw, 10.4rem)/0.98 'Bagel Fat One', sans-serif; letter-spacing: 0.015em; }
    h2 span { display: block; width: fit-content; white-space: nowrap; }
    .wk-one { ${tube(one)} }
    .wk-two { ${tube(two)} }
    h2 i { font-style: normal; animation: wk-tired 7s steps(1) infinite; }
    .wk-shapes { flex: none; display: grid; justify-items: center; gap: 0.5rem; width: clamp(9rem, 20vw, 19rem); }
    .wk-shapes div:first-child { width: ${Math.round(Math.min(62, 66 * shapeOf(cast[0], style)))}%; margin-right: 38%; }
    .wk-shapes div + div { width: 88%; }
    .wk-shapes div { transition: filter 80ms; }

    .wk-chain { position: absolute; z-index: 2; right: clamp(1.75rem, 6vw, 5.5rem); top: 0; display: grid; justify-items: center; width: 3.75rem; padding-bottom: 0.75rem; cursor: pointer; transform-origin: 50% -2rem; animation: wk-dangle 5s ease-in-out infinite alternate; -webkit-tap-highlight-color: transparent; }
    .wk-chain > span { display: grid; justify-items: center; transition: translate 420ms cubic-bezier(0.34, 1.8, 0.5, 1); }
    .wk-chain:active > span { translate: 0 1.4rem; transition-duration: 60ms; }
    .wk-chain > span::before { content: ''; width: 0.5rem; height: 19rem; margin-top: -2rem; background: radial-gradient(circle at 40% 35%, #ffffff, #c3ccd2 0.09rem, #59646b 0.2rem, transparent 0.23rem) 50% 0 / 0.5rem 0.5rem repeat-y; }
    .wk-chain > span::after { content: ''; width: 1.35rem; height: 2.3rem; border-radius: 0.5rem 0.5rem 0.75rem 0.75rem / 0.7rem 0.7rem 1.4rem 1.4rem; background: linear-gradient(rgb(0 0 0 / 0) 60%, rgb(0 0 0 / 0.4)), ${gold}; box-shadow: 0 0.6rem 0.8rem rgb(0 0 0 / 0.5); }
    .wk-in:focus-visible ~ .wk-chain { outline: 3px solid ${words}; outline-offset: 2px; border-radius: 1rem; }

    .wk-eyes { position: absolute; z-index: -1; left: var(--x); top: var(--y); display: flex; gap: 0.35rem; visibility: hidden; scale: var(--s); }
    .wk-eyes b { width: 1.3rem; height: 1.6rem; border-radius: 50%; background: radial-gradient(circle at 62% 34%, #ffffff 0 0.16rem, transparent 0.18rem), radial-gradient(circle at 50% 52%, #0b0a12 0 0.42rem, transparent 0.45rem), #ffe98a; }
    .wk-low { position: relative; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 2.5rem; }
    .wk-low p { max-width: 34ch; font-size: 1.2rem; }
    .wk-legal { font-size: 1rem; }

    &:has(.wk-in:checked) {
      &::before { background-color: rgb(0 0 0 / 0.62); }
      .wk-light { opacity: 0; }
      .wk-sign :is(.wk-one, .wk-two) { ${dead} }
      .wk-sign .wk-shapes div { filter: grayscale(1) brightness(0.32); }
      .wk-sign i { animation: none; }
      .wk-eyes { visibility: visible; transition: visibility 0s var(--t); }
      .wk-eyes b { animation: wk-open 5.4s var(--t) infinite backwards; }
    }
    .wk-in:not(:checked) ~ .wk-sign > * { animation: wk-strike 900ms steps(1); }
    .wk-in:not(:checked) ~ .wk-light { animation: wk-strike-wall 900ms steps(1); }
    @media (max-width: 56rem) {
      min-height: 0; padding-top: 3.5rem;
      .wk-sign { flex-direction: column; padding-right: 0; }
      h2 { font-size: min(14.4vw, 7rem); }
      .wk-shapes { grid-template-columns: 1fr 1.4fr; align-items: end; width: min(20rem, 72vw); }
      .wk-shapes div:first-child { width: 88%; margin: 0; }
      .wk-chain { right: 0.25rem; }
      .wk-chain > span::before { height: 24rem; }
      .wk-light { background: radial-gradient(90% 16% at 40% 10%, ${one}, transparent), radial-gradient(90% 14% at 40% 20%, ${two}, transparent), radial-gradient(70% 20% at 40% 42%, ${two}, transparent); }
    }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }`;
  },
  after: `@keyframes wk-tired { 0%, 61%, 63.500%, 66%, 100% { opacity: 1; } 60%, 62.500%, 64.500% { opacity: 0.24; } }
@keyframes wk-strike { 0%, 22%, 40% { opacity: 0.2; } 12%, 30% { opacity: 1; } 52% { opacity: 0.6; } 64% { opacity: 1; } }
@keyframes wk-strike-wall { 0%, 22%, 40% { opacity: 0.05; } 12%, 30% { opacity: 0.46; } 52% { opacity: 0.2; } 64% { opacity: 0.46; } }
@keyframes wk-dangle { from { transform: rotate(-1.4deg); } to { transform: rotate(1.4deg); } }
@keyframes wk-open { 0%, 46%, 52%, 100% { transform: none; } 0%, 49% { transform: scaleY(0.06); } 6% { transform: none; } }`,
  html: ({ art }) => `
    <footer class="wk-footer-night">
      <input class="wk-in" type="checkbox" id="wk-dark" aria-label="Turn off the sign">
      <label class="wk-chain" for="wk-dark"><span></span></label>
      <div class="wk-light"></div>
      <div aria-hidden="true">${EYES.map(([x, y, s, t]) => `<div class="wk-eyes" style="--x:${x}%;--y:${y}%;--s:${s};--t:${t}s"><b></b><b></b></div>`).join('')}</div>
      <div class="wk-sign">
        <h2><span class="wk-one">Goodnight,</span> <span class="wk-two">int<i>e</i>rnet.</span></h2>
        <div class="wk-shapes" aria-hidden="true"><div>${art(0)}</div><div>${art(1)}</div></div>
      </div>
      <div class="wk-low">
        <p>Lullaby plays the last twenty minutes of your day. Close the laptop, and get the light on your way out.</p>
        <nav class="wk-cols" aria-label="Footer">
          ${cols([['Lullaby', 'Sounds', 'Stories', 'For kids'], ['Help', 'Contact', 'Privacy', 'Terms']])}
        </nav>
      </div>
      <p class="wk-legal">© Lullaby. Sleep well.</p>
    </footer>`,
});
