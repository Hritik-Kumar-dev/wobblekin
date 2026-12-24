import { add, contrast, on } from '../kit.ts';
import { base, mix } from './parts.ts';
import { rng } from '../../lib/geometry.ts';

/* ── A tape machine with three keys: listen, sort, report. What it makes comes out on paper ── */

const n = (v: number) => +v.toFixed(2);
/** Sizes on the deck, which is drawn 600 wide and scales as one piece. */
const u = (v: number) => `${n(v / 6)}cqw`;
const KEYS: { name: string; about: string; count: string; glyph: string }[] = [
  { name: 'Listen', about: 'Upload a recording and read it a minute later. Point at any line to hear it said.', count: '042', glyph: 'M7 4.5v15l12-7.5z' },
  { name: 'Sort', about: 'Highlights that mean the same gather into themes, with the people behind each one.', count: '612', glyph: 'M4 6h16v2.8H4zM4 10.6h11v2.8H4zM4 15.2h6V18H4z' },
  { name: 'Report', about: 'Every claim links to the moment it came from, so nobody has to take your word for it.', count: '001', glyph: 'M6 3h8l5 5v13H6zM9 12v1.8h7V12zM9 15.6v1.8h5v-1.8z' },
];

const random = rng('nurse lead');
const WAVE = Array.from({ length: 78 }, (_, i) => { const h = 4 + Math.abs(Math.sin(i * 0.7) * Math.sin(i * 0.19)) * 26 + random() * 7; return `M${i * 6 + 2} ${n(20 - h / 2)}v${n(h)}`; });
/** Three arms that flare into the rim, the rim, and a hub with three splines. */
const ARM = 'M-13-30C-10-62-10-80-31-113A117 117 0 0 1 31-113C10-80 10-62 13-30z';
const FLANGE = `<circle r="120.5" fill="none" stroke-width="14"/>${[0, 120, 240].map((a) => `<path stroke="none" d="${ARM}"${a ? ` transform="rotate(${a})"` : ''}/>`).join('')}<circle r="38" stroke="none"/>`;
const thirds = (from: number, draw: string) => [0, 120, 240].map((a) => `<g transform="rotate(${a + from})">${draw}</g>`).join('');
const flange = (name: string, inside: string) => `<div class="wk-fast ${name}"><svg class="wk-turn" viewBox="-130 -130 260 260" fill="none">${inside}</svg></div>`;
const HUB = `<circle r="127.2" stroke="#fff" stroke-opacity=".8" stroke-width="1.2"/><circle r="113.5" stroke="#000" stroke-opacity=".3"/><circle r="38" stroke="#000" stroke-opacity=".28"/><circle r="21" fill="#26262a"/>${thirds(0, '<path d="M-4-25h8v14h-8z" fill="#26262a"/>')}<circle r="9" fill="#c8cccf"/>${thirds(60, '<circle cy="-30" r="2.6" fill="#6d7276"/>')}`;
const reel = (side: string, first: boolean) => `<div class="wk-reel wk-${side}"><i></i>${flange('wk-under', first ? `<g id="wk-flange">${FLANGE}</g>` : '<use href="#wk-flange"/>')}${flange('wk-metal', `<use href="#wk-flange"/>${HUB}`)}</div>`;
const PATH = 'M61 205 43 350A15 15 0 0 0 58 367H542A15 15 0 0 0 557 350L509 196';
const roller = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y})"><circle cx="1.5" cy="3" r="${r}" fill="#000" fill-opacity=".3"/><circle r="${r}" fill="url(#wk-steel)"/><circle r="${n(r * 0.42)}" fill="#33353a"/></g>`;
const MARKS = [[-44, '20'], [-27, '10'], [-12, '5'], [2, '0'], [18, '3']] as const;
const round = (a: number, r: number) => { const t = ((a - 90) * Math.PI) / 180; return `${n(86 + r * Math.cos(t))} ${n(112 + r * Math.sin(t))}`; };
const METER = `<svg class="wk-vu" viewBox="0 0 172 104" fill="none" aria-hidden="true"><path d="M${round(-46, 74)}A74 74 0 0 1 ${round(4, 74)}" stroke="#2b2320" stroke-width="1.6"/><path class="wk-hot" d="M${round(4, 74)}A74 74 0 0 1 ${round(34, 74)}" stroke-width="5"/>${Array.from({ length: 17 }, (_, i) => -46 + i * 5).map((a, i) => `<path d="M${round(a, 74)}L${round(a, i % 4 ? 79 : 83)}" stroke="#2b2320" stroke-width="1.2"/>`).join('')}${MARKS.map(([a, t]) => { const [x, y] = round(a, 91).split(' ').map(Number); return `<text x="${x}" y="${n(y + 3)}" font-size="9">${t}</text>`; }).join('')}<text x="86" y="72" font-size="13" font-weight="600">VU</text><path class="wk-needle" d="M86 112V31" stroke="#17120f" stroke-width="1.8"/><circle cx="86" cy="112" r="17" fill="#1d1d20"/></svg>`;

const SAID: [time: string, who: string, words: string][] = [
  ['13:51', 'Marta', 'We print the list at seven. <mark>By nine it is wrong,</mark> so somebody walks the corridor with a pen.'],
  ['14:02', 'You', 'What happens to the printed one after that?'],
  ['14:08', 'Marta', 'It stays on the wall. <mark>New people read the wall first.</mark> That is how we missed the Thursday order.'],
  ['14:31', 'You', 'If you could change one thing before the next round?'],
  ['14:36', 'Marta', 'Put it where the lift is. <mark>Everybody stands there.</mark>'],
  ['15:02', 'You', 'Who would see it first?'],
  ['15:05', 'Marta', 'The porters. They always know before we do.'],
];
const THEMES: [name: string, people: number, words: string][] = [
  ['The printed list goes stale', 31, 'By nine it is wrong. Marta, nurse lead'],
  ['Handover happens in the corridor', 24, 'If I miss her at the lift, I miss it. Joel, porter'],
  ['Nobody owns the stock count', 17, 'We all thought it was the other ward. Anneke, pharmacy'],
  ['Porters hear it first', 12, 'They always know before we do. Marta, nurse lead'],
];

add({
  id: 'features-tape', kind: 'Features', fine: true, name: 'Tape machine with three keys', tags: 'tabs product tour research transcript interview audio recorder report reel vu meter pink', height: 960, body: 'geist', fonts: [],
  palette: { bg: '#f4b4bf', ink: '#2c1219', accent: '#e4402b', soft: '#eeedeb' },
  after: '@keyframes wk-spin { to { rotate: 1turn; } }\n@keyframes wk-loud { 0%, 100% { rotate: -14deg; } 12% { rotate: 6deg; } 22% { rotate: -20deg; } 35% { rotate: 12deg; } 48% { rotate: -6deg; } 60% { rotate: 17deg; } 74% { rotate: -26deg; } 88% { rotate: 3deg; } }',
  css: ({ p, dark }) => {
    const some = (rule: (i: number) => string) => [1, 2, 3].map(rule).join(', ');
    const body = p.soft;
    const print = on(body, '#1d1a1b', '#f7f5f3');
    const [lit, low, side] = [mix(body, '#ffffff', 0.55), mix(body, '#1a1012', 0.12), mix(body, '#1a1012', 0.34)];
    const red = contrast(p.accent, body) >= 1.6 ? p.accent : mix(p.accent, print, 0.35);
    // A pale accent is darkened until it shows as ink on white paper.
    const ink = [0, 0.2, 0.35, 0.5].map((t) => mix(p.accent, '#14141c', t)).find((c) => contrast(c, '#ffffff') >= 3) ?? '#14141c';
    const mark = mix(ink, '#ffffff', 0.72);
    const wheel = mix(p.accent, '#000000', 0.12);
    return `${base(p)}
    padding: 5.5rem var(--side) 6.5rem;
    > input { position: absolute; opacity: 0; pointer-events: none; }
    .wk-head { display: grid; grid-template-columns: minmax(0, 1fr) 23.5rem; gap: 1.5rem 4rem; align-items: end; margin-bottom: 3rem; }
    h2 { max-width: 17ch; font-size: clamp(2.6rem, 5.1vw, 4.5rem); }
    .wk-about { display: grid; } .wk-about p { grid-area: 1 / 1; font-size: 1.125rem; line-height: 1.45; text-wrap: pretty; opacity: 0; transition: opacity 200ms; }
    ${some((i) => `#wk-key-${i}:checked ~ .wk-head .wk-about p:nth-child(${i})`)} { opacity: 1; transition-delay: 160ms; }
    .wk-machine { position: relative; display: grid; grid-template-columns: minmax(0, 600fr) minmax(0, 648fr); border-radius: 1.75rem; background: linear-gradient(172deg, ${lit}, ${body} 40%, ${low}); color: ${print}; box-shadow: inset 0 2px 0 rgb(255 255 255 / 0.75), inset 0 0 0 1px rgb(255 255 255 / 0.25), 0 0.6rem 0 ${side}, 0 0.7rem 0 1px rgb(0 0 0 / 0.12), 0 4.5rem 4.5rem -2.2rem color-mix(in srgb, ${mix(p.bg, '#1c0008', dark ? 0.85 : 0.62)} 72%, transparent); }
    .wk-side { display: flex; flex-direction: column; }
    .wk-deck { container-type: inline-size; position: relative; aspect-ratio: 600 / 576; }
    /* A speaker, wherever the paper has made the machine taller than the deck. */
    .wk-grille { position: relative; container-type: size; flex: 1; margin: 0 5.7% 2.2rem; }
    @container (min-height: 3.5rem) { .wk-grille::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 50% 42%, #1c1b1d 27%, transparent 31%) 0 0 / 0.95rem 0.95rem space, radial-gradient(circle at 50% 58%, rgb(255 255 255 / 0.85) 27%, transparent 31%) 0 0 / 0.95rem 0.95rem space; } }
    .wk-deck > * { position: absolute; }
    .wk-reel { top: ${u(50)}; width: ${u(260)}; height: ${u(260)}; border-radius: 50%; box-shadow: 0 ${u(4)} ${u(10)} rgb(0 0 0 / 0.28); }
    .wk-from { left: ${u(35)}; --pack: 82%; --lap: 6.4s; } .wk-to { left: ${u(305)}; --pack: 59%; --lap: 4.6s; }
    .wk-reel i { position: absolute; inset: 0; margin: auto; width: var(--pack); height: var(--pack); border-radius: 50%; background: conic-gradient(from 20deg, transparent, rgb(255 236 220 / 0.5) 5%, transparent 14% 50%, rgb(255 236 220 / 0.38) 56%, transparent 66%), repeating-radial-gradient(circle, rgb(0 0 0 / 0.22) 0 1px, transparent 1px 3.5px), #54362c; box-shadow: 0 1px 4px rgb(0 0 0 / 0.5); }
    .wk-fast, .wk-turn { position: absolute; inset: 0; }
    .wk-metal { --metal: ${mix(body, '#ffffff', dark ? 0.35 : 0.6)}; } .wk-under { --metal: #000; opacity: 0.22; translate: ${u(2)} ${u(5)}; } .wk-reel use, #wk-flange { fill: var(--metal); stroke: var(--metal); }
    .wk-turn { animation: wk-spin var(--lap) linear infinite; } .wk-fast { animation: wk-spin 1.3s linear infinite paused; }
    #wk-key-2:checked ~ .wk-machine .wk-fast { animation-play-state: running; }
    #wk-key-3:checked ~ .wk-machine .wk-turn { animation-play-state: paused; }
    .wk-path { inset: 0; }
    .wk-path text { fill: ${print}; font: 600 17px Geist, system-ui, sans-serif; letter-spacing: -0.02em; text-anchor: middle; }
    .wk-count { left: ${u(251)}; top: ${u(28)}; display: flex; gap: ${u(2)}; padding: ${u(4)}; border-radius: ${u(6)}; background: #161618; box-shadow: inset 0 ${u(3)} ${u(5)} #000, 0 1px 0 rgb(255 255 255 / 0.7); }
    .wk-count i { overflow: hidden; width: ${u(28)}; height: ${u(36)}; border-radius: ${u(2)}; background: linear-gradient(#0c0c0d, #3d3d42 45%, #3d3d42 55%, #0c0c0d); color: #fbfaf7; font: 550 ${u(27)}/${u(36)} Geist, system-ui, sans-serif; letter-spacing: 0; text-align: center; font-variant-numeric: tabular-nums; }
    .wk-count i:last-child { background: linear-gradient(${mix(wheel, '#000000', 0.6)}, ${wheel} 45%, ${wheel} 55%, ${mix(wheel, '#000000', 0.6)}); color: ${contrast(wheel, '#ffffff') >= 3 ? '#ffffff' : '#17120f'}; }
    .wk-count u { display: block; text-decoration: none; white-space: pre-line; translate: 0 calc(var(--d) * -10%); transition: translate 900ms calc(var(--at) * 90ms) cubic-bezier(0.3, 1.1, 0.4, 1); }
${KEYS.map(({ count }, k) => [...count].map((d, i) => `    #wk-key-${k + 1}:checked ~ .wk-machine .wk-count i:nth-child(${i + 1}) { --d: ${d}; }`).join('\n')).join('\n')}
    .wk-keys { left: ${u(34)}; top: ${u(434)}; display: flex; gap: ${u(7)}; padding: ${u(6)}; border-radius: ${u(14)}; background: #1c1b1d; box-shadow: inset 0 ${u(4)} ${u(8)} #000, 0 1px 0 rgb(255 255 255 / 0.8); }
    .wk-keys label { --cap: ${mix('#fdfcfa', body, dark ? 0.25 : 0.1)}; position: relative; display: grid; align-content: space-between; width: ${u(108)}; height: ${u(90)}; padding: ${u(11)} ${u(12)}; border-radius: ${u(9)}; background: linear-gradient(color-mix(in oklab, #fff 40%, var(--cap)), var(--cap) 30%, color-mix(in oklab, #000 8%, var(--cap))); color: #1d1a1b; font-size: max(0.8125rem, ${u(17.5)}); font-weight: 600; line-height: 1; letter-spacing: -0.02em; cursor: pointer; box-shadow: inset 0 1px 0 #fff, inset 0 -1px 0 rgb(0 0 0 / 0.2), 0 ${u(9)} 0 color-mix(in oklab, #000 34%, var(--cap)), 0 ${u(12)} ${u(8)} rgb(0 0 0 / 0.6); translate: 0 ${u(-7)}; transition: translate 160ms, box-shadow 160ms; }
    .wk-keys label:first-child { --cap: ${red}; color: ${on(red)}; }
    .wk-keys svg { width: ${u(27)}; min-width: 1rem; }
    .wk-keys label::after { content: ''; position: absolute; right: ${u(12)}; top: ${u(13)}; width: ${u(8)}; height: ${u(8)}; border-radius: 50%; background: rgb(0 0 0 / 0.22); box-shadow: inset 0 1px 1px rgb(0 0 0 / 0.3); transition: background-color 200ms, box-shadow 200ms; }
    @media (hover: hover) { .wk-keys label:hover { translate: 0 ${u(-5)}; } }
    ${some((i) => `#wk-key-${i}:checked ~ .wk-machine .wk-keys label:nth-child(${i})`)} { translate: 0 ${u(1)}; box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.6), inset 0 -1px 0 rgb(0 0 0 / 0.2), 0 ${u(2)} 0 color-mix(in oklab, #000 34%, var(--cap)), 0 ${u(3)} ${u(3)} rgb(0 0 0 / 0.6); }
    ${some((i) => `#wk-key-${i}:checked ~ .wk-machine .wk-keys label:nth-child(${i})::after`)} { background: #fff7d8; box-shadow: 0 0 ${u(5)} ${u(2)} #ffdf8e; }
    ${some((i) => `#wk-key-${i}:focus-visible ~ .wk-machine .wk-keys label:nth-child(${i})`)} { outline: 2px solid ${print}; outline-offset: ${u(9)}; }
    .wk-dial { left: ${u(400)}; top: ${u(434)}; overflow: hidden; width: ${u(166)}; height: ${u(102)}; border: ${u(5)} solid #1c1b1d; border-radius: ${u(12)}; background: radial-gradient(90% 120% at 50% 100%, #fff3cd, #f8dd9b 70%, #e6bd6b); box-shadow: inset 0 ${u(4)} ${u(7)} rgb(60 30 0 / 0.5), 0 1px 0 rgb(255 255 255 / 0.8); }
    .wk-dial::after { content: ''; position: absolute; inset: 0; background: linear-gradient(112deg, transparent 52%, rgb(255 255 255 / 0.42) 52.5% 66%, transparent 66.5%); }
    .wk-vu text { fill: #2b2320; font-family: Geist, system-ui, sans-serif; text-anchor: middle; } .wk-hot { stroke: #cf3325; }
    .wk-needle { transform-box: view-box; transform-origin: 86px 112px; rotate: -44deg; transition: rotate 500ms cubic-bezier(0.3, 1.3, 0.4, 1); }
    #wk-key-1:checked ~ .wk-machine .wk-needle { animation: wk-loud 2.9s ease-in-out infinite; } #wk-key-2:checked ~ .wk-machine .wk-needle { rotate: -22deg; }
    .wk-out { position: relative; margin: 2.1rem 2.1rem 0 0.6rem; }
    .wk-out::before { content: ''; position: absolute; inset: 0 0 auto; height: 1rem; border-radius: 9px; background: #17161a; box-shadow: inset 0 3px 5px #000, 0 1px 0 rgb(255 255 255 / 0.85); }
    .wk-roll { position: relative; display: grid; height: calc(100% + 2.75rem); margin: 0.5rem 0.9rem 0; clip-path: inset(0 -3rem -4rem); }
    .wk-sheet { grid-area: 1 / 1; display: flex; flex-direction: column; gap: 1.35rem; padding: 2.4rem 3.1rem 2.5rem; background: linear-gradient(rgb(0 0 0 / 0.42), transparent 1.4rem), linear-gradient(90deg, transparent 2rem, rgb(0 0 0 / 0.13) 0 calc(2rem + 1px), transparent 0 calc(100% - 2rem - 1px), rgb(0 0 0 / 0.13) 0 calc(100% - 2rem), transparent 0), repeating-linear-gradient(${mix(ink, '#ffffff', 0.93)} 0 3rem, #fffefc 0 6rem); color: #211a1b; --print: ${ink}; font-size: 0.9375rem; line-height: 1.5; mask: radial-gradient(circle 0.27rem at 1rem 50%, #0000 94%, #000) 0 0 / 100% 1.5rem intersect, radial-gradient(circle 0.27rem at calc(100% - 1rem) 50%, #0000 94%, #000) 0 0 / 100% 1.5rem; visibility: hidden; opacity: 0; translate: 0 -104%; transition: opacity 180ms, translate 0s 200ms, visibility 0s 200ms; }
    .wk-roll { filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.3)) drop-shadow(0 1.3rem 1.1rem rgb(0 0 0 / 0.22)); }
    ${some((i) => `#wk-key-${i}:checked ~ .wk-machine .wk-sheet:nth-child(${i})`)} { visibility: visible; opacity: 1; translate: 0 0; transition: translate 1100ms 120ms steps(17), opacity 0s, visibility 0s; }
    .wk-sheet h3 { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; font-size: 1.375rem; font-weight: 600; letter-spacing: -0.03em; } .wk-sheet h3 small { font-size: 0.9375rem; font-weight: 450; letter-spacing: 0; color: #6b5f60; white-space: nowrap; }
    .wk-sheet > svg { height: 2.75rem; }
    .wk-lines { display: grid; gap: 0.95rem; padding: 0; list-style: none; } .wk-lines li { display: grid; grid-template-columns: 4rem 1fr; gap: 0.75rem; } .wk-lines b { font-weight: 600; } .wk-lines small { display: block; font-size: 0.8125rem; color: #6b5f60; font-variant-numeric: tabular-nums; line-height: 1.3; }
    mark { padding: 0.06em 0.16em; margin: 0 -0.1em; border-radius: 0.5em 0.2em 0.6em 0.15em; background: ${mark}; color: inherit; box-decoration-break: clone; }
    .wk-theme { display: grid; grid-template-columns: 1fr auto; gap: 0.45rem 1rem; } .wk-theme b { font-size: 1.0625rem; font-weight: 600; letter-spacing: -0.015em; } .wk-theme i { grid-column: 1 / -1; height: 1.25rem; background: repeating-linear-gradient(90deg, #211a1b 0 2px, transparent 2px 4px) 0 0 / var(--w) 100% no-repeat, linear-gradient(rgb(0 0 0 / 0.07) 0 0); } .wk-theme:first-of-type i { background-image: repeating-linear-gradient(90deg, var(--print) 0 2px, transparent 2px 4px), linear-gradient(rgb(0 0 0 / 0.07) 0 0); } .wk-theme p { grid-column: 1 / -1; color: #5d5152; }
    .wk-claim { font-size: 1.0625rem; line-height: 1.6; } .wk-claim a { padding: 0.05em 0.3em; border-radius: 4px; background: ${mark}; font-size: 0.875em; font-weight: 600; font-variant-numeric: tabular-nums; }
    .wk-when { margin-bottom: -0.5rem; font-weight: 600; } .wk-hours { flex: 1; display: grid; grid-template: minmax(9rem, 1fr) auto / repeat(7, 1fr); align-items: end; gap: 0.5rem; } .wk-hours i { height: var(--h); background: repeating-linear-gradient(#211a1b 0 2px, transparent 2px 4px); } .wk-hours i:nth-child(3) { background: repeating-linear-gradient(var(--print) 0 2px, transparent 2px 4px); }
    .wk-hours small { grid-row: 2; text-align: center; font-size: 0.8125rem; color: #6b5f60; }
    @media (max-width: 64rem) {
      padding: 4rem var(--side) 9rem; .wk-head { grid-template-columns: minmax(0, 1fr); margin-bottom: 2rem; } .wk-about { max-width: 34rem; }
      .wk-machine { grid-template-columns: minmax(0, 1fr); border-radius: 1.4rem; } .wk-grille { display: none; } .wk-out { margin: 0 1rem; } .wk-roll { height: auto; margin: 0.5rem 0.6rem -4rem; }
    }
    @media (max-width: 40rem) { .wk-machine { margin-inline: -0.5rem; } .wk-sheet { gap: 1.1rem; padding: 2rem 2.3rem 2rem; background-size: auto; } .wk-lines li { grid-template-columns: 1fr; gap: 0.1rem; } .wk-lines small { display: inline; margin-left: 0.5rem; } .wk-keys label { padding: ${u(10)}; } }`;
  },
  html: () => `
    <section class="wk-features-tape">
      ${KEYS.map(({ name }, i) => `<input type="radio" name="wk-key" id="wk-key-${i + 1}" aria-label="${name}"${i ? '' : ' checked'}>`).join('')}
      <div class="wk-head"><h2>From forty interviews to one clear answer</h2><div class="wk-about">${KEYS.map(({ about }) => `<p>${about}</p>`).join('')}</div></div>
      <div class="wk-machine">
        <div class="wk-side"><div class="wk-deck">
          <svg class="wk-path" viewBox="0 0 600 576" fill="none" aria-hidden="true"><defs><linearGradient id="wk-steel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbfcfc"/><stop offset=".5" stop-color="#a9afb3"/><stop offset="1" stop-color="#e2e5e7"/></linearGradient><linearGradient id="wk-cover" x2="0" y2="1"><stop stop-color="#fdfdfd"/><stop offset=".12" stop-color="#d3d7d9"/><stop offset=".55" stop-color="#eceeef"/><stop offset="1" stop-color="#a7adb1"/></linearGradient></defs><path d="${PATH}" transform="translate(2 5)" stroke="#000" stroke-opacity=".18" stroke-width="5"/><path d="${PATH}" stroke="#54362c" stroke-width="4.5"/><path d="${PATH}" stroke="#c49a86" stroke-opacity=".7" stroke-width="1"/>${roller(58, 352, 13)}${roller(542, 352, 13)}${roller(140, 356, 9)}${roller(460, 356, 9)}<rect x="193" y="341" width="218" height="58" rx="9" fill="#000" fill-opacity=".22"/><rect x="191" y="335" width="218" height="58" rx="9" fill="url(#wk-cover)" stroke="#000" stroke-opacity=".25"/><text x="300" y="370" style="fill:#2a2b2e">Hearsay 40</text></svg>
          ${reel('from', true)}
          ${reel('to', false)}
          <div class="wk-count" aria-hidden="true">${[0, 1, 2].map((i) => `<i><u style="--at:${2 - i}">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].join('<br>')}</u></i>`).join('')}</div>
          <div class="wk-keys">${KEYS.map(({ name, glyph }, i) => `<label for="wk-key-${i + 1}"><svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${glyph}"/></svg>${name}</label>`).join('')}</div>
          <div class="wk-dial">${METER}</div>
        </div><div class="wk-grille"></div></div>
        <div class="wk-out"><div class="wk-roll">
          <article class="wk-sheet"><h3>Clinic visit, nurse lead <small>42 min</small></h3><svg viewBox="0 0 470 40" preserveAspectRatio="none" stroke-width="2.6" aria-hidden="true"><path stroke="#211a1b" stroke-opacity=".35" d="${WAVE.slice(27).join('')}"/><path stroke="var(--print)" d="${WAVE.slice(0, 27).join('')}"/></svg><ul class="wk-lines">${SAID.map(([time, who, words]) => `<li><b>${who}<small>${time}</small></b><p>${words}</p></li>`).join('')}</ul></article>
          <article class="wk-sheet"><h3>Themes <small>612 highlights</small></h3>${THEMES.map(([name, people, words]) => `<div class="wk-theme" style="--w:${Math.round((people / 40) * 100)}%"><b>${name}</b><span>${people} of 40</span><i></i><p>${words}</p></div>`).join('')}</article>
          <article class="wk-sheet"><h3>What to build first <small>1 answer</small></h3><p class="wk-claim">Replace the printed list. 31 of 40 people told us it is out of date before the first round ends <a href="#">14:08</a> and new staff trust it over the system <a href="#">22:40</a>. A screen by the lift would reach every handover we watched <a href="#">09:15</a>.</p><p class="wk-when">When people bring up the list</p><div class="wk-hours" role="img" aria-label="Mentions by hour, highest at nine in the morning">${[34, 58, 100, 71, 46, 38, 27].map((h) => `<i style="--h:${h}%"></i>`).join('')}${[7, 8, 9, 10, 11, 12, 13].map((h) => `<small>${h}</small>`).join('')}</div></article>
        </div></div>
      </div>
    </section>`,
});
