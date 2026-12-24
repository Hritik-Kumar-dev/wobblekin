import { add } from '../kit.ts';
import { bar, base, button, grain, icon, mark, mix, on } from './parts.ts';
import type { IconName } from './parts.ts';
import { hour, land, landAfter, landCss, landMoves, under } from './land.ts';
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

/* ── A menu bar that opens ── */

const SHELF: [title: string, about: string, glyph: IconName][] = [
  ['Timeline', 'Dates that move together', 'time'], ['Reports', 'Friday, written for you', 'chart'], ['Inbox', 'Only what needs you', 'inbox'], ['Guests', 'Share one plan, not all', 'user'],
];
add({
  id: 'header-glass', kind: 'Headers', fine: true, spill: true, name: 'Glass menu bar that opens', tags: 'navigation nav mega menu dropdown floating blur glass', height: 560, body: 'geist', fonts: ['news'],
  palette: { bg: '#dfe9ea', ink: '#101a1d', accent: '#175c66', soft: '#ffffff' },
  css: ({ p }) => `${base(p)}${button('var(--ink)', 'var(--soft)')}${bar}${landCss}
    z-index: 10; padding: 1.25rem clamp(0.75rem, 4vw, 3rem);
    .wk-nav { justify-content: space-between; gap: 1rem; max-width: 72rem; height: 3.9rem; margin: 0 auto; padding: 0 0.55rem 0 1.25rem; border-radius: 20px; background: color-mix(in oklab, var(--soft) 74%, transparent); color: ${on(p.soft, '#101a1d')}; backdrop-filter: blur(22px) saturate(1.5); box-shadow: 0 0 0 1px color-mix(in oklab, var(--ink) 7%, transparent), inset 0 1px 0 rgb(255 255 255 / 0.6), 0 16px 40px -18px color-mix(in srgb, color-mix(in oklab, var(--accent) 35%, #000) 45%, transparent); }
    .wk-nav nav { flex: none; gap: 0.15rem; }
    .wk-nav nav > a, .wk-menu > button { display: flex; align-items: center; gap: 0.3rem; height: 2.4rem; padding: 0 0.85rem; border: 0; border-radius: 11px; background: none; font-weight: 500; opacity: 1; cursor: pointer; transition: background-color 160ms; }
    .wk-nav nav > a:hover, .wk-menu:hover > button, .wk-menu:focus-within > button { background: color-mix(in oklab, currentColor 8%, transparent); }
    .wk-menu > button svg { width: 0.95rem; opacity: 0.6; transition: rotate 300ms var(--out); }
    .wk-end { display: flex; align-items: center; gap: 1rem; } .wk-end .wk-btn { min-height: 2.75rem; border-radius: 13px; } .wk-end > a:first-child { font-weight: 500; }
    .wk-drop { position: absolute; left: 0; right: 0; white-space: normal; top: calc(100% + 0.6rem); display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 0.5rem; padding: 0.6rem; border-radius: 24px; background: color-mix(in oklab, var(--soft) 94%, transparent); backdrop-filter: blur(22px); box-shadow: 0 0 0 1px color-mix(in oklab, var(--ink) 7%, transparent), 0 40px 80px -30px color-mix(in srgb, color-mix(in oklab, var(--accent) 35%, #000) 45%, transparent); }
    .wk-drop::before { content: ''; position: absolute; inset: -0.75rem 0 auto; height: 0.75rem; }
    .wk-drop ul { display: grid; grid-template-columns: 1fr 1fr; gap: 0.25rem; }
    .wk-drop li a { display: grid; grid-template-columns: 2.75rem 1fr; align-content: center; column-gap: 0.9rem; height: 100%; min-height: 6.5rem; padding: 1rem; border-radius: 16px; font-weight: 550; transition: background-color 160ms; }
    .wk-drop li a:hover { background: color-mix(in oklab, currentColor 5%, transparent); }
    .wk-drop li i { grid-row: span 2; align-self: center; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 13px; background: color-mix(in oklab, var(--accent) 12%, transparent); color: ${light(p.soft) > 0.5 ? 'color-mix(in oklab, var(--accent) 85%, #000)' : 'var(--accent)'}; } .wk-drop li svg { width: 1.3rem; }
    .wk-drop small { font-size: 0.875rem; font-weight: 400; opacity: 0.68; }
    .wk-story { position: relative; overflow: hidden; min-height: 15rem; padding: 1.4rem; border-radius: 17px; color: #fff; font: 400 1.6rem/1.1 Newsreader, Georgia, serif; letter-spacing: -0.025em; }
    .wk-story .wk-land { transition: scale 900ms var(--out); } .wk-story .wk-land * { animation: none; } .wk-story:hover .wk-land { scale: 1.05; }
    .wk-story span { position: relative; display: block; max-width: 13ch; }
    .wk-menu .wk-drop { opacity: 0; visibility: hidden; transform: translateY(-0.6rem) scale(0.985); transform-origin: 40% 0; transition: opacity 180ms, transform 380ms var(--out), visibility 0s 200ms; }
    .wk-menu:hover .wk-drop, .wk-menu:focus-within .wk-drop, .wk-nav:not(:hover, :focus-within) .wk-open .wk-drop { opacity: 1; visibility: visible; transform: none; transition-delay: 0s; }
    .wk-menu:hover > button svg, .wk-menu:focus-within > button svg { rotate: 180deg; }
    @media (max-width: 56rem) { .wk-nav nav > a, .wk-end > a:first-child { display: none; } .wk-nav nav { display: flex; margin-left: auto; } .wk-drop, .wk-drop ul { grid-template-columns: minmax(0, 1fr); } .wk-drop li a { min-height: 4rem; padding: 0.6rem; } .wk-story { min-height: 9rem; } }`,
  html: ({ p }) => `
    <div class="wk-header-glass">
      <header class="wk-nav">
        <a class="wk-brand" href="#">${mark('summit')}Meridian</a>
        <nav aria-label="Main">
          <div class="wk-menu"><button type="button" aria-haspopup="true">Product ${icon('down')}</button>
            <div class="wk-drop">
              <ul>${SHELF.map(([title, about, glyph]) => `<li><a href="#"><i>${icon(glyph)}</i>${title}<small>${about}</small></a></li>`).join('')}</ul>
              <a class="wk-story" href="#">${land({ id: 'wk-menu', sky: under(mix(p.accent, '#04161a', 0.35)), mid: mix(p.accent, p.bg, 0.6), glow: '#ffdcb2', dark: mix(p.accent, '#02090b', 0.75), horizon: 0.56, disc: [1050, 0.42, 60], seed: 'finch', ridges: 5 })}<span>How a clinic planned its busiest week</span></a>
            </div>
          </div>
          <a href="#">Customers</a><a href="#">Pricing</a><a href="#">Guides</a>
        </nav>
        <div class="wk-end"><a href="#">Sign in</a><a class="wk-btn" href="#">Start free</a></div>
      </header>
    </div>`,
});
