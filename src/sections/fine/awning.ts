import { add, contrast } from '../kit.ts';
import { base, icon, mix, on } from './parts.ts';

/* ── A shop front for a header. The awning rolls down, and what the shop sells is printed on its stripes ── */

const STOCK: [name: string, about: string][] = [
  ['Fruit', 'Picked this morning'], ['Vegetables', 'From nine farms'], ['Bread', 'Out of the oven at five'], ['Dairy', 'Milk in glass bottles'], ['Coffee', 'Roasted on Tuesdays'], ['Flowers', 'Cut while you wait'],
];
const PLATE = '#010203';

add({
  id: 'header-awning', kind: 'Headers', fine: true, spill: true, name: 'Shop awning that rolls down', tags: 'navigation nav mega menu dropdown shop store grocer market stripes canvas print', height: 600, body: 'geist', fonts: ['news'], cast: ['strawberry', 'carrot', 'toast', 'milk', 'coffee', 'tulip'], style: 'lino',
  palette: { bg: '#15392c', ink: '#fff5e1', accent: '#cb3a25', soft: '#fff5e1' },
  css: ({ p }) => {
    const [red, cream] = [p.accent, p.soft];
    const [onRed, onCream] = [on(red, '#1a1410', '#fff8ea'), contrast(red, cream) >= 4.5 ? red : on(cream, '#1a1410', '#fff8ea')];
    const open = '&:has(#wk-awning:checked)';
    const shade = (hex: string) => mix(hex, '#1c0a12', 0.16);
    return `${base(p)}
    z-index: 10;
    .wk-fascia { position: relative; z-index: 2; display: flex; align-items: center; gap: 2.25rem; height: 5.75rem; padding: 0.3rem var(--side) 0.8rem; background: linear-gradient(${mix(p.bg, '#ffffff', 0.3)}, ${mix(p.bg, '#ffffff', 0.08)} 0.35rem, ${mix(p.bg, '#000000', 0.25)} 0.42rem, transparent 0.6rem), linear-gradient(rgb(255 255 255 / 0.09), transparent 60%), var(--bg); font-size: 1rem; font-weight: 500; }
    .wk-fascia::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 0.95rem; background: linear-gradient(${mix(p.bg, '#000000', 0.35)}, ${mix(p.bg, '#ffffff', 0.34)} 0.14rem, ${mix(p.bg, '#ffffff', 0.1)} 0.42rem, ${mix(p.bg, '#000000', 0.3)} 0.52rem, ${mix(p.bg, '#ffffff', 0.16)} 0.62rem, ${mix(p.bg, '#000000', 0.45)}); }
    .wk-brand { margin-right: auto; font: 600 2.15rem/1 Newsreader, Georgia, serif; letter-spacing: -0.03em; white-space: nowrap; text-shadow: ${[1, 2, 3].map((i) => `${i}px ${i}px 0 ${mix(red, '#1c0a12', i * 0.11)}`).join(', ')}, 5px 6px 5px rgb(0 0 0 / 0.4); }
    nav { display: flex; align-items: center; gap: 0.25rem; white-space: nowrap; } nav a, nav label { display: flex; align-items: center; gap: 0.4rem; height: 2.75rem; padding: 0 0.95rem; border-radius: 8px; cursor: pointer; transition: background-color 160ms; }
    @media (hover: hover) { nav a:hover, nav label:hover { background: color-mix(in oklab, currentColor 12%, transparent); } }
    nav svg { width: 1rem; transition: rotate 420ms var(--out); } ${open} nav svg { rotate: 180deg; }
    #wk-awning:focus-visible ~ nav label { outline: 2px solid var(--ink); outline-offset: -2px; }
    .wk-basket { display: flex; align-items: center; gap: 0.6rem; height: 2.75rem; padding: 0 0.6rem 0 1.1rem; border-radius: 8px; background: var(--ink); color: ${on(p.ink, mix(p.bg, '#000000', 0.2))}; font-weight: 600; white-space: nowrap; } .wk-basket b { display: grid; place-items: center; min-width: 1.6rem; height: 1.6rem; border-radius: 5px; background: ${red}; color: ${onRed}; font-size: 0.9375rem; font-weight: 600; font-variant-numeric: tabular-nums; }

    /* The clip hides the canvas that is still rolled up behind the board. */
    .wk-awning { position: absolute; top: 100%; left: 0; right: 0; height: 17rem; overflow-x: clip; clip-path: inset(0 0 -12rem); pointer-events: none; }
    .wk-awning::before { content: ''; position: absolute; inset: 0 0 -9rem; background: linear-gradient(rgb(22 14 30 / 0.34) 30%, rgb(22 14 30 / 0.2) 72%, transparent); opacity: 0; transition: opacity 600ms; } ${open} .wk-awning::before { opacity: 1; }
    .wk-roll { position: absolute; inset: -2.5rem 0 0; translate: 0 calc(-100% + 2.2rem); filter: drop-shadow(0 1rem 0.9rem rgb(22 14 30 / 0.3)); transition: translate 620ms cubic-bezier(0.5, 0, 0.2, 1); }
    ${open} .wk-roll { translate: 0 0; transition: translate 900ms cubic-bezier(0.3, 1.25, 0.5, 1); }
    .wk-cloth { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); transform: perspective(110rem) rotateX(17deg); transform-origin: 50% 0; } ${open} .wk-cloth { pointer-events: auto; }
    .wk-cloth > * { --c: ${red}; --d: ${shade(red)}; --t: ${onRed}; position: relative; display: grid; align-content: end; justify-items: center; gap: 0.15rem; padding: 0 0.6rem 1.5rem; background: linear-gradient(rgb(28 10 18 / 0.5) 2.4rem, rgb(28 10 18 / 0.12) 7rem, transparent 60%, rgb(255 255 255 / 0.14) 93%, rgb(28 10 18 / 0.28)), linear-gradient(90deg, rgb(28 10 18 / 0.16), transparent 5% 95%, rgb(28 10 18 / 0.13)), repeating-linear-gradient(rgb(255 255 255 / 0.07) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgb(28 10 18 / 0.05) 0 1px, transparent 1px 3px), var(--c); color: var(--t); text-align: center; line-height: 1.3; }
    .wk-cloth > :nth-child(even) { --c: ${cream}; --d: ${shade(cream)}; --t: ${onCream}; }
    .wk-cloth > *::after { content: ''; position: absolute; top: calc(100% - 1px); left: 0; right: 0; height: 3.1rem; border-radius: 0 0 50% 50% / 0 0 100% 100%; background: linear-gradient(rgb(28 10 18 / 0.3), transparent 0.7rem), linear-gradient(90deg, rgb(28 10 18 / 0.14), transparent 8% 92%, rgb(28 10 18 / 0.12)), var(--d); box-shadow: inset 0 -0.3rem 0 var(--t), inset 0 -0.38rem 0 rgb(28 10 18 / 0.2); transform-origin: 50% 0; visibility: visible; pointer-events: none; }
    ${open} .wk-cloth > *::after { animation: wk-flap 1300ms calc(var(--i) * 35ms + 200ms) ease-out backwards; }
    .wk-cloth a { visibility: hidden; transition: visibility 0s 500ms; } ${open} .wk-cloth a { visibility: visible; transition: none; }
    .wk-cloth svg { width: auto; height: 6.6rem; margin-bottom: 0.5rem; transition: rotate 300ms var(--out), scale 300ms var(--out); }
    .wk-cloth b { font-size: 1.125rem; font-weight: 600; letter-spacing: -0.02em; } .wk-cloth small { font-size: 0.875rem; text-wrap: balance; }
    @media (hover: hover) { .wk-cloth a:hover svg { rotate: -5deg; scale: 1.06; } .wk-cloth a:hover b { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; } }
    .wk-cloth a:focus-visible { outline: 3px solid var(--t); outline-offset: -8px; }
    .wk-also { display: none; }
    .wk-cord { position: absolute; z-index: -1; right: 4.5%; top: 100%; width: 2.75rem; height: 7.6rem; cursor: pointer; pointer-events: auto; background: linear-gradient(90deg, #cbb68c, #f7ecd2 45%, #a08a5e) 50% 0 / 3px 5.9rem no-repeat; transform-origin: 50% 0; }
    .wk-cord::after { content: ''; position: absolute; left: 50%; bottom: 0.2rem; width: 1.5rem; height: 1.5rem; margin-left: -0.75rem; border-radius: 50%; border: 0.26rem solid #d3a94f; box-shadow: inset 0 1px 1px #7d5c22, 0 1px 1px #7d5c22, inset 0 -1px 0 #fbeec0; }
    @media (hover: hover) { .wk-cord:hover { animation: wk-swing 1.1s ease-in-out; } }
    @media (max-width: 86rem) { .wk-cloth small { min-height: 2.6em; } }
    @media (max-width: 64rem) { .wk-cloth > * { padding: 0 0.35rem 4.1rem; } .wk-cloth small { display: none; } nav a { display: none; }
      .wk-awning { height: 20rem; } .wk-also { position: absolute; z-index: 1; left: 0; right: 0; bottom: 0; display: flex; justify-content: center; gap: 0.5rem; height: 3.25rem; align-items: center; background: linear-gradient(rgb(255 255 255 / 0.1), transparent), var(--bg); font-size: 1rem; font-weight: 500; visibility: hidden; transition: visibility 0s 500ms; } ${open} .wk-also { visibility: visible; transition: none; pointer-events: auto; } .wk-also a { padding: 0.6rem 1rem; } }
    @media (max-width: 44rem) {
      .wk-fascia { gap: 0.5rem; } .wk-brand { font-size: 1.6rem; } nav label { padding: 0 0.6rem; } .wk-basket { padding-left: 0.6rem; font-size: 0; gap: 0; }
      @media (max-width: 23rem) { .wk-brand { font-size: 1.35rem; } nav label { gap: 0.15rem; padding: 0 0.3rem; font-size: 0.9375rem; } }
      .wk-awning { height: 29rem; } .wk-cloth > a:nth-child(n + 6)::after { top: calc(100% + 3.25rem - 1px); } .wk-cloth { grid-template: repeat(3, minmax(0, 1fr)) 3.25rem / 1fr 1fr; padding-top: 2.5rem; background: linear-gradient(90deg, ${cream} 50%, ${red} 0); transform: none; } .wk-cloth > i { display: none; }
      .wk-cloth > a { padding: 0 0.35rem 0.7rem; background: linear-gradient(90deg, rgb(28 10 18 / 0.14), transparent 5% 95%, rgb(28 10 18 / 0.12)), var(--c); } .wk-cloth > a:nth-child(-n + 5)::after { display: none; } .wk-cloth svg { height: 4.6rem; margin-bottom: 0.3rem; } .wk-cloth b { font-size: 1.0625rem; } .wk-cloth small { display: block; min-height: 0; font-size: 0.8125rem; }
    }`;
  },
  after: '@keyframes wk-flap { 0% { transform: scaleY(0.5); } 38% { transform: scaleY(1.2); } 62% { transform: scaleY(0.92); } 82% { transform: scaleY(1.04); } 100% { transform: none; } }\n@keyframes wk-swing { 0%, 100% { rotate: 0deg; } 25% { rotate: 7deg; } 60% { rotate: -4deg; } 85% { rotate: 1.5deg; } }',
  html: ({ p, art }) => {
    const [onRed, onCream] = [on(p.accent, '#1a1410', '#fff8ea'), contrast(p.accent, p.soft) >= 4.5 ? p.accent : on(p.soft, '#1a1410', '#fff8ea')];
    // One ink on two cloths: what the plate leaves blank is the canvas showing through.
    const print = (i: number) => art(i, { ink: PLATE, motion: false }).trim().replaceAll('#ffffff', i % 2 ? p.accent : p.soft).replaceAll(PLATE, i % 2 ? onRed : onCream);
    return `
    <header class="wk-header-awning">
      <div class="wk-fascia">
        <a class="wk-brand" href="#">Finch Grocers</a>
        <input class="wk-seen" type="checkbox" role="switch" id="wk-awning" aria-label="Show what is in the shop">
        <nav aria-label="Main"><label for="wk-awning">In the shop ${icon('down')}</label><a href="#">Weekly box</a><a href="#">Recipes</a><a href="#">Visit us</a></nav>
        <a class="wk-basket" href="#">Basket <b>3</b></a>
      </div>
      <div class="wk-awning">
        <div class="wk-roll">
          <div class="wk-cloth">
            <i style="--i:0"></i>
            ${STOCK.map(([name, about], i) => `<a href="#" style="--i:${i + 1}">${print(i)}<b>${name}</b><small>${about}</small></a>`).join('\n            ')}
            <i style="--i:7"></i>
          </div>
          <div class="wk-also"><a href="#">Weekly box</a><a href="#">Recipes</a><a href="#">Visit us</a></div>
          <label class="wk-cord" for="wk-awning" aria-hidden="true"></label>
        </div>
      </div>
    </header>`;
  },
});
