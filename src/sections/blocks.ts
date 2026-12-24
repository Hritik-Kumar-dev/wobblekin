import { actions, add, btnCss, mix, on } from './kit.ts';
import type { Palette } from './kit.ts';

const main = (p: Palette) => `
    .wk-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .wk-main { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (hover: hover) { .wk-main:hover { background: ${mix(p.accent, '#000000', 0.1)}; } }`;
const edge = 'clamp(1.25rem, 6vw, 5.5rem)';

/* ── Calls to action ── */

add({
  id: 'cta-letter', kind: 'Calls to action', name: 'Newsletter signup', tags: 'newsletter email form subscribe', height: 520, fonts: ['rozha'],
  palette: { bg: '#ff5a36', ink: '#17131f', accent: '#17131f', soft: '#ffffff' }, style: 'doodle', cast: ['duck', 'envelope'],
  css: ({ p }) => `${btnCss()}
    display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); align-items: center; gap: 2rem; padding: 4rem ${edge};
    h2 { font: 400 clamp(3rem, 6.4vw, 6rem)/0.94 'Rozha One', serif; letter-spacing: -0.025em; }
    p { max-width: 40ch; margin: 1.25rem 0 2rem; font-size: 1.25rem; }
    label { display: block; margin-bottom: 0.5rem; font-weight: 700; }
    .wk-field { display: flex; gap: 0.5rem; max-width: 34rem; }
    input { flex: 1; min-width: 0; min-height: 3.5rem; padding: 0 1.5rem; border: 2px solid var(--ink); border-radius: 999px; background: var(--soft); color: #17131f; font: inherit; }
    input::placeholder { color: #6b6474; }
    .wk-btn { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    .wk-art { position: relative; }
    .wk-duck { width: 74%; margin-left: 24%; }
    .wk-mail { position: absolute; left: -2%; top: 24%; width: 34%; rotate: -11deg; }
    @media (max-width: 56rem) { grid-template-columns: minmax(0, 1fr); .wk-art { max-width: 22rem; } }
    @media (max-width: 30rem) { .wk-field { flex-direction: column; } input { flex: none; } }`,
  html: ({ art }) => `
    <section class="wk-cta-letter">
      <div>
        <h2>One good letter, every Sunday.</h2>
        <p>Three small ideas, one drawing and nothing to buy. Written by a person, carried by a duck.</p>
        <form>
          <label for="wk-email">Email address</label>
          <div class="wk-field"><input id="wk-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required><button class="wk-btn" type="submit">Send me one</button></div>
        </form>
      </div>
      <div class="wk-art" aria-hidden="true"><div class="wk-duck">${art(0)}</div><div class="wk-mail">${art(1)}</div></div>
    </section>`,
});

/* ── Page blocks ── */

add({
  id: 'features-bento', kind: 'Features', name: 'Feature grid', tags: 'bento grid product benefits', height: 900, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#ff3d8b', soft: '#ffe04a' }, style: 'doodle', cast: ['octopus', 'snail', 'magnifier', 'hedgehog'],
  css: ({ p }) => `
    padding: 5rem ${edge};
    h2 { max-width: 16ch; margin-bottom: 2.5rem; font: 700 clamp(2.6rem, 5vw, 4.6rem)/1 'Familjen Grotesk', sans-serif; letter-spacing: -0.035em; }
    .wk-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 1rem; }
    article { position: relative; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; min-height: 18.5rem; padding: 1.75rem; border-radius: 1.75rem; }
    article:nth-child(1) { grid-column: span 7; background: var(--soft); color: ${on(p.soft)}; }
    article:nth-child(2) { grid-column: span 5; background: #bfe8ff; color: #17131f; }
    article:nth-child(3) { grid-column: span 5; background: #17131f; color: #ffffff; }
    article:nth-child(4) { grid-column: span 7; background: var(--accent); color: ${on(p.accent)}; }
    h3 { font: 700 1.9rem/1.1 'Familjen Grotesk', sans-serif; letter-spacing: -0.02em; }
    p { max-width: 30ch; margin-top: 0.6rem; }
    article > svg { position: absolute; right: 1.5rem; bottom: 1.25rem; width: 42%; max-width: 15rem; }
    article:nth-child(3) > svg { width: 36%; }
    article:nth-child(1) > svg { width: 48%; max-width: 21rem; right: 0.5rem; bottom: -2.5rem; }
    @media (max-width: 62rem) { article:nth-child(n) { grid-column: 1 / -1; padding-bottom: 12rem; } article:nth-child(n) > svg { width: 11rem; } }`,
  html: ({ art }) => `
    <section class="wk-features-bento">
      <h2>Does the boring bits. Keeps the fun ones for you.</h2>
      <div class="wk-grid">
        <article><div><h3>Eight arms of help</h3><p>Files, comments, approvals and invoices, all handled in the same place.</p></div>${art(0)}</article>
        <article><div><h3>No rush</h3><p>Schedule work around how people really spend a week.</p></div>${art(1)}</article>
        <article><div><h3>Finds anything</h3><p>Search inside drawings, not just their names.</p></div>${art(2)}</article>
        <article><div><h3>Prickly about privacy</h3><p>Your work is encrypted, exportable and never used to train anything.</p></div>${art(3)}</article>
      </div>
    </section>`,
});

add({
  id: 'empty-inbox', kind: 'App screens', name: 'Empty state', tags: 'empty state inbox zero blank app', height: 560, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#2456e6', soft: '#eef2ff' }, style: 'line', cast: ['sleepy-cat'],
  css: ({ p }) => `${btnCss('12px')}${main(p)}
    display: grid; justify-items: center; align-content: center; gap: 0.9rem; min-height: 35rem; padding: 3rem 1.25rem; text-align: center;
    .wk-spot { position: relative; width: min(21rem, 80vw); margin-bottom: 1rem; }
    .wk-spot::before { content: ''; position: absolute; inset: 34% -8% -12%; border-radius: 50%; background: var(--soft); }
    .wk-spot svg { position: relative; }
    h2 { font: 700 clamp(2rem, 3.4vw, 2.8rem)/1.05 'Familjen Grotesk', sans-serif; letter-spacing: -0.03em; }
    p { max-width: 38ch; margin-bottom: 0.75rem; }`,
  html: ({ p, art }) => `
    <section class="wk-empty-inbox">
      <div class="wk-spot" aria-hidden="true">${art(0, { ink: p.ink })}</div>
      <h2>All quiet in here</h2>
      <p>New messages will land on this page. Invite a teammate to get the first one started.</p>
      ${actions('Invite someone')}
    </section>`,
});
