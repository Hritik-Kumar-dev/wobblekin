import { add, contrast, on } from '../kit.ts';
import { base, button, mix } from './parts.ts';
import { light } from '../../lib/color.ts';

/* ── Prices on a split-flap board: switch to yearly and every flap that has to change falls over ── */

type Fare = [name: string, people: string, monthly: number, yearly: number, act: string, gives: string];
const FARES: Fare[] = [
  ['Solo', '1 person', 9, 7, 'Start with Solo', '3 active plans, 10 GB of files, calendar sync, help by email'],
  ['Team', 'Up to 40', 24, 19, 'Try Team free', 'Unlimited plans, 200 GB of files, guest access, replies within a day'],
  ['Company', 'Any number', 48, 39, 'Talk to us', 'Everything in Team, single sign-on, an audit log, your own data region'],
];
/** One line of flaps. A cell knows what it shows now and, if that changes, what it shows on the other setting. */
const flaps = (size: number, now: string, then = now, from = 0) => [...now.toUpperCase().padEnd(size)].map((a, i) => {
  const b = then.toUpperCase().padEnd(size)[i];
  return `<i${a === b ? '' : ' class="wk-f"'} style="--a:'${a}'${a === b ? '' : `;--b:'${b}'`};--n:${from + i}"><b></b></i>`;
}).join('');
/** Two sets of the same falls: a new name is what starts an animation again. */
const FALLS = ['', '-again'].map((n) => `@keyframes wk-fall${n} { from { visibility: visible; } to { visibility: visible; transform: rotateX(-180deg); } }
@keyframes wk-old${n} { 0% { content: var(--from); } 20% { content: var(--1); } 40% { content: var(--2); } 60% { content: var(--3); } 80%, 100% { content: var(--4); } }
@keyframes wk-new${n} { 0% { content: var(--1); } 20% { content: var(--2); } 40% { content: var(--3); } 60% { content: var(--4); } 80%, 100% { content: var(--to); } }`).join('\n');
const falling = (at: string, n = '') => `${at} b { animation-name: wk-fall${n}; } ${at}::before, ${at} b::after { animation-name: wk-new${n}; } ${at}::after, ${at} b::before { animation-name: wk-old${n}; }`;

// The board starts empty and fills up. After that a flap falls from what it showed: focus on the switch tells the two apart.
add({
  id: 'pricing-switch', kind: 'Pricing and questions', fine: true, name: 'Prices on a departure board', tags: 'plans price toggle monthly yearly split flap airport board sign saas', height: 950, body: 'geist', fonts: [],
  palette: { bg: '#ffc60b', ink: '#17140c', accent: '#ffd23e', soft: '#2c2922' }, after: FALLS,
  css: ({ p }) => {
    const dark = light(p.bg) < 0.45;
    const board = dark ? mix(p.bg, '#000000', 0.55) : mix(p.ink, '#000000', 0.2);
    const words = on(p.soft, '#14130f', '#fbf8ee');
    const loud = contrast(p.accent, p.soft) >= 4.5 ? 'var(--accent)' : words;
    const print = on(board, '#14130f', '#fbf8ee');
    return `${base(p)}${button(contrast(p.accent, board) >= 4.5 ? 'var(--accent)' : print, contrast(p.accent, board) >= 4.5 ? on(p.accent) : board)}
    display: grid; gap: 3.25rem; padding: 0 var(--side) 5.5rem;
    .wk-board { position: relative; container-type: inline-size; margin-top: 4.25rem; padding: 0.4rem 2rem 0.9rem; border-radius: 12px; background: linear-gradient(${mix(board, '#ffffff', 0.07)}, ${board} 5rem); color: ${print}; box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.2), inset 0 0 0 1px rgb(255 255 255 / 0.05), 0 2px 3px rgb(0 0 0 / 0.3), 0 3.5rem 4rem -2.25rem color-mix(in srgb, ${mix(p.bg, '#1a0800', dark ? 0.85 : 0.5)} 62%, transparent); }
    .wk-board::before, .wk-board::after { content: ''; position: absolute; bottom: 100%; left: 11%; width: 0.75rem; height: 5rem; background: linear-gradient(90deg, ${board}, ${mix(board, '#ffffff', 0.3)} 35%, ${board} 80%); }
    .wk-board::after { left: auto; right: 11%; }
    .wk-heads, .wk-row { --W: 5.22cqw; --S: 2.3cqw; display: grid; grid-template-columns: calc(var(--W) * 7) calc(var(--W) * 3) calc(var(--S) * 10) 1fr; column-gap: 3.4cqw; align-items: center; }
    .wk-heads { height: 2.9rem; font-size: 0.875rem; color: color-mix(in oklab, ${print} 62%, ${board}); }
    .wk-row { row-gap: 0.95rem; padding: 1.35rem 0 1.2rem; border-top: 1px solid color-mix(in oklab, ${print} 13%, ${board}); }
    .wk-row h3 { font-size: inherit; line-height: inherit; }
    .wk-line { display: flex; }
    .wk-row .wk-btn { justify-self: end; min-width: 9.5rem; border-radius: 7px; }
    .wk-gives { grid-column: 1 / -1; color: color-mix(in oklab, ${print} 74%, ${board}); font-size: 0.9375rem; }
    .wk-terms { display: grid; gap: calc(var(--W) * 0.075); }
    i { --w: var(--W); --to: var(--a); --from: ''; --1: 'R'; --2: '4'; --3: 'N'; --4: 'K'; --t: calc(var(--n) * 24ms + var(--r) * 140ms); position: relative; flex: none; width: calc(var(--w) * 0.955); height: calc(var(--w) * 1.42); margin-right: calc(var(--w) * 0.045); perspective: calc(var(--w) * 6); background: linear-gradient(90deg, #8d8a82 0 3.5%, transparent 0 96.5%, #8d8a82 0) center / 100% 9% no-repeat; font: 500 calc(var(--w) * 1.13)/calc(var(--w) * 1.42) Geist, system-ui, sans-serif; letter-spacing: 0; text-align: center; color: ${words}; }
    i:nth-child(3n) { --1: 'E'; --2: 'B'; --3: '8'; --4: 'O'; } i:nth-child(3n + 1) { --1: '2'; --2: 'L'; --3: 'S'; --4: 'D'; }
    .wk-price i { --1: '3'; --2: '8'; --3: '1'; --4: '6'; color: ${loud}; }
    .wk-terms i { --w: var(--S); height: calc(var(--W) * 0.6725); font-size: calc(var(--w) * 1.02); line-height: calc(var(--W) * 0.6725); }
    .wk-bill i { color: ${loud}; }
    &:has(.wk-switch :focus) .wk-f { --from: var(--b); }
    &:has(#wk-yearly:checked) .wk-f { --to: var(--b); --from: var(--a); }
    i::before, i::after, b::before, b::after { content: var(--to); position: absolute; inset: 0; background: linear-gradient(${mix(p.soft, '#ffffff', 0.13)}, ${mix(p.soft, '#ffffff', 0.02)} 49%, ${mix(p.soft, '#000000', 0.3)} 50%, ${mix(p.soft, '#000000', 0.06)} 82%); animation: 420ms var(--t) step-end backwards; }
    i, i::before, i::after, b::before, b::after { white-space: pre; }
    i::before, b::before { clip-path: polygon(0 3%, 3% 0, 97% 0, 100% 3%, 100% 43%, 94% 43%, 94% 49%, 6% 49%, 6% 43%, 0 43%); }
    i::after, b::after { clip-path: polygon(0 57%, 6% 57%, 6% 51%, 94% 51%, 94% 57%, 100% 57%, 100% 97%, 97% 100%, 3% 100%, 0 97%); }
    b { position: absolute; inset: 0; z-index: 1; visibility: hidden; font-weight: inherit; transform-style: preserve-3d; animation: 84ms var(--t) linear 5 backwards; }
    b::before, b::after { backface-visibility: hidden; } b::after { transform: rotateX(180deg); }
    ${falling('i')}
    ${falling('&:has(#wk-yearly:checked) .wk-f', '-again')}
    &:has(#wk-yearly:checked) .wk-m, &:not(:has(#wk-yearly:checked)) .wk-y { display: none; }
    .wk-say { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 1.5rem 4rem; align-items: end; }
    h2 { max-width: 13ch; font-size: clamp(2.75rem, 5.6vw, 5rem); letter-spacing: -0.05em; line-height: 0.95; }
    .wk-bills { display: grid; gap: 1.1rem; max-width: 24rem; }
    .wk-bills p { font-size: 1.0625rem; }
    .wk-switch { position: relative; display: grid; grid-template-columns: 1fr 1fr; padding: 5px; border-radius: 12px; background: ${dark ? board : 'var(--ink)'}; color: ${dark ? 'var(--ink)' : 'var(--bg)'}; font-size: 1.125rem; font-weight: 550; }
    .wk-switch::before { content: ''; position: absolute; inset: 5px 50% 5px 5px; border-radius: 8px; background: ${dark ? 'var(--ink)' : 'var(--bg)'}; transition: transform 420ms var(--out); }
    &:has(#wk-yearly:checked) .wk-switch::before { transform: translateX(100%); }
    .wk-switch input { position: absolute; opacity: 0; }
    .wk-switch label { position: relative; display: grid; place-items: center; min-height: 3.25rem; padding: 0 1.75rem; border-radius: 8px; cursor: pointer; transition: color 240ms; }
    .wk-switch label:has(:checked) { color: ${dark ? 'var(--bg)' : 'var(--ink)'}; }
    .wk-switch label:has(:focus-visible) { outline: 2px solid currentColor; outline-offset: -5px; }
    @media (max-width: 66rem) {
      .wk-row { --W: 9.5cqw; --S: 4.1cqw; grid-template-columns: calc(var(--W) * 7) calc(var(--W) * 3); column-gap: 5cqw; } .wk-heads { display: none; } .wk-row:nth-of-type(1) { border: 0; }
      .wk-terms { gap: 0.3rem; } .wk-terms i { height: calc(var(--w) * 1.42); line-height: calc(var(--w) * 1.42); }
    }
    @media (max-width: 48rem) {
      gap: 2.5rem; padding-block: 4rem; .wk-say { order: -1; grid-template-columns: minmax(0, 1fr); } .wk-bills { max-width: none; }
      .wk-board { margin: 0 -0.75rem; padding: 0.25rem 1rem; } .wk-board::before, .wk-board::after { display: none; }
      .wk-row { --W: 14.2cqw; --S: 4.95cqw; grid-template-columns: calc(var(--W) * 3) 1fr; column-gap: 4.5cqw; padding: 1.5rem 0; } .wk-row h3, .wk-row .wk-btn { grid-column: 1 / -1; } .wk-row .wk-btn { justify-self: stretch; order: 1; }
    }`;
  },
  html: () => `
    <section class="wk-pricing-switch">
      <div class="wk-board">
        <div class="wk-heads" aria-hidden="true"><span>Plan</span><span>Each, a month</span><span>People and billing</span></div>
        ${FARES.map(([name, people, monthly, yearly, act, gives], r) => {
          const price = (n: number) => `$${String(n).padStart(2)}`;
          return `<article class="wk-row" style="--r:${r}">
          <h3><span class="wk-seen">${name}</span><span class="wk-line" aria-hidden="true">${flaps(7, name)}</span></h3>
          <p class="wk-price"><span class="wk-seen wk-m">${monthly} dollars each, a month</span><span class="wk-seen wk-y">${yearly} dollars each, a month, billed yearly</span><span class="wk-line" aria-hidden="true">${flaps(3, price(monthly), price(yearly), 7)}</span></p>
          <p class="wk-terms"><span class="wk-seen">${people}</span><span class="wk-line" aria-hidden="true">${flaps(10, people, people, 9)}</span><span class="wk-line wk-bill" aria-hidden="true">${flaps(10, 'Monthly', `Save $${(monthly - yearly) * 12}`, 11)}</span></p>
          <a class="wk-btn" href="#">${act}</a>
          <p class="wk-gives">${gives}</p>
        </article>`;
        }).join('\n        ')}
      </div>
      <div class="wk-say">
        <h2>Every fare is on the board</h2>
        <div class="wk-bills"><p>Prices are per person, each month. Yearly takes about a fifth off.</p><div class="wk-switch" role="radiogroup" aria-label="Billing"><label><input type="radio" name="wk-billing" id="wk-monthly" checked>Monthly</label><label><input type="radio" name="wk-billing" id="wk-yearly">Yearly</label></div></div>
      </div>
    </section>`,
});
