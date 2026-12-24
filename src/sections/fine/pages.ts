import { add } from '../kit.ts';
import { base, button, grain, mark, mix } from './parts.ts';
import { hour, land, landAfter, landCss, landMoves } from './land.ts';
import { light } from '../../lib/color.ts';

/* ── Night over the same mountains ── */

add({
  id: 'cta-summit', kind: 'Calls to action', fine: true, name: 'Call to action at night', tags: 'email signup newsletter landscape stars moon scenery centered dark', height: 720, body: 'geist', fonts: ['news'],
  palette: { bg: '#081722', ink: '#ffffff', accent: '#e9d9b6', soft: '#2f6a74' },
  css: ({ p }) => `${base(p, true)}${button('var(--ink)', 'var(--bg)')}${landCss}${landMoves('arrive')}
    display: grid; grid-template-columns: minmax(0, 1fr); place-items: start center; height: 45rem; padding: 7.5rem 1.25rem 0; text-align: center;
    &::after { content: ''; position: absolute; inset: 0; ${grain(0.3)} }
    .wk-stars { animation: wk-dim 5s ease-in-out infinite alternate; }
    form { position: relative; z-index: 2; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 1.4rem; width: 100%; }
    h2 { max-width: 13ch; font-size: clamp(3rem, 6.6vw, 6rem); }
    form > p { max-width: 40ch; text-wrap: balance; font-size: 1.1875rem; opacity: 0.88; }
    .wk-field { display: flex; width: min(27rem, 100%); margin-top: 0.5rem; padding: 0.35rem; border-radius: 16px; background: color-mix(in oklab, var(--ink) 13%, transparent); backdrop-filter: blur(18px) saturate(1.3); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 22%, transparent); }
    .wk-field:focus-within { box-shadow: inset 0 0 0 1.5px var(--ink); }
    input { flex: 1; min-width: 0; padding: 0 0.9rem; border: 0; outline: 0; background: none; font-size: 1rem; }
    input::placeholder { color: inherit; opacity: 0.74; }
    @media (max-width: 48rem) { height: 38rem; padding-top: 5rem; }`,
  after: `${landAfter}\n@keyframes wk-dim { to { opacity: 0.35; } }`,
  html: ({ p }) => `
    <section class="wk-cta-summit">
      ${land({ id: 'wk-night', ...hour(p, '#010507'), horizon: 0.72, disc: [1180, 0.24, 30], stars: 120, seed: 'plover', ridges: 5 })}
      <form action="#">
        <h2>Start before Monday does</h2>
        <p>Set up your first plan tonight. It takes about ten minutes, and nobody needs a card.</p>
        <div class="wk-field"><label class="wk-seen" for="wk-night-mail">Work email</label><input id="wk-night-mail" type="email" placeholder="Work email" autocomplete="email" required><button class="wk-btn" type="submit">Get started</button></div>
      </form>
    </section>`,
});

/* ── A name that sets behind the hills ── */

const END: [title: string, links: string[]][] = [
  ['Product', ['Timeline', 'Reports', 'Guest access', 'Pricing']], ['Company', ['About', 'Careers', 'Press']], ['Help', ['Guides', 'Service status', 'Contact']],
];
add({
  id: 'footer-summit', kind: 'Footers', fine: true, name: 'Footer with a name behind the hills', tags: 'wordmark big type sunset landscape scenery dark links', height: 860, body: 'geist', fonts: ['news'],
  palette: { bg: '#2a1019', ink: '#fff3ea', accent: '#ffb585', soft: '#a04552' },
  css: ({ p }) => `${base(p)}${landCss}
    height: 53.75rem;
    &::after { content: ''; position: absolute; inset: 0; ${grain(0.34)} }
    .wk-word { font: 500 clamp(90px, 28.5vw, 355px) Geist, system-ui, sans-serif; letter-spacing: -0.065em; animation: wk-settle 2400ms cubic-bezier(0.16, 1, 0.3, 1) backwards; --from: 190px; }
${landMoves('arrive', '.wk-word').replace(/^\n/, '')}
    .wk-ends { position: relative; z-index: 2; display: grid; grid-template-columns: minmax(0, 1fr) repeat(3, auto); gap: 2.5rem clamp(2.5rem, 6vw, 6rem); padding: 5rem var(--side) 0; font-size: 0.9375rem; }
    .wk-ends > p { display: grid; align-content: start; justify-items: start; gap: 1rem; max-width: 24ch; font-size: 1.25rem; font-weight: 500; line-height: 1.3; letter-spacing: -0.025em; }
    .wk-ends > p svg { width: 2rem; }
    .wk-ends nav { display: grid; align-content: start; gap: 0.7rem; }
    .wk-ends b { font-weight: 550; }
    .wk-ends nav a { width: fit-content; opacity: 0.78; background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; transition: background-size 320ms var(--out), opacity 160ms; }
    .wk-ends nav a:hover { opacity: 1; background-size: 100% 1px; }
    .wk-last { position: absolute; z-index: 2; inset: auto var(--side) 1.75rem; display: flex; justify-content: space-between; gap: 1rem; font-size: 0.875rem; color: #fff; opacity: 0.86; }
    @media (max-width: 56rem) { .wk-ends { grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 2.5rem 1rem; padding-top: 3.5rem; } .wk-ends > p { grid-column: 1 / -1; } }
    @media (max-width: 48rem) { height: 48rem; .wk-ends nav a { padding: 0.3rem 0; } }`,
  after: landAfter,
  html: ({ p }) => `
    <footer class="wk-footer-summit">
      ${land({ id: 'wk-dusk', ...hour(p, '#080204', 0.55), horizon: 0.68, disc: null, seed: 'heron', ridges: 5,
        behind: `
          <text class="wk-word" x="800" y="770" text-anchor="middle" fill="${light(p.bg) < 0.5 ? mix(p.accent, '#ffffff', 0.62) : '#ffffff'}">meridian</text>` })}
      <div class="wk-ends">
        <p>${mark('summit')}Plans that keep up with the people making them.</p>
        ${END.map(([title, links]) => `<nav aria-label="${title}"><b>${title}</b>${links.map((l) => `<a href="#">${l}</a>`).join('')}</nav>`).join('')}
      </div>
      <div class="wk-last"><span>© 2026 Meridian</span><span>Made in Trondheim</span></div>
    </footer>`,
});
