import { add, contrast, mix, on, shapeOf } from '../kit.ts';
import type { Palette } from '../kit.ts';

// Questions and answers as the machine at the end of the pier. Press a question: the ball lights up, whoever
// sits behind the glass takes a look, and the answer comes out of the slot on a card.

const FAQ = [
  ['Can I change plans later?', 'Any time, in either direction. We work out the difference to the day.'],
  ['Who owns what I make?', 'You do. Export everything in open formats whenever you like.'],
  ['Do you offer refunds?', 'Yes. Write to us within thirty days and we will send it straight back.'],
  ['Is there a student price?', 'Half price with a school email address, for as long as you study.'],
];
/** The board behind the gold letters: the first colour of the set they show up on. */
const board = (p: Palette) => [p.accent, p.soft, p.ink, p.bg].find((c) => contrast(c, '#ffe9b0') >= 4) ?? mix(p.accent, '#1a0408', 0.6);
const gold = 'linear-gradient(100deg, #8a5a12, #ffe08a 28%, #fff6cf 42%, #d9961f 70%, #7a4c0c)';
/** Bulbs along the arch over the glass. */
const arch = (count: number, rx: number, ry: number) => Array.from({ length: count }, (_, i) => {
  const a = Math.PI * (1 - i / (count - 1));
  return `<circle cx="${(320 + Math.cos(a) * rx).toFixed(1)}" cy="${(214 - Math.sin(a) * ry).toFixed(1)}" r="8.5"/>`;
});

add({
  id: 'faq-owl', kind: 'Pricing and questions', name: 'Fortune machine', tags: 'faq questions answers help support fortune teller fair arcade card', height: 920, fonts: ['rozha'], toy: true,
  palette: { bg: '#f7c64f', ink: '#2c0f16', accent: '#b3202e', soft: '#fff3d2' }, style: 'doodle', cast: ['owl'],
  css: ({ p, cast, style, dark }) => {
    const deep = mix(p.accent, '#1a0408', 0.5);
    const size = Math.min(15, 15.6 * shapeOf(cast[0], style));
    return `
    box-sizing: border-box; display: grid; place-items: center; min-height: 57.5rem; padding: 3rem 1.25rem; isolation: isolate;
    background: radial-gradient(40rem 34rem at 40% 42%, rgb(255 255 255 / ${dark ? 0.16 : 0.5}), transparent 75%), var(--bg);
    &::before { content: ''; position: absolute; z-index: -1; left: 40%; top: 44%; width: 160rem; height: 160rem; margin: -80rem; background: repeating-conic-gradient(rgb(255 255 255 / ${dark ? 0.05 : 0.26}) 0 7.5deg, transparent 7.5deg 15deg); animation: wk-rays 120s linear infinite; }
    form { --m: min(1rem, 2.72vw); position: relative; display: grid; grid-template-columns: auto minmax(0, 27.5rem); align-items: center; }

    .wk-booth { position: relative; z-index: 2; width: calc(var(--m) * 35); filter: drop-shadow(0 2rem 1.6rem rgb(0 0 0 / 0.32)); }
    .wk-sign { position: relative; height: calc(var(--m) * 13); }
    .wk-sign > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .wk-lamps { fill: #fff3c4; stroke: rgb(255 200 80 / 0.45); stroke-width: 9; animation: wk-lamps 1.2s steps(1) infinite; }
    .wk-lamps.wk-odd { animation-delay: -0.6s; }
    h2 { position: absolute; inset: 43% 0 auto; color: #ffe9b0; font: 400 calc(var(--m) * 5)/1 'Rozha One', serif; letter-spacing: -0.01em; text-align: center; text-shadow: 0 0.04em 0 #7a4c0c, 0 0.08em 0.1em rgb(0 0 0 / 0.5); }
    .wk-case { position: relative; margin-top: calc(var(--m) * -0.6); padding: calc(var(--m) * 1.4) calc(var(--m) * 1.6) 0; border-radius: calc(var(--m) * 0.4); background: linear-gradient(90deg, rgb(0 0 0 / 0.35), transparent 7% 93%, rgb(0 0 0 / 0.35)), linear-gradient(rgb(255 255 255 / 0.14), transparent 20%), var(--accent); }
    .wk-case::before, .wk-case::after { content: ''; position: absolute; top: 0; bottom: 0; width: calc(var(--m) * 0.7); background: repeating-linear-gradient(transparent 0 calc(var(--m) * 3), rgb(0 0 0 / 0.35) calc(var(--m) * 3.05) calc(var(--m) * 3.2)), ${gold}; }
    .wk-case::before { left: calc(var(--m) * 0.35); }
    .wk-case::after { right: calc(var(--m) * 0.35); }

    .wk-glass { position: relative; height: calc(var(--m) * 22); overflow: hidden; border: calc(var(--m) * 0.55) solid; border-image: ${gold} 1; background: radial-gradient(60% 55% at 50% 62%, ${mix(p.accent, '#ffb84d', 0.35)}, ${deep} 62%, ${mix(p.accent, '#0a0205', 0.82)}); }
    .wk-seer { position: absolute; left: 50%; bottom: calc(var(--m) * 2.4); width: calc(var(--m) * ${size.toFixed(1)}); translate: -50% 0; }
    .wk-seer > div { transform-origin: 50% 100%; animation: wk-muse 5s ease-in-out infinite alternate; }
    .wk-drape { position: absolute; top: 0; bottom: 0; width: 27%; background: linear-gradient(rgb(0 0 0 / 0.42), transparent 30% 70%, rgb(0 0 0 / 0.35)), repeating-linear-gradient(90deg, ${deep} 0, ${mix(p.accent, '#ffffff', 0.12)} calc(var(--m) * 0.75), ${mix(p.accent, '#1a0408', 0.3)} calc(var(--m) * 1.35), ${deep} calc(var(--m) * 1.7)); clip-path: polygon(0 0, 100% 0, 96% 24%, 74% 48%, 40% 62%, 46% 78%, 62% 100%, 0 100%); }
    .wk-drape.wk-right { right: 0; scale: -1 1; }
    .wk-fringe { position: absolute; inset: 0 0 auto; height: calc(var(--m) * 3.4); background: radial-gradient(circle at 50% 0, ${mix(p.accent, '#ffffff', 0.1)} 0 60%, #d9961f 61% 69%, transparent 70%) 0 0 / calc(var(--m) * 5.2) 100%; filter: drop-shadow(0 0.3rem 0.3rem rgb(0 0 0 / 0.5)); }
    .wk-table { position: absolute; left: -4%; right: -4%; bottom: calc(var(--m) * -3.4); height: calc(var(--m) * 7); border-radius: 50%; background: radial-gradient(60% 60% at 50% 18%, rgb(255 226 150 / 0.55), transparent), ${mix(p.accent, '#14040a', 0.62)}; box-shadow: inset 0 calc(var(--m) * 0.25) 0 #d9961f; }
    .wk-ball { position: absolute; left: 50%; bottom: calc(var(--m) * 1); width: calc(var(--m) * 8.6); aspect-ratio: 1; translate: -50% 0; border-radius: 50%; background: radial-gradient(circle at 32% 26%, rgb(255 255 255 / 0.95) 0 6%, rgb(255 255 255 / 0.4) 9%, transparent 22%), radial-gradient(circle at 50% 118%, rgb(255 255 255 / 0.85), transparent 46%), radial-gradient(circle, rgb(190 240 255 / 0.55), rgb(70 150 220 / 0.6) 58%, rgb(20 40 110 / 0.8)); box-shadow: 0 0 calc(var(--m) * 2.4) rgb(140 220 255 / 0.55); }
    .wk-ball::before { content: ''; position: absolute; inset: 9%; border-radius: 50%; background: conic-gradient(from 40deg, transparent, rgb(255 255 255 / 0.75) 14%, transparent 32%, rgb(190 240 255 / 0.8) 56%, transparent 74%, rgb(255 255 255 / 0.5) 90%, transparent); filter: blur(calc(var(--m) * 0.5)); animation: wk-swirl 7s linear infinite; }
    .wk-ball::after { content: ''; position: absolute; z-index: -1; left: 16%; right: 16%; bottom: -9%; height: 22%; border-radius: 30% 30% 12% 12%; background: ${gold}; }
    .wk-ball i { position: absolute; inset: -70%; border-radius: 50%; background: radial-gradient(closest-side, #ffffff 24%, rgb(170 235 255 / 0.85) 40%, transparent); opacity: 0; }
    .wk-shine { position: absolute; inset: 0; background: linear-gradient(112deg, transparent 22%, rgb(255 255 255 / 0.16) 23% 34%, transparent 35% 39%, rgb(255 255 255 / 0.1) 40% 43%, transparent 44%); }

    .wk-front { position: relative; z-index: 1; height: calc(var(--m) * 11.5); margin: 0 calc(var(--m) * -1.6); background: linear-gradient(rgb(0 0 0 / 0.4), transparent 26%), linear-gradient(90deg, rgb(0 0 0 / 0.35), transparent 6% 94%, rgb(0 0 0 / 0.35)), ${mix(p.accent, '#1a0408', 0.18)}; border-radius: 0 0 calc(var(--m) * 0.6) calc(var(--m) * 0.6); border-bottom: calc(var(--m) * 1.2) solid ${mix(p.accent, '#1a0408', 0.66)}; }
    .wk-slot { position: absolute; z-index: 1; left: 9%; right: 9%; top: calc(var(--m) * 1.5); height: calc(var(--m) * 1.7); border-radius: calc(var(--m) * 0.5); background: linear-gradient(#050203 58%, transparent 0) 50% 50% / 93% 0.75rem no-repeat, ${gold}; box-shadow: 0 calc(var(--m) * 0.2) calc(var(--m) * 0.4) rgb(0 0 0 / 0.5); }
    .wk-cards { position: absolute; z-index: 2; left: 14%; right: 14%; top: calc(var(--m) * 2.3); height: 14rem; overflow: hidden; }
    .wk-card { position: absolute; inset: 0 0 auto; display: grid; gap: 0.35rem; min-height: 9.6rem; padding: 1.15rem 1.4rem 1.3rem; align-content: center; text-align: center; border-radius: 0 0 0.5rem 0.5rem; background: linear-gradient(rgb(60 20 0 / 0.42), transparent 0.8rem), radial-gradient(circle at 50% 50%, transparent 60%, rgb(150 90 20 / 0.16)), #fff6dc; color: #2c0f16; box-shadow: inset 0 0 0 0.45rem #fff6dc, inset 0 0 0 0.52rem ${mix(p.accent, '#2c0f16', 0.3)}; visibility: hidden; transform: translateY(-101%); }
    .wk-card b { font: 400 1.4rem/1.15 'Rozha One', serif; }
    .wk-card span { font-size: 1.05rem; line-height: 1.4; text-wrap: balance; }

    .wk-panel { position: relative; min-width: 0; margin: 0; padding: 1.75rem 1.75rem 1.9rem 2.4rem; border: 0; border-radius: 0 1.4rem 1.4rem 0; background: linear-gradient(90deg, rgb(0 0 0 / 0.4), transparent 2rem), linear-gradient(rgb(255 255 255 / 0.12), transparent 30%), ${mix(p.accent, '#1a0408', 0.1)}; color: ${on(p.accent)}; box-shadow: inset 0 0 0 0.3rem #c98a22, inset 0 0 0 0.42rem rgb(0 0 0 / 0.35), 0 1.6rem 2rem -0.6rem rgb(0 0 0 / 0.4); }
    .wk-panel p { margin-bottom: 1rem; font-weight: 600; line-height: 1.35; }
    .wk-panel label { position: relative; display: flex; align-items: center; gap: 1rem; min-height: 4.35rem; padding: 0.5rem 0; font: 400 1.45rem/1.15 'Rozha One', serif; cursor: pointer; }
    .wk-panel label + label { border-top: 1px solid color-mix(in srgb, currentColor 26%, transparent); }
    .wk-panel input { position: absolute; opacity: 0; width: 3.1rem; height: 3.1rem; margin: 0; }
    .wk-panel i { position: relative; flex: none; width: 3.1rem; height: 3.1rem; border-radius: 50%; background: radial-gradient(circle at 50% 50%, #1b0a06 0 62%, transparent 63%), ${gold}; }
    .wk-panel i::after { content: ''; position: absolute; inset: 20%; border-radius: 50%; background: radial-gradient(circle at 36% 28%, #ffffff, rgb(255 255 255 / 0) 34%), var(--soft); box-shadow: 0 0.3rem 0 ${mix(p.soft, '#5a2c00', 0.5)}; translate: 0 -0.3rem; transition: translate 120ms, box-shadow 120ms, background-color 160ms; }
    .wk-panel label:active i::after, .wk-panel :checked + i::after { translate: 0 0; box-shadow: 0 0 0 rgb(0 0 0 / 0); }
    .wk-panel :checked + i::after { background-color: #ffd23f; box-shadow: 0 0 1.4rem 0.3rem rgb(255 210 80 / 0.8); }
    .wk-panel :focus-visible + i { outline: 3px solid currentColor; outline-offset: 3px; }
    @media (hover: hover) { .wk-panel label:hover span { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; } }
${FAQ.map((_, i) => `    form:has(#wk-ask-${i}:checked) { .wk-card:nth-child(${i + 1}) { visibility: visible; transform: none; animation: wk-print 1300ms 420ms steps(17) backwards; } .wk-ball i:nth-child(${i + 1}) { animation: wk-flash 1100ms ease-out; } .wk-seer { animation: wk-peer-${i} 1500ms cubic-bezier(0.4, 0, 0.3, 1); } }`).join('\n')}

    @media (max-width: 62rem) {
      min-height: 0; padding: 1.5rem 0.75rem 2.5rem;
      form { grid-template-columns: minmax(0, 1fr); justify-items: center; }
      .wk-glass { height: calc(var(--m) * 17); }
      .wk-seer { bottom: calc(var(--m) * 1.6); scale: 0.78; transform-origin: 50% 100%; }
      .wk-ball { scale: 0.86; transform-origin: 50% 100%; }
      .wk-front { height: 13.4rem; }
      .wk-cards { left: 7%; right: 7%; }
      .wk-panel { z-index: 1; width: calc(var(--m) * 32); margin-top: -0.4rem; padding: 2.6rem 1.25rem 1rem; border-radius: 0 0 1.4rem 1.4rem; }
      .wk-panel label { font-size: 1.3rem; min-height: 4rem; }
    }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after, &::before { animation: none !important; } }`;
  },
  after: `@keyframes wk-rays { to { transform: rotate(1turn); } }
@keyframes wk-lamps { 50% { fill: #b06a1c; stroke: transparent; } }
@keyframes wk-muse { from { transform: rotate(-2deg); } to { transform: rotate(2deg); } }
@keyframes wk-swirl { to { transform: rotate(1turn); } }
@keyframes wk-flash { 12% { opacity: 1; } }
@keyframes wk-print { from { transform: translateY(-101%); } }
${FAQ.map((_, i) => `@keyframes wk-peer-${i} { 25%, 55% { transform: translateY(9%) scale(1.07); } }`).join('\n')}`,
  html: ({ p, art }) => {
    const lamps = arch(17, 292, 178);
    return `
    <section class="wk-faq-owl">
      <form>
        <div class="wk-booth">
          <div class="wk-sign">
            <svg viewBox="0 0 640 238" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wk-brass"><stop stop-color="#8a5a12"/><stop offset=".3" stop-color="#ffe08a"/><stop offset=".45" stop-color="#fff6cf"/><stop offset=".72" stop-color="#d9961f"/><stop offset="1" stop-color="#7a4c0c"/></linearGradient></defs><path fill="url(#wk-brass)" d="M0 238v-24C0 88 130 4 320 4s320 84 320 210v24z"/><path fill="${mix(p.accent, '#1a0408', 0.28)}" d="M10 238v-24C10 96 138 14 320 14s310 82 310 200v24z"/><path fill="${board(p)}" d="M50 238v-20C50 122 160 56 320 56s270 66 270 162v20z"/><path fill="none" stroke="url(#wk-brass)" stroke-width="5" d="M50 238v-20C50 122 160 56 320 56s270 66 270 162v20"/>
            <g class="wk-lamps">${lamps.filter((_, i) => i % 2 === 0).join('')}</g><g class="wk-lamps wk-odd">${lamps.filter((_, i) => i % 2).join('')}</g></svg>
            <h2>Go on, ask</h2>
          </div>
          <div class="wk-case">
            <div class="wk-glass" aria-hidden="true">
              <div class="wk-seer"><div>${art(0)}</div></div>
              <i class="wk-drape"></i><i class="wk-drape wk-right"></i><i class="wk-fringe"></i>
              <i class="wk-table"></i><div class="wk-ball">${'<i></i>'.repeat(4)}</div><i class="wk-shine"></i>
            </div>
            <div class="wk-front">
              <i class="wk-slot"></i>
              <div class="wk-cards" aria-live="polite">${FAQ.map(([q, a]) => `<p class="wk-card"><b>${q}</b><span>${a}</span></p>`).join('')}</div>
            </div>
          </div>
        </div>
        <fieldset class="wk-panel">
          <p>Press a question and take your card.</p>
          ${FAQ.map(([q], i) => `<label><input type="radio" name="wk-ask" id="wk-ask-${i}"${i ? '' : ' checked'}><i></i><span>${q}</span></label>`).join('\n          ')}
        </fieldset>
      </form>
    </section>`;
  },
});
