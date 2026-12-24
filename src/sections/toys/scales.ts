import { add, btnCss, mix, on, shapeOf } from '../kit.ts';
import { spring } from './parts.ts';

// Prices by weight. Three enamel scales on a kitchen shelf: the animal is the size of the plan and the needle
// points at what it costs. Pay by the year and all three needles swing back a little.

interface Plan { name: string; month: number; year: number; unit: string; list: string[]; cta: string; /** How tall the animal stands, and how far the pan goes down under it, in parts of a scale 100 wide. */ tall: number; sink: number }
const PLANS: Plan[] = [
  { name: 'Mouse', month: 0, year: 0, unit: 'for one person', list: ['3 projects', '1 GB of files', 'Community help'], cta: 'Start small', tall: 36, sink: 0 },
  { name: 'Bear', month: 12, year: 10, unit: 'per person, each month', list: ['Unlimited projects', '100 GB of files', 'Replies in a day'], cta: 'Choose Bear', tall: 51, sink: 2.2 },
  { name: 'Elephant', month: 49, year: 41, unit: 'per person, each month', list: ['Everything in Bear', 'Full history, never forgotten', 'A person to call'], cta: 'Choose Elephant', tall: 58, sink: 5.5 },
];
/** The dial goes round once from 0 to 60 dollars. */
const turn = (price: number) => price * 6;
const ticks = (step: number, from: number) => Array.from({ length: 60 / step }, (_, i) => {
  const a = (i * step * 6 * Math.PI) / 180;
  const at = (r: number) => `${(160 + Math.sin(a) * r).toFixed(1)} ${(142 - Math.cos(a) * r).toFixed(1)}`;
  return `M${at(from)}L${at(88)}`;
}).join('');
const numbers = [0, 10, 20, 30, 40, 50].map((v) => {
  const a = (v * 6 * Math.PI) / 180;
  return `<text x="${(160 + Math.sin(a) * 61).toFixed(1)}" y="${(142 - Math.cos(a) * 61 + 7).toFixed(1)}">${v}</text>`;
}).join('');

add({
  id: 'pricing-sizes', kind: 'Pricing and questions', name: 'Prices by weight', tags: 'plans tiers cost compare scales kitchen monthly yearly', height: 1104, fonts: ['capra'], toy: true,
  palette: { bg: '#bfe0d6', ink: '#17332c', accent: '#e4472f', soft: '#fff4dc' }, style: 'candy', cast: ['mouse', 'bear', 'elephant'],
  css: ({ p, cast, style, dark }) => {
    const swing = spring();
    const coats = [p.soft, p.accent, dark ? mix(p.bg, '#ffffff', 0.32) : p.ink];
    const wood = dark ? mix('#7b4a22', p.bg, 0.3) : '#c98b4c';
    return `${btnCss('0.8rem')}
    box-sizing: border-box; padding: 4rem 0 4.5rem; isolation: isolate;
    background: radial-gradient(60rem 36rem at 50% 30%, rgb(255 255 255 / ${dark ? 0.1 : 0.4}), transparent 75%), linear-gradient(rgb(255 255 255 / ${dark ? 0.07 : 0.5}) 0.12rem, transparent 0.12rem calc(100% - 0.12rem), rgb(0 0 0 / ${dark ? 0.35 : 0.1}) 0) 50% 0 / 6rem 6rem, linear-gradient(90deg, rgb(255 255 255 / ${dark ? 0.05 : 0.4}) 0.12rem, transparent 0.12rem calc(100% - 0.12rem), rgb(0 0 0 / ${dark ? 0.35 : 0.1}) 0) 50% 0 / 6rem 6rem, var(--bg);
    .wk-top { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 1.5rem 3rem; max-width: 74rem; margin: 0 auto; padding: 0 1.25rem; }
    h2 { font: 400 clamp(3rem, 6vw, 5.6rem)/0.95 Caprasimo, serif; letter-spacing: -0.03em; }
    fieldset { position: relative; display: grid; grid-template-columns: 1fr 1fr; min-width: 0; margin: 0; padding: 0.35rem; border: 0; border-radius: 999px; background: ${p.soft}; color: ${on(p.soft)}; box-shadow: inset 0 0.2rem 0.4rem rgb(0 0 0 / 0.28), 0 1px 0 rgb(255 255 255 / 0.5); }
    fieldset label { position: relative; z-index: 1; display: grid; place-items: center; min-height: 3rem; padding: 0 1.6rem; font-weight: 700; cursor: pointer; transition: color 200ms; }
    fieldset input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    fieldset::after { content: ''; position: absolute; inset: 0.35rem 50% 0.35rem 0.35rem; border-radius: 999px; background: linear-gradient(rgb(255 255 255 / 0.3), transparent 45%), var(--accent); box-shadow: 0 0.2rem 0.4rem rgb(0 0 0 / 0.35); transition: translate 420ms cubic-bezier(0.34, 1.4, 0.64, 1); }
    fieldset label:has(:checked) { color: ${on(p.accent)}; }
    fieldset:has(#wk-by-year:checked)::after { translate: 100% 0; }
    fieldset label:has(:focus-visible) { outline: 3px solid currentColor; outline-offset: -6px; border-radius: 999px; }

    .wk-plans { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 1.5rem; max-width: 76rem; margin: 0 auto; padding: 0 1.25rem; }
    .wk-plan { position: relative; display: grid; grid-template-rows: 37rem 1fr; }
    .wk-plan::before { content: ''; position: absolute; z-index: -1; left: -50vw; right: -50vw; top: 36rem; height: 1.9rem; background: linear-gradient(rgb(255 255 255 / 0.4) 0.16rem, transparent 0 0.75rem, rgb(0 0 0 / 0.22) 0), repeating-linear-gradient(90deg, rgb(60 20 0 / 0.1) 0 3px, transparent 3px 17px, rgb(60 20 0 / 0.07) 17px 19px, transparent 19px 41px), ${wood}; box-shadow: 0 1.4rem 1.6rem -0.6rem rgb(0 0 0 / 0.36); }
    .wk-scale { position: relative; align-self: end; justify-self: center; width: min(20rem, 100%); container-type: inline-size; }
    .wk-scale > svg { position: relative; z-index: 1; }
    .wk-coat { fill: var(--coat); }
    .wk-pan { position: relative; z-index: 0; display: grid; justify-items: center; width: 100%; margin-bottom: -3cqw; translate: 0 var(--sink); transition: translate 1500ms ${swing}; }
    .wk-pan > div { position: relative; z-index: 1; width: var(--size); margin-bottom: -2.7cqw; cursor: grab; animation: wk-drop 900ms calc(var(--i) * 160ms) cubic-bezier(0.5, 0, 0.7, 0.6) backwards; }
    .wk-pan > div > svg { transform-origin: 50% 100%; transition: transform 900ms ${swing}; }
    .wk-pan::before { content: ''; width: 88%; height: 7.5cqw; order: 2; border-radius: 0.5rem 0.5rem 50% 50% / 0.35rem 0.35rem 100% 100%; background: linear-gradient(rgb(255 255 255 / 0.9) 0.16rem, transparent 0.2rem), linear-gradient(90deg, #7e8b92, #f4f8f9 22%, #a9b5ba 48%, #eef3f4 70%, #77848b); }
    .wk-pan::after { content: ''; order: 3; width: 17cqw; height: 13cqw; background: linear-gradient(90deg, #6d7a81, #f4f8f9 35%, #97a4aa 70%, #5d696f); }
    .wk-needle { transform-origin: 160px 142px; transform: rotate(calc(var(--turn) + var(--push, 0deg))); transition: transform 1700ms ${swing}; animation: wk-weigh 2200ms calc(var(--i) * 160ms + 700ms) ${swing} backwards; }
    text { font: 700 19px Onest, sans-serif; text-anchor: middle; fill: #2a2f33; }
    .wk-tag { position: absolute; z-index: 2; inset: auto 14% 8%; display: flex; align-items: baseline; justify-content: space-between; color: var(--words); }
    h3 { font: 400 8.6cqw/1 Caprasimo, serif; }
    .wk-price { position: relative; font: 400 12.4cqw/1 Caprasimo, serif; }
    .wk-price span { display: inline-block; transition: opacity 260ms, translate 420ms cubic-bezier(0.34, 1.4, 0.64, 1); }
    .wk-price span + span { position: absolute; right: 0; top: 0; opacity: 0; translate: 0 60%; }
    &:has(#wk-by-year:checked) { .wk-needle { transform: rotate(calc(var(--turn-year) + var(--push, 0deg))); } .wk-price span:first-child { opacity: 0; translate: 0 -60%; } .wk-price span + span { opacity: 1; translate: 0 0; } }
    @media (hover: hover) { .wk-scale:hover { --push: 9deg; .wk-pan { translate: 0 calc(var(--sink) + 0.9cqw); } } }
    .wk-scale:active { --push: 46deg; .wk-pan { translate: 0 calc(var(--sink) + 3.5cqw); } .wk-pan > div > svg { transform: scale(1.1, 0.88); } }

    .wk-card { position: relative; display: flex; flex-direction: column; gap: 1.1rem; margin-top: 2.4rem; padding: 1.6rem 1.6rem 1.7rem; border-radius: 0.6rem; background: #fffdf7; color: #1d2326; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.07), 0 1rem 1.6rem -0.7rem rgb(0 0 0 / 0.38); }
    .wk-card::before { content: ''; position: absolute; left: calc(50% - 1.3rem); top: -1.5rem; width: 2.6rem; height: 2.1rem; border-radius: 0.25rem 0.25rem 0.6rem 0.6rem; background: linear-gradient(90deg, #77848b, #f4f8f9 35%, #97a4aa 70%, #5d696f); box-shadow: 0 0.25rem 0.3rem rgb(0 0 0 / 0.3); }
    .wk-card > p { font-weight: 600; }
    ul { flex: 1; display: grid; align-content: start; gap: 0.55rem; }
    li { display: flex; gap: 0.65rem; }
    li svg { flex: none; width: 1.1rem; margin-top: 0.3rem; }
    .wk-btn { border-color: #1d2326; }
    .wk-plan:nth-child(2) .wk-btn { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (hover: hover) { .wk-btn:hover { background: #1d2326; color: #ffffff; } .wk-plan:nth-child(2) .wk-btn:hover { background: ${mix(p.accent, '#000000', 0.14)}; } }
${PLANS.map((plan, i) => `    .wk-plan:nth-child(${i + 1}) { --i: ${i}; --coat: ${coats[i]}; --words: ${on(coats[i])}; --size: ${Math.min(92, plan.tall * shapeOf(cast[i], style)).toFixed(1)}cqw; --sink: ${plan.sink}cqw; --turn: ${turn(plan.month)}deg; --turn-year: ${turn(plan.year)}deg; }`).join('\n')}
    @media (max-width: 56rem) {
      padding: 3rem 0 3.5rem;
      .wk-plans { grid-template-columns: minmax(0, 26rem); justify-content: center; }
      .wk-plan { grid-template-rows: auto auto; margin-top: 2.5rem; }
      .wk-plan::before { display: none; }
      .wk-scale { width: 15.5rem; }
      .wk-scale::after { content: ''; position: absolute; z-index: -1; left: -50vw; right: -50vw; bottom: -0.95rem; height: 1.9rem; background: linear-gradient(rgb(255 255 255 / 0.4) 0.16rem, transparent 0 0.75rem, rgb(0 0 0 / 0.22) 0), ${wood}; box-shadow: 0 1.4rem 1.6rem -0.6rem rgb(0 0 0 / 0.36); }
      .wk-card { margin-top: 3.2rem; }
    }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition-duration: 1ms !important; } }`;
  },
  after: `@keyframes wk-drop { from { transform: translateY(-34rem); } 62% { transform: none; animation-timing-function: ease-out; } 74% { transform: translateY(-1.4rem); animation-timing-function: ease-in; } 86% { transform: none; } }
@keyframes wk-weigh { from { transform: rotate(0); } }`,
  html: ({ art }) => `
    <section class="wk-pricing-sizes">
      <div class="wk-top">
        <h2>Pick your animal</h2>
        <fieldset aria-label="Pay"><label><input type="radio" name="wk-pay" id="wk-by-month" checked>Monthly</label><label><input type="radio" name="wk-pay" id="wk-by-year">Yearly</label></fieldset>
      </div>
      <div class="wk-plans">
        ${PLANS.map(({ name, month, year, unit, list, cta }, i) => `<article class="wk-plan">
          <div class="wk-scale">
            <div class="wk-pan" aria-hidden="true"><div>${art(i)}</div></div>
            <svg viewBox="0 0 320 340" aria-hidden="true"><defs><linearGradient id="wk-shine-${i}"><stop stop-color="#fff" stop-opacity=".1"/><stop offset=".14" stop-color="#fff" stop-opacity=".55"/><stop offset=".26" stop-color="#fff" stop-opacity=".06"/><stop offset=".7" stop-opacity="0"/><stop offset="1" stop-opacity=".34"/></linearGradient></defs><path fill="#20262a" d="M58 318h44v20H58zM218 318h44v20h-44z"/><path class="wk-coat" d="M62 40C64 14 82 6 110 6h100c28 0 46 8 48 34l34 236c5 32-6 50-38 50H66c-32 0-43-18-38-50z"/><path fill="url(#wk-shine-${i})" d="M62 40C64 14 82 6 110 6h100c28 0 46 8 48 34l34 236c5 32-6 50-38 50H66c-32 0-43-18-38-50z"/><circle cx="160" cy="146" r="106" fill="#000" opacity=".2"/><circle cx="160" cy="142" r="105" fill="#8a969d"/><circle cx="160" cy="142" r="103" fill="#f4f8f9"/><circle cx="160" cy="142" r="97" fill="#a9b5ba"/><circle cx="160" cy="142" r="94" fill="#f6f2e4"/><path fill="#fffefa" d="M66 142a94 94 0 0 1 163-64q-66 24-96 60t-34 76a94 94 0 0 1-33-72z"/><path stroke="#2a2f33" stroke-width="1.6" d="${ticks(1, 82)}"/><path stroke="#2a2f33" stroke-width="3.4" d="${ticks(5, 77)}"/>${numbers}<g class="wk-needle"><path fill="#d3271c" d="M156.500 164L158.600 60h2.800L163.500 164z"/></g><circle cx="160" cy="142" r="11" fill="#d3271c"/><circle cx="157" cy="138.500" r="3.500" fill="#fff" opacity=".7"/></svg>
            <div class="wk-tag"><h3>${name}</h3><p class="wk-price"><span>$${month}</span><span aria-hidden="true">$${year}</span></p></div>
          </div>
          <div class="wk-card"><p>${unit}</p><ul>${list.map((l) => `<li><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l5 5 9-12"/></svg>${l}</li>`).join('')}</ul><a class="wk-btn" href="#">${cta}</a></div>
        </article>`).join('\n        ')}
      </div>
    </section>`,
});
