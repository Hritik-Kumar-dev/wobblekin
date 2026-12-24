import { add } from '../kit.ts';
import { bar, base, button, menu } from './parts.ts';

const RISE = '@keyframes wk-rise { from { opacity: 0; transform: translateY(var(--up, 1.25rem)); } }';
const words = `
    .wk-copy > * { animation: wk-rise 900ms var(--out) backwards; }
    .wk-copy > :nth-child(2) { animation-delay: 80ms; }
    .wk-copy > :nth-child(3) { animation-delay: 160ms; }`;

/* ── A creature that looks back ── */

add({
  id: 'hero-dragon', kind: 'Heroes', fine: true, name: 'Full screen hero with a live dragon', tags: 'game gaming 3d webgl creature dark cinematic studio launch interactive', height: 900, fonts: ['news'], body: 'geist',
  palette: { bg: '#120d0f', ink: '#fdf6f0', accent: '#f2643a', soft: '#241a1c' }, creature: { id: 'dragon', options: '{ shift: canvas.clientWidth > canvas.clientHeight ? [0.3, 0.02] : [0, 0.22], ready: () => canvas.animate({ opacity: [0, 1] }, 1200) }' },
  css: ({ p }) => `${base(p, true)}${button('var(--ink)', 'var(--bg)')}${bar}${words}
    display: grid; grid-template-rows: auto 1fr; height: 56.25rem;
    canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
    &::before { content: ''; position: absolute; z-index: 1; inset: 0; pointer-events: none; background: linear-gradient(var(--bg), transparent 9rem), linear-gradient(0deg, var(--bg), transparent 24rem), linear-gradient(90deg, color-mix(in oklab, var(--bg) 80%, transparent), transparent 55%); }
    .wk-copy { position: relative; z-index: 2; grid-row: 2; align-self: end; display: grid; justify-items: start; gap: 1.4rem; padding: 0 var(--side) 4.5rem; pointer-events: none; }
    .wk-copy a { pointer-events: auto; }
    h1 { max-width: 8ch; font-size: clamp(3.6rem, 8.4vw, 7.75rem); line-height: 0.92; }
    .wk-copy p { max-width: 38ch; font-size: 1.1875rem; opacity: 0.88; }
    .wk-do { display: flex; flex-wrap: wrap; gap: 0.6rem; }
    @media (max-width: 48rem) { height: 48rem; .wk-copy { padding-bottom: 2rem; } }`,
  after: RISE,
  html: () => `
    <section class="wk-hero-dragon">
      <canvas role="img" aria-label="A red dragon that follows the pointer and breathes fire when clicked"></canvas>
      ${menu('bolt', 'Emberfall', ['Game', 'Dragons', 'Dev diary', 'Press kit'], 'Community')}
      <div class="wk-copy">
        <h1>Raise the last dragon</h1>
        <p>Emberfall is a co-op survival game for one to four players. Out on PC this March.</p>
        <div class="wk-do"><a class="wk-btn" href="#">Add to wishlist</a><a class="wk-btn wk-soft" href="#">Watch the trailer</a></div>
      </div>
    </section>`,
});
