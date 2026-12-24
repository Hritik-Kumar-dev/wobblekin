import { actions, add, btnCss, isWide, mix, on } from './kit.ts';
import type { Palette } from './kit.ts';

/**
 * The places a drawing goes on a page. Each takes one drawing, a single character or a wide scene,
 * and sizes it to suit.
 */
const base = (p: Palette) => `${btnCss('12px')}
    h1, h2 { font-family: 'Familjen Grotesk', sans-serif; font-weight: 700; letter-spacing: -0.035em; line-height: 1; }
    .wk-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .wk-main { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (hover: hover) { .wk-main:hover { background: ${mix(p.accent, '#000000', 0.12)}; } .wk-btn:not(.wk-main):hover { background: var(--ink); color: var(--bg); } }`;
const field = (label: string, type: string, name: string) => `<label>${label}<input type="${type}" name="${name}" autocomplete="${name}"></label>`;

add({
  id: 'sign-up-spot', kind: 'Page moments', name: 'Sign-up page', tags: 'login register account form auth', height: 860, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#17131f', soft: '#ffd5e2' }, style: 'flat', cast: ['heart-hands'],
  css: ({ p }) => `${base(p)}
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); min-height: max(54rem, 100vh);
    form { display: grid; align-content: center; gap: 1.1rem; width: min(100%, 31rem); margin: 0 auto; padding: 3rem 2rem; }
    h1 { margin-bottom: 0.75rem; font-size: clamp(2.4rem, 4vw, 3.6rem); }
    label { display: grid; gap: 0.4rem; font-weight: 600; }
    input { min-height: 3.5rem; padding: 0 1rem; border: 1.5px solid ${mix(p.ink, p.bg, 0.45)}; border-radius: 12px; background: transparent; color: inherit; font: inherit; }
    .wk-btn { margin-top: 0.5rem; }
    .wk-art { display: grid; place-items: center; overflow: hidden; padding: clamp(2rem, 6vw, 6rem); background: var(--soft); }
    .wk-art svg { max-height: 34rem; }
    @media (max-width: 56rem) { grid-template-columns: minmax(0, 1fr); .wk-art { order: -1; height: 16rem; padding: 1.5rem; } .wk-art svg { height: 100%; } }`,
  html: ({ art }) => `
    <main class="wk-sign-up-spot">
      <form action="#">
        <h1>Make an account</h1>
        ${field('Name', 'text', 'name')}
        ${field('Email', 'email', 'email')}
        ${field('Password', 'password', 'new-password')}
        <button class="wk-btn wk-main">Sign up</button>
      </form>
      <div class="wk-art">${art(0)}</div>
    </main>`,
});

add({
  id: 'notice-spot', kind: 'Page moments', name: 'Cookie notice', tags: 'cookie popup toast card corner message', height: 300, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#17131f', soft: '#ffe9c9' }, style: 'flat', cast: ['cookie'],
  css: ({ p, cast }) => `${base(p)}
    display: grid; grid-template-columns: ${isWide(cast[0]) ? '15rem' : '10rem'} minmax(0, 1fr); width: min(100% - 2rem, 40rem); margin: 1rem; border-radius: 24px; box-shadow: 0 0 0 1px rgb(23 19 31 / 0.1), 0 24px 48px -16px rgb(23 19 31 / 0.35);
    .wk-art { display: grid; place-items: center; padding: 1.25rem; background: var(--soft); }
    .wk-art svg { max-height: 11rem; }
    .wk-copy { display: grid; align-content: center; gap: 0.75rem; padding: 1.5rem; }
    h2 { font-size: 1.6rem; }
    p { font-size: 1rem; }
    .wk-btn { min-height: 2.75rem; padding: 0 1.1rem; font-size: 1rem; }
    @media (max-width: 34rem) { grid-template-columns: 7rem minmax(0, 1fr); }`,
  html: ({ art }) => `
    <aside class="wk-notice-spot" aria-label="Cookies">
      <div class="wk-art">${art(0)}</div>
      <div class="wk-copy">
        <h2>A few cookies?</h2>
        <p>We use them to count visits. They are not very tasty.</p>
        ${actions('That is fine', 'No thanks')}
      </div>
    </aside>`,
});
