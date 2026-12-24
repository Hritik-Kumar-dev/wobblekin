import { add, on } from './kit.ts';

const edge = 'clamp(1.25rem, 6vw, 5.5rem)';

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

