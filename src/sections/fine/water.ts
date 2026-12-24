import { add } from '../kit.ts';
import { bar, base, button, menu, mix, on } from './parts.ts';

// A live goldfish that swims through the title: every other letter stands in front of it.

/** The net of light on the floor of a pool, as a tile. Two of them slide over each other and only show where they meet. */
const net = (seed: number) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Cfilter id='c' x='0' y='0' width='1' height='1'%3E%3CfeTurbulence type='turbulence' baseFrequency='.01 .015' numOctaves='2' seed='${seed}' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 -7 0 0 0 1.05'/%3E%3C/filter%3E%3Crect width='600' height='600' filter='url(%23c)'/%3E%3C/svg%3E")`;
const NAME = 'Drift';

add({
  id: 'hero-water', kind: 'Heroes', fine: true, name: 'Goldfish in the title', tags: 'sleep calm meditation wellness spa app water aquarium fish 3d webgl creature depth interactive', height: 900, fonts: ['jost'], body: 'geist',
  palette: { bg: '#cfe6e2', ink: '#0a3b45', accent: '#e34e25', soft: '#a9d2ce' },
  creature: { id: 'goldfish', options: "{ backdrop: false, ...(canvas.clientWidth > 900 ? { zoom: 1.28, shift: [0.03, 0.02] } : { zoom: canvas.clientWidth > 600 ? 0.9 : 1.12, shift: [0, 0.1] }), ready: () => canvas.animate({ opacity: [0, 1] }, 1200) }" },
  css: ({ p, dark }) => `${base(p)}${button('var(--accent)', on(p.accent))}${bar}
    --side: clamp(1.25rem, 5.5vw, 7rem);
    display: grid; grid-template-rows: auto 1fr auto; height: 56.25rem;
    background: radial-gradient(120% 90% at 50% 0%, ${mix(p.bg, dark ? p.soft : '#ffffff', dark ? 0.8 : 0.55)}, var(--bg) 60%, ${mix(p.bg, p.soft, 0.9)});
    .wk-pool { position: absolute; inset: 0; overflow: hidden; opacity: ${dark ? 0.22 : 0.75}; }
    .wk-pool i { position: absolute; inset: -40rem; background: ${net(4)} 0 0 / 40rem 40rem; animation: wk-tide 46s linear infinite; }
    .wk-pool i + i { background-image: ${net(9)}; background-size: 50rem 50rem; animation: wk-ebb 61s linear infinite; mix-blend-mode: soft-light; }
    h1 { position: absolute; left: 0; right: 0; top: calc(46% - 14.5vw); display: flex; justify-content: center; font: 500 34vw/0.8 Jost, Futura, 'Century Gothic', sans-serif; letter-spacing: -0.035em; }
    h1 span { position: relative; z-index: 1; }
    h1 span:nth-child(even) { z-index: 3; }
    canvas { position: absolute; z-index: 2; inset: 0; width: 100%; height: 100%; }
    .wk-nav, .wk-foot { z-index: 4; }
    .wk-foot { position: relative; grid-row: 3; display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 1.25rem 3rem; padding: 0 var(--side) 3rem; pointer-events: none; }
    .wk-foot a { pointer-events: auto; }
    .wk-foot p { max-width: 30ch; font-size: 1.375rem; line-height: 1.3; letter-spacing: -0.02em; text-wrap: balance; }
    .wk-do { display: flex; flex-wrap: wrap; gap: 0.6rem; }
    .wk-btn { border-radius: 999px; padding: 0 1.4rem; }
    @media (min-width: 60rem) { canvas { filter: drop-shadow(-2.5rem 6rem 1.4rem ${mix(p.ink, dark ? '#000000' : p.ink, 1)}${dark ? '99' : '55'}); } }
    @media (max-width: 48rem) { height: 46rem; h1 { top: calc(40% - 17vw); font-size: 41vw; } .wk-foot { padding-bottom: 2rem; } }`,
  after: '@keyframes wk-tide { to { transform: translate(40rem, 40rem); } }\n@keyframes wk-ebb { to { transform: translate(-50rem, 0); } }',
  html: () => `
    <section class="wk-hero-water">
      <div class="wk-pool" aria-hidden="true"><i></i><i></i></div>
      <h1 aria-label="${NAME}">${[...NAME].map((l) => `<span aria-hidden="true">${l}</span>`).join('')}</h1>
      <canvas role="img" aria-label="A goldfish that swims after the pointer and darts away when clicked"></canvas>
      ${menu('ring', NAME, ['How it works', 'Sounds', 'Research', 'Help'], 'Sign in')}
      <div class="wk-foot">
        <p>A sleep app with one slow goldfish, no streaks and nothing to finish.</p>
        <div class="wk-do"><a class="wk-btn" href="#">Get the app</a><a class="wk-btn wk-soft" href="#">Hear tonight’s sound</a></div>
      </div>
    </section>`,
});
