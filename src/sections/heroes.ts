import { C, actions, add, btnCss, crowd, mix, nav, navCss, on } from './kit.ts';
import type { Art, Palette } from './kit.ts';

const main = (p: Palette) => `
    display: flex; flex-direction: column;
    @media (min-width: 56.01rem) { min-height: 50rem; }
    .wk-split { flex: 1; }
    .wk-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .wk-main { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (hover: hover) { .wk-main:hover { background: ${mix(p.accent, '#000000', 0.1)}; } .wk-btn:not(.wk-main):hover { background: var(--ink); color: var(--bg); } }`;

add({
  id: 'hero-thinker', kind: 'Heroes', name: 'Split hero with portrait', tags: 'split saas agency product work', height: 780, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#ff8a1f', soft: '#fff0df' }, style: 'doodle', cast: ['thinker'],
  css: ({ p }) => `${navCss}${btnCss('14px')}${main(p)}
    h1 { font: 700 clamp(2.75rem, 6.1vw, 5.6rem)/0.98 'Familjen Grotesk', sans-serif; letter-spacing: -0.035em; }
    .wk-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr); align-items: center; gap: 2rem clamp(1rem, 3vw, 3rem); padding: 1rem clamp(1.25rem, 6vw, 5.5rem) 4rem; }
    .wk-copy { display: grid; gap: 1.75rem; justify-items: start; }
    .wk-copy p { max-width: 42ch; font-size: 1.25rem; }
    @media (max-width: 56rem) { .wk-split { grid-template-columns: minmax(0, 1fr); padding-bottom: 2.5rem; } }`,
  html: ({ p, art }) => `
    <section class="wk-hero-thinker">
      ${nav('Overthink', ['Product', 'Teams', 'Pricing'], 'Log in')}
      <div class="wk-split">
        <div class="wk-copy">
          <h1>Too many tabs in your head?</h1>
          <p>Overthink puts every brief, chart and half-finished idea on one desk, so your team can stop juggling and start deciding.</p>
          ${actions('Clear my desk', 'See how it works')}
        </div>
        ${art(0, { map: { [C.orange]: p.accent } })}
      </div>
    </section>`,
});

type Placed = [who: number, x: number, y: number, size: number, turn: number];
const pile = (art: Art, items: Placed[]) => items.map(([who, x, y, size, turn]) => `<div style="--x:${x}%;--y:${y}%;--s:${size}%;--r:${turn}deg">${art(who)}</div>`).join('\n          ');
add({
  id: 'hero-pile', kind: 'Heroes', name: 'Centred hero with pixel icons', tags: 'centered agency studio retro black white 8-bit', height: 800, fonts: ['pixel'],
  palette: { bg: '#ffffff', ink: '#111111', accent: '#111111', soft: '#36e0a0' }, style: 'bitmap', cast: ['rocket', 'computer', 'coin', 'gift', 'cat', 'robot', 'globe', 'window', 'trophy', 'chat', 'envelope', 'plant'],
  css: ({ p }) => `${navCss}${btnCss('0')}${main(p)}
    min-height: 50rem;
    .wk-copy { position: relative; z-index: 2; display: grid; justify-items: center; gap: 1.6rem; max-width: 56rem; margin: 0 auto; padding: 3.5rem 1.25rem 0; text-align: center; }
    h1 { font-size: clamp(2.6rem, 5.3vw, 4.9rem); font-weight: 700; line-height: 1.04; letter-spacing: -0.04em; }
    .wk-copy p { max-width: 46ch; font-size: 1.25rem; }
    .wk-btn { font-family: 'Pixelify Sans', monospace; font-size: 1.25rem; font-weight: 500; }
    .wk-actions { justify-content: center; }
    .wk-pile { position: absolute; bottom: 0; width: clamp(15rem, 36vw, 35rem); aspect-ratio: 1; }
    .wk-pile:first-of-type { left: 0; }
    .wk-pile:last-of-type { right: 0; }
    .wk-pile div { position: absolute; left: var(--x); bottom: var(--y); width: var(--s); rotate: var(--r); transition: translate 300ms cubic-bezier(0.23, 1, 0.32, 1); }
    @media (hover: hover) { .wk-pile div:hover { translate: 0 -8px; } }
    @media (max-width: 60rem) {
      min-height: 0; padding-bottom: 52vw;
      .wk-pile { width: 49vw; }
    }`,
  html: ({ art }) => `
    <section class="wk-hero-pile">
      ${nav('Bitwise', ['Work', 'Services', 'Pricing', 'Questions'], 'Say hello')}
      <div class="wk-copy">
        <h1>One small studio for every pixel you need.</h1>
        <p>Brand, product and web design on a single monthly plan. Send a request on Monday, see it on Wednesday.</p>
        ${actions('Start a project', 'See the work')}
      </div>
      <div class="wk-pile" aria-hidden="true">
          ${pile(art, [[0, 6, 71, 21, 0], [1, 1, 0, 37, 0], [2, 40, 0, 29, 0], [3, 71, 0, 28, 0], [4, 3, 36, 32, -5], [5, 37, 29, 27, 6]])}
        </div>
      <div class="wk-pile" aria-hidden="true">
          ${pile(art, [[6, 67, 0, 32, 0], [7, 33, 0, 33, 0], [8, 4, 0, 27, 0], [9, 36, 25, 29, -8], [10, 66, 32, 32, 7], [11, 70, 53, 26, 0]])}
        </div>
    </section>`,
});

add({
  id: 'hero-splash', kind: 'Heroes', name: 'Split hero with colour shape', tags: 'food restaurant bold sketch pencil editorial', height: 800, fonts: ['rozha'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#ffcc00', soft: '#fff3bf' }, style: 'pencil', cast: ['bunny'],
  css: ({ p }) => `${navCss}${btnCss()}${main(p)}
    h1 { position: relative; z-index: 2; font: 400 clamp(3.6rem, 9.4vw, 8.75rem)/0.9 'Rozha One', serif; letter-spacing: -0.025em; margin-right: -30%; }
    .wk-split { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); align-items: center; padding: 0 clamp(1.25rem, 6vw, 5.5rem) 3rem; }
    .wk-copy { position: relative; z-index: 2; display: grid; gap: 1.9rem; }
    .wk-copy p { max-width: 38ch; font-size: 1.2rem; }
    .wk-art { position: relative; padding: 0 12% 0 20%; }
    .wk-art > svg { position: relative; max-height: 41rem; }
    .wk-art > .wk-splash { position: absolute; inset: 0 -14% 0 -8%; width: 122%; height: 100%; max-height: none; }
    @media (max-width: 56rem) { .wk-split { grid-template-columns: minmax(0, 1fr); gap: 2rem; } h1 { margin-right: 0; } .wk-art { padding: 0 18%; } }`,
  html: ({ p, art }) => `
    <section class="wk-hero-splash">
      ${nav('Nibble', ['Menu', 'Delivery', 'Our farms'], 'Basket')}
      <div class="wk-split">
        <div class="wk-copy">
          <h1>Eat your greens. Loudly.</h1>
          <p>Market vegetables, cooked this morning by people who get carried away with carrots. At your door by seven.</p>
          ${actions('Order dinner', 'Read the menu')}
        </div>
        <div class="wk-art">
          <svg class="wk-splash" viewBox="0 0 700 640" preserveAspectRatio="none" aria-hidden="true"><path fill="${p.accent}" d="M196 44c84-52 208-46 300-10 96 38 176 132 170 250-4 78-22 112-10 178 14 78-34 150-116 158-66 6-92-44-150-52-74-10-128 34-206 4C96 538 22 474 28 380c4-62 60-82 74-140C120 168 120 92 196 44z"/></svg>
          ${art(0)}
        </div>
      </div>
    </section>`,
});

add({
  id: 'hero-ride', kind: 'Heroes', name: 'Split hero with phone card', tags: 'app travel blobs overlap mobile colourful', height: 860, fonts: ['capra'],
  palette: { bg: '#fdf6ec', ink: '#17131f', accent: '#2f6bff', soft: '#ffffff' }, style: 'line', cast: ['cyclist', 'runner-dog'],
  css: ({ p, dark }) => `${navCss}${btnCss()}${main(p)}
    h1 { font: 400 clamp(3.2rem, 6.6vw, 6.2rem)/0.98 Caprasimo, serif; letter-spacing: -0.03em; }
    .wk-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 2rem; padding: 0 clamp(1.25rem, 6vw, 5.5rem) 4rem; }
    .wk-copy { display: grid; gap: 1.75rem; }
    .wk-copy p { max-width: 36ch; font-size: 1.25rem; }
    .wk-stage { position: relative; }
    .wk-stage > .wk-blobs { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    .wk-blobs path { mix-blend-mode: ${dark ? 'screen' : 'multiply'}; }
    .wk-card { position: relative; width: 56%; margin: 0 auto; padding: 5rem 0 2.25rem; background: var(--soft); border-radius: 5rem; text-align: center; }
    .wk-card > svg { width: 122%; margin-left: -11%; }
    .wk-card p { max-width: 16ch; margin: 1.75rem auto 0; font-size: 1.5rem; font-weight: 600; line-height: 1.25; }
    .wk-dog { position: absolute; right: -5%; bottom: 7%; width: 37%; }
    @media (max-width: 56rem) { .wk-split { grid-template-columns: minmax(0, 1fr); } .wk-card { width: 74%; border-radius: 3.5rem; padding-top: 3rem; } .wk-card p { font-size: 1.2rem; } }`,
  html: ({ p, art }) => `
    <section class="wk-hero-ride">
      ${nav('Pedalo', ['Bikes', 'Stations', 'Passes'], 'Sign in')}
      <div class="wk-split">
        <div class="wk-copy">
          <h1>The city, at hello speed.</h1>
          <p>Unlock a bike on any corner, ride until you see something worth stopping for, and leave it there.</p>
          ${actions('Get the app', 'Find a station')}
        </div>
        <div class="wk-stage">
          <svg class="wk-blobs" viewBox="0 0 600 700" preserveAspectRatio="none" aria-hidden="true">
            <path fill="#5fd39a" d="M40 330c-10-80 60-170 150-150s120 110 110 220-90 160-160 110S50 410 40 330z"/>
            <path fill="#c9589b" d="M96 520c-4-50 40-86 96-76s110 60 92 120-62 90-112 66-72-60-76-110z"/>
            <path fill="#ff9fc4" d="M390 260c40-50 130-50 156 20s-20 112-34 160-56 90-108 66-60-190-14-246z"/>
            <path fill="#ff8a1f" d="M420 190c30-44 96-44 118 4s-8 96-52 104-96-64-66-108z"/>
            <circle fill="#ff9fc4" cx="70" cy="150" r="13"/><circle fill="#ff8a1f" cx="128" cy="112" r="20"/><circle fill="#5fd39a" cx="566" cy="560" r="18"/>
          </svg>
          <div class="wk-card">
            ${art(0, { ink: p.ink, map: { [C.navy]: '#ffffff' } })}
            <p>Someone is already on their way</p>
          </div>
          <div class="wk-dog">${art(1, { ink: p.ink })}</div>
        </div>
      </div>
    </section>`,
});

add({
  id: 'hero-orbit', kind: 'Heroes', name: 'Portfolio hero', tags: 'portfolio personal minimal line space freelance', height: 780, fonts: ['familjen'], body: 'familjen',
  palette: { bg: '#f4f2ff', ink: '#1d1736', accent: '#ff6a2b', soft: '#ffffff' }, style: 'line', cast: ['stargazer', 'planet', 'globe', 'rocket'],
  css: ({ p }) => `${navCss}${btnCss()}${main(p)}
    h1 { font-size: clamp(3rem, 6.3vw, 5.9rem); font-weight: 600; line-height: 0.98; letter-spacing: -0.04em; }
    .wk-split { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); align-items: center; gap: 2rem; padding: 0 clamp(1.25rem, 6vw, 5.5rem) 3rem; }
    .wk-copy { display: grid; gap: 1.75rem; }
    .wk-copy p { max-width: 42ch; font-size: 1.3rem; line-height: 1.5; }
    .wk-space { position: relative; padding: 2% 17% 6%; }
    .wk-space > .wk-path { position: absolute; inset: 0; width: 100%; height: 100%; }
    .wk-space > svg:not(.wk-path) { position: relative; }
    .wk-body { position: absolute; width: var(--s); left: var(--x); top: var(--y); animation: wk-drift 7s ease-in-out infinite alternate; }
    .wk-body:nth-child(even) { animation-duration: 9s; animation-delay: -4s; }
    @media (max-width: 56rem) { .wk-split { grid-template-columns: minmax(0, 1fr); } }
    @media (prefers-reduced-motion: reduce) { .wk-body { animation: none; } }`,
  after: '@keyframes wk-drift { to { transform: translateY(-14px) rotate(6deg); } }',
  html: ({ p, art }) => {
    const ink = { ink: p.ink };
    return `
    <section class="wk-hero-orbit">
      ${nav('Ada Quill', ['Work', 'Notes', 'About'], 'Email me')}
      <div class="wk-split">
        <div class="wk-copy">
          <h1>I design things that feel like discoveries.</h1>
          <p>Independent product designer. I help small teams turn odd, brilliant ideas into software people get on the first try.</p>
          ${actions('Start a conversation', 'See my work')}
        </div>
        <div class="wk-space">
          <svg class="wk-path" viewBox="0 0 600 600" fill="none" stroke="${p.ink}" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path stroke-dasharray="13 12" d="M66 214c-34 60 34 96 24 160S48 470 96 520s120-12 190 34 160 14 202-28 14-92 40-140-40-90-8-150 26-70 34-104"/><path d="M110 60l14 16M520 40l-14 20M34 420v18M25 429h18M566 470v18M557 479h18M480 90v14M473 97h14"/></svg>
          ${art(0, ink)}
          <div class="wk-body" style="--x:0%;--y:20%;--s:18%">${art(1, { ink: p.accent })}</div>
          <div class="wk-body" style="--x:7%;--y:80%;--s:13%">${art(2, ink)}</div>
          <div class="wk-body" style="--x:87%;--y:12%;--s:10%">${art(3, { ink: p.accent })}</div>
        </div>
      </div>
    </section>`;
  },
});

add({
  id: 'hero-garden', kind: 'Heroes', name: 'Split hero with scene', tags: 'hiring jobs recruitment nature leaves flat illustration', height: 800, fonts: ['rozha'],
  palette: { bg: '#fff0c9', ink: '#2c1230', accent: '#f0475f', soft: '#ffffff' }, style: 'flat', cast: ['explorer'],
  css: ({ p }) => `${navCss}${btnCss('8px')}${main(p)}
    h1 { font: 400 clamp(3.4rem, 7.4vw, 7rem)/0.94 'Rozha One', serif; letter-spacing: -0.025em; }
    .wk-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.22fr); align-items: end; }
    .wk-copy { display: grid; gap: 1.75rem; align-self: center; padding: 1rem 0 4rem clamp(1.25rem, 6vw, 5.5rem); }
    .wk-copy p { max-width: 38ch; font-size: 1.2rem; }
    .wk-art { align-self: end; margin: -3rem -2% -1.5% -3%; }
    @media (max-width: 56rem) { .wk-split { grid-template-columns: minmax(0, 1fr); } .wk-copy { padding-right: 1.25rem; padding-bottom: 1rem; } .wk-art { margin-top: 0; } }`,
  html: ({ art }) => `
    <section class="wk-hero-garden">
      ${nav('Lookout', ['Roles', 'Artists', 'Journal'], 'Post a job')}
      <div class="wk-split">
        <div class="wk-copy">
          <h1>Good people hide in odd places.</h1>
          <p>We find illustrators, animators and makers you will not meet on a job board, and introduce you properly.</p>
          ${actions('Find an artist', 'Join as one')}
        </div>
        <div class="wk-art">${art(0)}</div>
      </div>
    </section>`,
});

add({
  id: 'hero-crowd', kind: 'Heroes', name: 'Centred hero with crowd', tags: 'community event social fluffy faces fun centered', height: 860, fonts: ['bagel'],
  palette: { bg: '#ff9cc7', ink: '#17131f', accent: '#17131f', soft: '#ffffff' },
  css: ({ p }) => `${navCss}${btnCss()}${main(p)}
    min-height: 53.75rem;
    .wk-copy { display: grid; justify-items: center; gap: 1.6rem; padding: 2.5rem 1.25rem 2.5rem; text-align: center; }
    h1 { max-width: 13ch; font: 400 clamp(3.4rem, 8.6vw, 8rem)/0.9 'Bagel Fat One', sans-serif; letter-spacing: -0.025em; }
    .wk-copy p { max-width: 44ch; font-size: 1.25rem; }
    .wk-actions { justify-content: center; }
    > svg { flex: 1; width: 100%; height: 20rem; min-height: 20rem; margin-top: auto; }`,
  html: ({ p }) => `
    <section class="wk-hero-crowd">
      ${nav('Fluffle', ['Groups', 'Events', 'Hosts'], 'Log in')}
      <div class="wk-copy">
        <h1>Find your kind of odd.</h1>
        <p>Small clubs for big enthusiasms. Mushroom walks, bad karaoke, competitive napping. Come as you are.</p>
        ${actions('Find a club', 'Start one')}
      </div>
      ${crowd({ height: 380, r: 74, seed: 4, ink: on(p.soft), fill: p.soft, rise: (x) => 0.35 + 0.65 * Math.abs(x - 0.5) * 2 })}
    </section>`,
});

add({
  id: 'hero-stickers', kind: 'Heroes', name: 'Event hero with stickers', tags: 'kids festival school playful centered characters', height: 800, fonts: ['bagel'],
  palette: { bg: '#3557ff', ink: '#ffffff', accent: '#ffe04a', soft: '#ffffff' }, style: 'sticker', cast: ['monster', 'bulb', 'frog', 'astronaut', 'donut', 'octopus', 'pencil', 'fox'],
  css: ({ p }) => `${navCss}${btnCss()}${main(p)}
    min-height: 47rem;
    .wk-copy { position: relative; z-index: 1; display: grid; justify-items: center; gap: 1.75rem; padding: 6.5rem 1.25rem 0; text-align: center; }
    h1 { max-width: 11ch; font: 400 clamp(3.4rem, 9vw, 8.4rem)/0.9 'Bagel Fat One', sans-serif; letter-spacing: -0.025em; }
    .wk-copy p { max-width: 40ch; font-size: 1.25rem; }
    .wk-actions { justify-content: center; }
    .wk-sticker { position: absolute; left: var(--x); top: var(--y); width: clamp(5.5rem, var(--s), 14rem); rotate: var(--r); transition: rotate 300ms cubic-bezier(0.34, 1.56, 0.64, 1), scale 300ms cubic-bezier(0.34, 1.56, 0.64, 1); }
    @media (hover: hover) { .wk-sticker:hover { rotate: 0deg; scale: 1.08; } }
    @media (max-width: 60rem) {
      min-height: 0; padding-bottom: 2rem;
      .wk-copy { padding-top: 1.5rem; }
      .wk-stickers { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; padding: 2.5rem 1.25rem 0; }
      .wk-sticker { position: static; width: 100%; align-self: center; }
    }`,
  html: ({ art }) => `
    <section class="wk-hero-stickers">
      ${nav('Pocketfest', ['Programme', 'Workshops', 'Visit'], 'Tickets')}
      <div class="wk-copy">
        <h1>Three days of making a mess.</h1>
        <p>Build a robot, print a poster, name a star. A weekend festival for curious kids and the adults they drag along.</p>
        ${actions('Book tickets', 'See the programme')}
      </div>
      <div class="wk-stickers" aria-hidden="true">
        ${[[4, 15, 14, -8], [19, 63, 9, 10], [3, 58, 13, 6], [82, 14, 14, 7], [73, 66, 11, -10], [84, 55, 13, -5], [22, 11, 5.5, 0], [70, 10, 8, -6]].map(([x, y, s, r], i) => `<div class="wk-sticker" style="--x:${x}%;--y:${y}%;--s:${s}vw;--r:${r}deg">${art(i)}</div>`).join('\n        ')}
      </div>
    </section>`,
});
