import { add } from '../kit.ts';
import { bar, base, button, grain, icon, menu, mix } from './parts.ts';
import { hour, land, landAfter, landCss, landMoves } from './land.ts';

const RISE = '@keyframes wk-rise { from { opacity: 0; transform: translateY(var(--up, 1.25rem)); } }';
const words = `
    .wk-copy > * { animation: wk-rise 900ms var(--out) backwards; }
    .wk-copy > :nth-child(2) { animation-delay: 80ms; }
    .wk-copy > :nth-child(3) { animation-delay: 160ms; }`;

/* ── A product window in front of the mountains ── */

type Bar = [name: string, who: string, x: number, w: number, tint: string, state?: string];
const PLAN: [group: string, bars: Bar[]][] = [
  ['Hardware', [['Enclosure tooling', 'MO', 1, 27, 'a', 'Done'], ['Thermal testing', 'JR', 21, 23, 'b']]],
  ['Firmware', [['Bootloader', 'SA', 7, 20, 'c', 'Done'], ['Radio certification', 'KL', 46, 21, 'c'], ['Field updates', 'SA', 33, 26, 'a']]],
  ['Launch', [['Packaging', 'EV', 56, 18, 'd'], ['Pilot, 40 sites', 'MO', 69, 21, 'b']]],
];
add({
  id: 'hero-summit', kind: 'Heroes', fine: true, name: 'Product window over mountains', tags: 'saas software app window timeline landscape scenery planning centered', height: 920, fonts: ['news'], body: 'geist',
  palette: { bg: '#0f3142', ink: '#ffffff', accent: '#f6c08f', soft: '#6fa7b1' },
  css: ({ p }) => `${base(p, true)}${button('var(--ink)', 'var(--bg)')}${bar}${landCss}${landMoves('leave')}
    height: 57.5rem;
    &::after { content: ''; position: absolute; inset: 0; ${grain(0.35)} }
    .wk-copy { position: relative; z-index: 2; display: grid; justify-items: center; gap: 1.35rem; padding: 2.75rem 1.25rem 0; text-align: center; }
    h1 { max-width: 17ch; font-size: clamp(2.9rem, 6.2vw, 5.6rem); }
    .wk-copy p { max-width: 44ch; font-size: 1.1875rem; line-height: 1.45; opacity: 0.9; text-wrap: balance; }
    .wk-do { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.6rem; padding-top: 0.4rem; }
    .wk-window { position: absolute; z-index: 1; top: 30.5rem; left: 50%; width: min(70rem, 100% - 2 * clamp(1rem, 5vw, 4rem)); height: 34rem; display: grid; grid-template: 3rem 1fr / 13rem 1fr; overflow: hidden; translate: -50% 0; border-radius: 16px; background: #fff; color: #14181b; font-size: 0.8125rem; box-shadow: 0 0 0 1px rgb(6 20 28 / 0.12), 0 2px 6px rgb(6 20 28 / 0.18), 0 40px 80px -20px rgb(4 16 24 / 0.6); animation: wk-rise 1300ms 180ms var(--out) backwards; --up: 7rem; }
    .wk-window svg { width: 1rem; flex: none; }
    .wk-top { grid-column: 1 / -1; display: flex; align-items: center; gap: 0.6rem; padding: 0 0.9rem; border-bottom: 1px solid #e9ecee; font-weight: 550; }
    .wk-top i { font-style: normal; font-weight: 400; color: #6a7379; }
    .wk-tabs { display: flex; gap: 2px; margin: 0 auto; padding: 3px; border-radius: 9px; background: #f0f2f3; font-weight: 500; color: #5b646a; }
    .wk-tabs span { padding: 0.2rem 0.75rem; border-radius: 6px; }
    .wk-tabs :first-child { background: #fff; color: #14181b; box-shadow: 0 1px 2px rgb(0 0 0 / 0.12); }
    .wk-share { padding: 0.35rem 0.75rem; border-radius: 8px; background: #14181b; color: #fff; }
    .wk-side { display: grid; align-content: start; gap: 1px; padding: 0.75rem 0.6rem; border-right: 1px solid #e9ecee; background: #fafbfb; color: #4c555b; }
    .wk-side p { display: flex; align-items: center; gap: 0.55rem; padding: 0.42rem 0.55rem; border-radius: 8px; }
    .wk-side p.wk-now { background: #ebeeef; color: #14181b; font-weight: 550; }
    .wk-side b { margin-left: auto; font-weight: 500; color: #8a9298; }
    .wk-side small { padding: 1rem 0.55rem 0.3rem; color: #6a7379; font-size: 0.75rem; }
    .wk-side em { width: 0.6rem; height: 0.6rem; margin: 0 0.2rem; border-radius: 3px; background: var(--c); }
    .wk-plan { position: relative; min-width: 0; overflow: hidden; container-type: inline-size; background: repeating-linear-gradient(90deg, #eef1f2 0 1px, transparent 1px calc(100% / 12)); }
    .wk-weeks { display: grid; grid-template-columns: repeat(3, 1fr); height: 2.1rem; align-items: center; border-bottom: 1px solid #e9ecee; background: #fff; color: #6a7379; font-weight: 500; }
    .wk-weeks span { padding-left: 0.7rem; }
    .wk-plan h3 { padding: 0.75rem 0 0.3rem 0.7rem; font-size: 0.75rem; font-weight: 550; letter-spacing: 0; color: #6a7379; }
    .wk-row { position: relative; height: 2.45rem; }
    .wk-bar { position: absolute; top: 0.2rem; left: var(--x); display: flex; align-items: center; gap: 0.5rem; width: var(--w); height: 2.05rem; padding: 0 0.4rem 0 0.65rem; border-radius: 8px; background: color-mix(in oklab, var(--c) 24%, #fff); color: color-mix(in oklab, var(--c) 38%, #0c1316); font-weight: 550; white-space: nowrap; box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--c) 40%, transparent); }
    .wk-bar span { overflow: hidden; text-overflow: ellipsis; }
    .wk-bar u { margin-left: auto; display: grid; place-items: center; flex: none; width: 1.4rem; height: 1.4rem; border-radius: 50%; background: color-mix(in oklab, var(--c) 72%, #0c1316); color: #fff; font-size: 0.5625rem; text-decoration: none; letter-spacing: 0; }
    .wk-bar svg { width: 0.875rem; margin-right: -0.15rem; }
    .wk-a { --c: #3a8f86; } .wk-b { --c: ${mix(p.accent, '#c85a1e', 0.5)}; } .wk-c { --c: #3f78b5; } .wk-d { --c: #b5527a; }
    .wk-today { position: absolute; inset: 0.5rem auto 0 43%; width: 1.5px; background: #d8442f; }
    .wk-today::before { content: 'Today'; position: absolute; top: 0; left: 0; translate: -50% 0; padding: 0.1rem 0.45rem; border-radius: 6px; background: #d8442f; color: #fff; font-size: 0.6875rem; font-weight: 550; }
    .wk-late { animation: wk-late 10s 1.6s cubic-bezier(0.65, 0, 0.35, 1) infinite; }
    .wk-moved { animation: wk-moved 10s 1.6s cubic-bezier(0.65, 0, 0.35, 1) infinite; }
    .wk-toast { position: absolute; z-index: 2; left: 50%; bottom: 7.6rem; display: flex; align-items: center; gap: 0.6rem; translate: -50% 0; padding: 0.55rem 0.6rem 0.55rem 0.8rem; border-radius: 11px; background: #14181b; color: #fff; white-space: nowrap; box-shadow: 0 12px 30px -8px rgb(4 16 24 / 0.5); animation: wk-toast 10s 1.6s infinite; }
    .wk-toast b { padding: 0.2rem 0.55rem; border-radius: 6px; background: rgb(255 255 255 / 0.14); font-weight: 550; }
    @media (max-width: 60rem) {
      .wk-window { grid-template-columns: 1fr; left: 1rem; width: 46rem; translate: 0 0; }
      .wk-side { display: none; }
      .wk-tabs { margin: 0 0 0 auto; }
    }
    @media (max-width: 48rem) { height: 50rem; .wk-window { top: 29rem; } .wk-toast { left: 0.8rem; translate: 0 0; bottom: 14rem; } }`,
  after: `${RISE}\n${landAfter}
@keyframes wk-late { 0%, 14%, 92%, 100% { width: var(--w); } 22%, 84% { width: calc(var(--w) + 8.34cqw); } }
@keyframes wk-moved { 0%, 20%, 92%, 100% { transform: none; } 29%, 84% { transform: translateX(8.34cqw); } }
@keyframes wk-toast { 0%, 27% { opacity: 0; transform: translateY(0.75rem); } 32%, 78% { opacity: 1; transform: none; } 83%, 100% { opacity: 0; transform: translateY(0.75rem); } }`,
  html: ({ p }) => `
    <section class="wk-hero-summit">
      ${land({ id: 'wk-summit', ...hour(p, '#02080b', 0.62), horizon: 0.66, disc: [1330, 0.46, 38], seed: 'kestrel' })}
      ${menu('summit', 'Meridian', ['Product', 'Customers', 'Pricing', 'Changelog'], 'Sign in', 'Book a demo')}
      <div class="wk-copy">
        <h1>One plan that moves with the work</h1>
        <p>Meridian puts hardware, firmware and launch on one timeline. When a date slips, everything after it moves too.</p>
        <div class="wk-do"><a class="wk-btn" href="#">Start planning ${icon('arrow')}</a><a class="wk-btn wk-soft" href="#">See a sample plan</a></div>
      </div>
      <div class="wk-window" role="img" aria-label="A launch plan in Meridian. Thermal testing runs over, and two later dates move with it.">
        <div class="wk-top"><i>Plans</i> Atlas sensor<div class="wk-tabs"><span>Timeline</span><span>Board</span><span>Table</span></div><span class="wk-share">Share</span></div>
        <div class="wk-side">
          <p>${icon('search')}Search</p><p>${icon('inbox')}Inbox<b>3</b></p><p class="wk-now">${icon('time')}Plans</p><p>${icon('chart')}Reports</p>
          <small>Teams</small><p class="wk-a"><em></em>Hardware</p><p class="wk-c"><em></em>Firmware</p><p class="wk-d"><em></em>Launch</p>
        </div>
        <div class="wk-plan">
          <div class="wk-weeks"><span>March</span><span>April</span><span>May</span></div>
          ${PLAN.map(([group, bars]) => `<h3>${group}</h3>${bars.map(([name, who, x, w, tint, state]) => `<div class="wk-row"><div class="wk-bar wk-${tint}${name === 'Thermal testing' ? ' wk-late' : /^(Radio|Pilot)/.test(name) ? ' wk-moved' : ''}" style="--x:${x}%;--w:${w}%"><span>${name}</span>${state ? icon('check') : ''}<u>${who}</u></div></div>`).join('')}`).join('\n          ')}
          <div class="wk-today"></div>
          <div class="wk-toast">Thermal testing ran over. 2 dates moved.<b>Undo</b></div>
        </div>
      </div>
    </section>`,
});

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
