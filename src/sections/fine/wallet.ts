import { add, contrast } from '../kit.ts';
import { bar, base, button, icon, inked, menu, mix, on } from './parts.ts';

/* ── A page with a pocket: stitched leather across the whole width, and the cards that live in it ── */

interface Plastic { team: string; who: string; left: string; last: string; shop: string; item: string; paid: string }
const CARDS: Plastic[] = [
  { team: 'Travel', who: 'Amira Haddad', left: '$12,940', last: '4821', shop: 'Northern Rail', item: 'Leeds, open return', paid: '$64.20' },
  { team: 'Software', who: 'Jonas Lind', left: '$3,460', last: '2217', shop: 'Cartograph', item: 'Map tiles, March', paid: '$310.00' },
  { team: 'Events', who: 'Priya Nair', left: '$8,200', last: '0934', shop: 'The Guildhall', item: 'Hall deposit', paid: '$1,150.00' },
];
const image = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
/** Noise with a low light across it: calf leather, as a tile. */
const GRAIN = image(`<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><filter id='l' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.2' numOctaves='3' seed='8' stitchTiles='stitch'/><feDiffuseLighting surfaceScale='2' lighting-color='#fff' diffuseConstant='1.17'><feDistantLight azimuth='245' elevation='58'/></feDiffuseLighting></filter><rect width='420' height='420' filter='url(#l)'/></svg>`);
/** One saddle stitch: thread, its shadow, and the two holes it goes through. */
const stitch = (thread: string) => image(`<svg xmlns='http://www.w3.org/2000/svg' width='26' height='14'><path d='M4 9.6 20 7.4' stroke='#000' stroke-opacity='.45' stroke-width='5' stroke-linecap='round'/><path d='M4 7.8 20 5.6' stroke='${thread}' stroke-width='4' stroke-linecap='round'/><path d='M5 6.9 19 5' stroke='#fff' stroke-opacity='.5' stroke-width='1.1' stroke-linecap='round'/><circle cx='1' cy='8.4' r='1.6' fill='#000' fill-opacity='.5'/><circle cx='23.5' cy='6.4' r='1.6' fill='#000' fill-opacity='.5'/></svg>`);
/** The fine loops engraved on cards: one curve, turned a little at a time. */
const LOOP = `M${Array.from({ length: 181 }, (_, i) => { const t = (i / 180) * Math.PI * 2; const r = 132 + 58 * Math.cos(6 * t); return `${Math.round(r * Math.cos(t))} ${Math.round(r * Math.sin(t))}`; }).join('L')}z`;
const loops = (first: boolean) => `<svg class="wk-loops" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" stroke-width=".8" aria-hidden="true">${first ? `<g id="wk-loops"><path id="wk-loop" d="${LOOP}"/>${Array.from({ length: 17 }, (_, i) => `<use href="#wk-loop" transform="rotate(${Math.round(((i + 1) * 60) / 18 * 100) / 100}) scale(${(1 - (i + 1) * 0.034).toFixed(3)})"/>`).join('')}</g>` : '<use href="#wk-loops"/>'}</svg>`;

add({
  id: 'hero-wallet', kind: 'Heroes', fine: true, name: 'Leather wallet with cards to pull out', tags: 'fintech bank finance payment credit card money spend expenses receipt stitched texture tactile', height: 900, fonts: [], body: 'geist',
  palette: { bg: '#0f3f30', ink: '#fdf3df', accent: '#ff8552', soft: '#96501f' },
  css: ({ p }) => {
    const some = (rule: (i: number) => string) => [1, 2, 3].map(rule).join(', ');
    const words = on(p.soft, '#1d130c', '#fff3dc');
    const pale = words === '#fff3dc';
    const third = mix(p.bg, p.ink, 0.62);
    return `${base(p)}${button(pale ? '#fff3dc' : '#1d130c', pale ? '#2a170a' : '#ffffff')}${bar}
    --hide: ${p.soft}; --edge: ${mix(p.soft, '#000000', 0.48)};
    overflow: hidden; background: radial-gradient(90% 60% at 50% 34%, ${mix(p.bg, '#ffffff', 0.1)}, transparent), var(--bg);
    > input { position: absolute; opacity: 0; pointer-events: none; }
    .wk-cards, .wk-worn { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2.25rem; padding: 0 var(--side); }
    .wk-cards { align-items: end; height: 24rem; }
    .wk-cards label { --up: calc(100% - 7.25rem); container-type: inline-size; position: relative; aspect-ratio: 1.586; cursor: pointer; translate: 0 var(--up); rotate: var(--lean); transition: translate 600ms 60ms var(--out), rotate 600ms 60ms var(--out); animation: wk-draw 900ms var(--out) backwards; }
    .wk-cards label:nth-child(1) { --lean: -1.5deg; --c: var(--accent); --t: ${on(p.accent)}; }
    .wk-cards label:nth-child(2) { --lean: 1.1deg; --c: var(--ink); --t: ${on(p.ink)}; animation-delay: 90ms; }
    .wk-cards label:nth-child(3) { --lean: -0.7deg; --c: ${third}; --t: ${on(third)}; animation-delay: 180ms; }
    .wk-face { position: absolute; inset: 0; overflow: hidden; border-radius: 4.6cqw; background: linear-gradient(112deg, rgb(255 255 255 / 0.3), transparent 34% 64%, rgb(255 255 255 / 0.14)), var(--c); color: var(--t); box-shadow: inset 0 1.5px 0 rgb(255 255 255 / 0.55), inset 0 0 0 1px rgb(0 0 0 / 0.08), 0 0.2rem 0.4rem rgb(0 0 0 / 0.3), 0 -0.3rem 1.6rem rgb(0 0 0 / 0.22); font-size: max(0.6875rem, 4.1cqw); line-height: 1.2; }
    .wk-face > * { position: absolute; }
    .wk-face b { left: 1.05em; top: 0.9em; font-size: 1.5em; font-weight: 550; letter-spacing: -0.035em; } .wk-face small { left: 1.6em; top: 3.35em; font-size: 0.95em; opacity: 0.82; }
    .wk-tap { right: 1.6em; top: 1.5em; width: 1.75em; }
    .wk-chip { left: 1.6em; top: 41%; width: 2.8em; height: 2.15em; border-radius: 0.5em; background: linear-gradient(90deg, transparent 32%, rgb(0 0 0 / 0.3) 32% 35%, transparent 35% 65%, rgb(0 0 0 / 0.3) 65% 68%, transparent 68%), linear-gradient(transparent 47%, rgb(0 0 0 / 0.3) 47% 52%, transparent 52%), linear-gradient(120deg, #f5e6ba, #cda55a 60%, #f1dda4); box-shadow: 0 0 0 1px rgb(0 0 0 / 0.16); }
    .wk-left { left: 1.05em; bottom: 0.95em; font-size: 1.5em; font-weight: 550; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; } .wk-left i { font-style: normal; font-size: 0.64em; font-weight: 450; letter-spacing: 0; opacity: 0.82; }
    .wk-last { right: 1.6em; bottom: 1.55em; letter-spacing: 0.06em; font-variant-numeric: tabular-nums; }
    .wk-loops { right: -23%; top: -34%; width: 96%; opacity: 0.32; }
    .wk-slip { position: absolute; right: 7%; top: 1rem; width: 10.75rem; height: 11rem; padding: 1.05rem 0.95rem; color: #23211f; font-size: 0.8125rem; line-height: 1.4; rotate: 1.8deg; filter: drop-shadow(0 1px 2px rgb(0 0 0 / 0.32)); transition: translate 220ms ease-in; }
    .wk-slip::before { content: ''; position: absolute; z-index: -1; inset: 0; background: linear-gradient(100deg, #ffffff, #f4f3ef 60%, #fdfdfb); mask: conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) 50% / 0.6rem 100%; }
    .wk-slip b { display: block; font-weight: 600; } .wk-slip strong { display: block; margin-top: 0.1rem; font-size: 1.25rem; font-weight: 600; letter-spacing: -0.03em; line-height: 1.25; font-variant-numeric: tabular-nums; } .wk-slip em { display: flex; align-items: center; gap: 0.25rem; margin-top: 0.1rem; font-style: normal; } .wk-slip svg { width: 0.9rem; stroke-width: 2.2; color: ${inked(p.accent)}; }
    @media (hover: hover) { .wk-cards label:hover { --up: calc(100% - 8.1rem); } }
    ${some((i) => `#wk-card-${i}:checked ~ .wk-cards label:nth-child(${i})`)} { --up: 0.5rem; rotate: 0deg; transition-delay: 0s; .wk-slip { translate: 0 -8.6rem; transition: translate 620ms 260ms var(--out); animation: wk-slip 620ms 900ms var(--out) backwards; } }
    ${some((i) => `#wk-card-${i}:focus-visible ~ .wk-cards label:nth-child(${i}) .wk-face`)} { outline: 3px solid ${pale ? '#fff3dc' : '#1d130c'}; outline-offset: 3px; }
    .wk-leather { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 23.5rem; gap: 2rem 3.5rem; align-items: end; box-sizing: border-box; min-height: 27.5rem; padding: 9.5rem var(--side) 5rem; color: ${words}; background: radial-gradient(75% 90% at 32% 8%, ${pale ? 'rgb(255 226 188 / 0.2)' : 'rgb(255 255 255 / 0.6)'}, transparent 70%), linear-gradient(transparent 45%, rgb(30 8 0 / ${pale ? 0.42 : 0.12})), ${pale ? '' : 'linear-gradient(color-mix(in srgb, var(--hide) 55%, transparent) 0 0), '}${GRAIN}, var(--hide); background-blend-mode: normal, normal, ${pale ? '' : 'normal, '}multiply; box-shadow: 0 -0.7rem 1.1rem -0.2rem rgb(0 0 0 / 0.42); }
    .wk-leather::before, .wk-leather::after { content: ''; position: absolute; left: 0; right: 0; height: 2.5rem; background: ${stitch(pale ? mix('#fff3dc', p.soft, 0.08) : contrast(p.accent, p.soft) >= 2.5 ? p.accent : p.ink)} 0 1.35rem / 26px 14px repeat-x, linear-gradient(var(--edge), color-mix(in oklab, var(--edge) 70%, #fff) 28%, var(--edge) 85%, rgb(0 0 0 / 0.5)) 0 0 / 100% 0.5rem no-repeat, linear-gradient(rgb(255 255 255 / 0.22), transparent) 0 0.5rem / 100% 0.3rem no-repeat; }
    .wk-leather::before { top: 0; } .wk-leather::after { bottom: 0; scale: 1 -1; }
    .wk-worn { position: absolute; inset: 0 0 auto; height: 8.4rem; pointer-events: none; }
    .wk-worn i { border-radius: 0 0 1.3rem 1.3rem; background: linear-gradient(transparent 55%, rgb(255 236 214 / 0.07)); box-shadow: inset 0 -3px 4px -1px rgb(255 240 220 / 0.26), inset 0 0 14px rgb(255 240 220 / 0.05), 0 7px 9px -3px rgb(30 8 0 / 0.5); filter: blur(1.2px); mask: linear-gradient(transparent 2.6rem, #000 6.4rem); transition: opacity 500ms, translate 600ms var(--out); }
    ${some((i) => `#wk-card-${i}:checked ~ .wk-leather .wk-worn i:nth-child(${i})`)} { opacity: 0; translate: 0 -2rem; }
    h1 { max-width: 11.4em; font-size: clamp(2.75rem, 5.85vw, 5.375rem); line-height: 0.98; text-wrap: balance; ${pale ? 'background: linear-gradient(100deg, #fff6e2, #f0dcae 22%, #fffaf0 40%, #ecd6a4 62%, #fff4dc 80%, #e8d09a) text; color: transparent; filter: drop-shadow(0 -1px 0.5px rgb(30 8 0 / 0.75)) drop-shadow(0 1px 0 rgb(255 236 214 / 0.3));' : 'text-shadow: 0 1px 0 rgb(255 255 255 / 0.7);'} }
    .wk-copy { display: grid; gap: 1.5rem; } .wk-copy p { font-size: 1.125rem; line-height: 1.5; text-wrap: pretty; ${pale ? 'text-shadow: 0 -1px 1px rgb(30 8 0 / 0.55);' : ''} }
    .wk-do { display: flex; flex-wrap: wrap; gap: 0.6rem; }
    .wk-leather .wk-soft { box-shadow: inset 0 0 0 1px color-mix(in oklab, currentColor 34%, transparent); }
    @media (max-width: 64rem) { .wk-cards, .wk-worn { gap: 1.1rem; } .wk-cards { height: 20rem; } .wk-cards label { --up: calc(100% - 5.25rem); } .wk-worn { height: 5rem; } .wk-slip { right: 5%; } .wk-leather { grid-template-columns: minmax(0, 1fr); padding: 7rem var(--side) 5rem; } .wk-copy { max-width: 32rem; } }
    @media (max-width: 40rem) {
      .wk-cards, .wk-worn { gap: 0.6rem; } .wk-cards { height: 19.5rem; } .wk-cards label { aspect-ratio: 0.64; } .wk-worn { height: 6rem; }
      .wk-face { border-radius: 0.8rem; font-size: 0.8125rem; } .wk-face b { left: 0.75em; top: 0.75em; font-size: 1.15em; } .wk-face small { left: 0.9em; top: 2.5em; font-size: 0.92em; } .wk-tap { display: none; } .wk-chip { left: 0.9em; top: 45%; } .wk-left { left: 0.75em; bottom: 0.75em; font-size: 1.15em; } .wk-left i { display: block; } .wk-last { display: none; } .wk-loops { width: 190%; right: -90%; top: 20%; }
      .wk-slip { left: 6%; right: auto; width: 88%; height: 9rem; box-sizing: border-box; padding: 0.85rem 0.55rem; font-size: 0.75rem; span { display: none; } strong { font-size: 1rem; } em { gap: 0.15rem; font-size: 0.6875rem; white-space: nowrap; } svg { width: 0.75rem; } }
      ${some((i) => `#wk-card-${i}:checked ~ .wk-cards label:nth-child(${i})`)} { .wk-slip { translate: 0 -6.2rem; } }
      .wk-leather { padding: 6.5rem var(--side) 4.5rem; }
    }`;
  },
  after: '@keyframes wk-draw { from { translate: 0 105%; } }\n@keyframes wk-slip { from { translate: 0 0; } }',
  html: () => `
    <section class="wk-hero-wallet">
      ${menu('coin', 'Coppice', ['Cards', 'Expenses', 'Bills', 'Pricing'], 'Sign in', 'Open an account')}
      ${CARDS.map(({ team, left }, i) => `<input type="radio" name="wk-card" id="wk-card-${i + 1}" aria-label="${team} card, ${left} left"${i === 1 ? ' checked' : ''}>`).join('')}
      <div class="wk-cards">
        ${CARDS.map((c, i) => `<label for="wk-card-${i + 1}">
          <div class="wk-slip"><b>${c.shop}</b><span>${c.item}</span><strong>${c.paid}</strong><em>${icon('check')}In the books</em></div>
          <div class="wk-face">${loops(!i)}<b>${c.team}</b><small>${c.who}</small><svg class="wk-tap" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 8.5a8 8 0 0 1 0 7M10 6a13 13 0 0 1 0 12M14 3.5a18 18 0 0 1 0 17"/></svg><i class="wk-chip"></i><span class="wk-left">${c.left} <i>left</i></span><span class="wk-last">${c.last}</span></div>
        </label>`).join('\n        ')}
      </div>
      <div class="wk-leather">
        <div class="wk-worn" aria-hidden="true"><i></i><i></i><i></i></div>
        <h1>Company cards that do the books</h1>
        <div class="wk-copy">
          <p>Give every team a card with its own budget. Coppice collects the receipt, picks the account and closes the month.</p>
          <div class="wk-do"><a class="wk-btn" href="#">Open an account</a><a class="wk-btn wk-soft" href="#">See how it works</a></div>
        </div>
      </div>
    </section>`,
});
