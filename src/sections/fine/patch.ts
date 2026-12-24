import { add, contrast } from '../kit.ts';
import { base, button, mix } from './parts.ts';
import { light } from '../../lib/color.ts';

/* ── A patch bay: every tool has a pair of sockets, and a flow is a pair of cables ── */

const n = (v: number) => +v.toFixed(1);
type Tool = 'Email' | 'Web shop' | 'Calendar' | 'Chat' | 'Price list' | 'Phone' | 'Stock' | 'Invoices' | 'Delivery' | 'Rota' | 'Accounts';
/** Which socket of which tool: the left one is 0. */
type End = [tool: Tool, side: 0 | 1];
const FLOWS: { name: string; says: string; cables: [End, End][] }[] = [
  { name: 'An order by email', says: 'Stock is held and the invoice is out before anyone has opened it.', cables: [[['Email', 0], ['Invoices', 0]], [['Email', 1], ['Stock', 1]]] },
  { name: 'A delivery that moves', says: 'The driver and the rota move with it. Nobody rings round.', cables: [[['Calendar', 0], ['Rota', 0]], [['Calendar', 1], ['Delivery', 1]]] },
  { name: 'A new price list', says: 'Upload it once. The shop and the invoices agree by lunch.', cables: [[['Price list', 0], ['Web shop', 1]], [['Price list', 1], ['Invoices', 1]]] },
];

/** A panel: how big it is, where the tools stand, how far apart a pair is, how thick a cable is, and how deep it hangs: at least, and more for every step across. */
interface Panel { w: number; h: number; at: Partial<Record<Tool, [number, number]>>; rows: [name: string, y: number][]; pair: number; r: number; thick: number; hangs: [least: number, more: number]; floor: number; flows: number[] }
const row = (tools: Tool[], x: number, step: number, y: number) => tools.map((t, i) => [t, [x + step * i, y]] as const);
const WIDE: Panel = {
  w: 1248, h: 530, pair: 34, r: 21, thick: 15, hangs: [84, 0.2], floor: 236, rows: [['Comes in', 16], ['Goes out', 218]], flows: [0, 1, 2],
  at: Object.fromEntries([...row(['Email', 'Web shop', 'Calendar', 'Chat', 'Price list', 'Phone'], 104, 208, 108), ...row(['Stock', 'Invoices', 'Delivery', 'Rota', 'Accounts'], 208, 208, 312)]),
};
/** On a phone each flow gets a strip of its own, so that no cable has to cross a name. */
const strip = (i: number): Panel => {
  const [[[from], [one]], [, [two]]] = FLOWS[i].cables;
  return { w: 350, h: 172, pair: 22, r: 16, thick: 11, hangs: [48, 0.16], floor: 0, rows: [], flows: [i], at: { [from]: [44, 50], [one]: [186, 50], [two]: [306, 50] } };
};
const socket = (x: number, y: number, r: number) => `<use href="#wk-socket" x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}"/>`;
const screw = (x: number, y: number, turn: number) => `<g transform="translate(${x} ${y}) rotate(${turn})"><circle r="9" fill="url(#wk-nickel)" stroke="#000" stroke-opacity=".4"/><path d="M-6 0H6" stroke="#15181c" stroke-width="2.4"/></g>`;

const panel = (name: string, { w, h, at, rows, pair, r, thick, hangs, floor, flows }: Panel) => {
  const spot = ([tool, side]: End) => [at[tool]![0] + (side ? pair : -pair), at[tool]![1]];
  /** It drops from both plugs, and its lowest point is nearer the lower one. */
  const hang = ([a, b]: [End, End], drop = 0) => {
    const [[x1, y1], [x2, y2]] = [spot(a), spot(b)];
    const [dx, low] = [x2 - x1, Math.max(y1, y2, floor) + hangs[0] + Math.abs(x2 - x1) * hangs[1] + drop];
    const mid = x1 + dx * (0.5 + Math.sign(y2 - y1) * 0.06);
    return `M${x1} ${y1}C${n(x1 + dx * 0.02)} ${n(y1 + (low - y1) * 0.8)} ${n(mid - (mid - x1) * 0.62)} ${n(low)} ${n(mid)} ${n(low)}S${n(x2 - dx * 0.02)} ${n(y2 + (low - y2) * 0.8)} ${x2} ${y2}`;
  };
  const plug = (end: End, lean: number) => { const [x, y] = spot(end); return `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${+(r / 21).toFixed(2)})"><use href="#wk-plug"/></g>`; };
  const owner = (tool: string) => flows.find((i) => FLOWS[i].cables.flat().some(([t]) => t === tool));
  const cable = (c: [End, End], order: number) => {
    const [d, way] = [hang(c), Math.sign(spot(c[1])[0] - spot(c[0])[0])];
    const coat = [['edge', 1], ['side', 0.8], ['body', 0.54], ['shine', 0.16]].map(([part, wide]) => `<path class="wk-${part}" stroke-width="${n(thick * Number(wide))}" d="${d}"/>`).join('');
    return `${coat}<path class="wk-pulse" pathLength="1" stroke-width="${n(thick * 0.4)}" style="--i:${order}" d="${d}"/>${plug(c[0], -2 * way)}${plug(c[1], 2 * way)}`;
  };
  return `<svg class="wk-panel wk-${name}" viewBox="0 0 ${w} ${h}" fill="none" aria-hidden="true">
          ${rows.map(([words, y], i) => `<path stroke="var(--ink)" stroke-opacity=".38" d="M0 ${y}H${w - 112}"/><text class="wk-row" x="${w - 26}" y="${y + 5}">${words}</text>${screw(w - 9, y, 30 + i * 70)}`).join('')}
          ${Object.entries(at).map(([tool, [x, y]]) => `<text x="${x}" y="${y - r - r * 0.9}">${tool}</text>${socket(x - pair, y, r)}${socket(x + pair, y, r)}<circle cx="${x}" cy="${y}" r="${n(r * 0.24)}" fill="#000" fill-opacity=".45"/>${owner(tool) === undefined ? '' : `<circle class="wk-lamp wk-c${owner(tool)! + 1}" cx="${x}" cy="${y}" r="${n(r * 0.24)}" fill="currentColor"/>`}`).join('\n          ')}
          <g class="wk-cast" stroke="#000" stroke-width="${thick}" filter="url(#wk-blur)">${flows.flatMap((i) => FLOWS[i].cables.map((c) => `<path d="${hang(c, hangs[0] * 0.3)}"/>`)).join('')}</g>
          ${[...flows].reverse().map((i) => `<g class="wk-cable wk-c${i + 1}">${FLOWS[i].cables.map((c, k) => cable(c, i * 2 + k)).join('')}</g>`).join('\n          ')}
        </svg>`;
};

add({
  id: 'features-patch', kind: 'Features', fine: true, name: 'Patch bay with live cables', tags: 'integrations connect api automation workflow cables switchboard synth hub blue', height: 938, body: 'geist', fonts: [],
  palette: { bg: '#1b45c2', ink: '#f6f8ff', accent: '#ffce2b', soft: '#ff6d50' },
  after: '@keyframes wk-run { 0% { stroke-dashoffset: 0.07; } 42%, 100% { stroke-dashoffset: -1.07; } }\n@keyframes wk-glow { 0%, 30%, 100% { opacity: 0.25; } 8%, 20% { opacity: 1; } }',
  css: ({ p }) => {
    const second = contrast(p.soft, p.bg) < 1.35 ? mix(p.soft, p.accent, 0.35) : p.soft;
    const dark = light(p.bg) < 0.5;
    const some = (rule: (i: number) => string) => [1, 2, 3].map(rule).join(', ');
    return `${base(p)}${button('var(--ink)', 'var(--bg)')}
    padding: 5.25rem var(--side) 0;
    background: radial-gradient(90% 70% at 50% 0%, color-mix(in oklab, #fff ${dark ? 9 : 0}%, var(--bg)), transparent), linear-gradient(var(--bg) 55%, color-mix(in oklab, #000 ${dark ? 14 : 5}%, var(--bg)));
    .wk-head { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 2rem clamp(2rem, 6vw, 5.5rem); align-items: start; }
    .wk-say { display: grid; justify-items: start; gap: 1.5rem; }
    h2 { font-size: clamp(2.75rem, 5.3vw, 4.75rem); }
    .wk-say p { max-width: 42ch; font-size: 1.125rem; color: color-mix(in oklab, var(--ink) 82%, var(--bg)); }
    .wk-c1 { --c: var(--accent); } .wk-c2 { --c: ${second}; } .wk-c3 { --c: var(--ink); } .wk-c1, .wk-c2, .wk-c3 { color: var(--c); }
    .wk-flows { display: grid; }
    .wk-flows label { position: relative; display: grid; grid-template-columns: 1.5rem 1fr; gap: 0 1rem; padding: 0.95rem 0; border-top: 1px solid color-mix(in oklab, var(--ink) 26%, transparent); cursor: pointer; }
    .wk-flows label:first-child { border: 0; padding-top: 0.25rem; }
    .wk-flows input { position: absolute; opacity: 0; }
    .wk-flows i { grid-row: span 2; width: 1.5rem; height: 1.5rem; border-radius: 50%; background: radial-gradient(circle at 35% 30%, rgb(255 255 255 / 0.7), transparent 45%), radial-gradient(circle, transparent 38%, rgb(0 0 0 / 0.28) 40% 46%, transparent 48%), currentColor; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.3), 0 3px 6px rgb(0 0 0 / 0.35); transition: scale 260ms var(--out); }
    .wk-flows b { color: var(--ink); font-size: 1.0625rem; font-weight: 550; letter-spacing: -0.015em; }
    .wk-flows span { max-width: 38ch; text-wrap: balance; color: color-mix(in oklab, var(--ink) 76%, var(--bg)); font-size: 0.9375rem; }
    .wk-flows label:has(:checked) i { scale: 1.2; } .wk-flows label:has(:focus-visible) { outline: 2px solid currentColor; outline-offset: 2px; border-radius: 6px; }
    .wk-panel { overflow: visible; margin-top: 1.5rem; }
    .wk-strip { display: none; }
    .wk-defs { position: absolute; width: 0; height: 0; }
    text { fill: var(--ink); font: 550 16.5px Geist, system-ui, sans-serif; letter-spacing: -0.01em; text-anchor: middle; }
    .wk-row { font-size: 14px; font-weight: 450; text-anchor: end; opacity: 0.78; }
    .wk-edge { stroke: color-mix(in oklab, currentColor 52%, #0a0f22); }
    .wk-side { stroke: color-mix(in oklab, currentColor 82%, #0a0f22); translate: -0.8px -0.8px; }
    .wk-body { stroke: currentColor; translate: -1.6px -1.6px; }
    .wk-shine { stroke: color-mix(in oklab, currentColor 25%, #fff); translate: -2.8px -2.8px; }
    .wk-cast { opacity: ${dark ? 0.36 : 0.2}; translate: 7px 12px; }
    .wk-cable { transition: color 360ms; }
    .wk-pulse { stroke: #fff; stroke-linecap: round; stroke-dasharray: 0.05 1.2; stroke-dashoffset: 0.07; filter: drop-shadow(0 0 5px #fff); animation: wk-run 4.2s calc(var(--i) * 0.7s) cubic-bezier(0.4, 0, 0.5, 1) infinite; }
    .wk-lamp { filter: drop-shadow(0 0 6px currentColor); animation: wk-glow 4.2s infinite; } .wk-lamp.wk-c2 { animation-delay: 1.4s; } .wk-lamp.wk-c3 { animation-delay: 2.8s; }
    ${some((i) => `&:has(.wk-flows .wk-c${i} :checked) .wk-cable:not(.wk-c${i})`)} { color: color-mix(in oklab, var(--c) 24%, ${mix(p.bg, dark ? '#ffffff' : '#000000', 0.12)}); }
    ${some((i) => `&:has(.wk-flows .wk-c${i} :checked) .wk-c${i} .wk-pulse`)} { animation-duration: 1.7s; animation-delay: calc(var(--i) * 0.2s); }
    ${some((i) => `&:has(.wk-flows .wk-c${i} :checked) .wk-cable:not(.wk-c${i}) .wk-pulse`)} { visibility: hidden; }
    ${some((i) => `&:has(.wk-flows .wk-c${i} :checked) .wk-lamp.wk-c${i}`)} { animation: none; }
    ${some((i) => `&:has(.wk-flows .wk-c${i} :checked) .wk-lamp:not(.wk-c${i})`)} { animation: none; opacity: 0; }
    @media (max-width: 72rem) { .wk-wide text { font-size: 19px; } .wk-wide .wk-row { font-size: 17px; } }
    @media (max-width: 60rem) {
      padding-block: 4rem 2.5rem; .wk-head { grid-template-columns: minmax(0, 1fr); } .wk-wide { display: none; } .wk-strip { display: block; grid-area: 1 / 3 / span 2; margin: 0; } text { font-size: 14px; }
      .wk-flows label { grid-template: auto 1fr / 1.5rem 1fr 22rem; padding: 1.4rem 0 0.9rem; } .wk-body { translate: -1.1px -1.1px; } .wk-shine { translate: -1.9px -1.9px; }
    }
    @media (max-width: 44rem) { .wk-flows label { grid-template: auto / 1.5rem 1fr; } .wk-strip { grid-area: auto / 1 / auto / -1; margin-top: 1.25rem; } }`;
  },
  html: () => `
    <section class="wk-features-patch">
      <svg class="wk-defs" aria-hidden="true"><defs>
        <linearGradient id="wk-nickel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fdfefe"/><stop offset=".45" stop-color="#a9b0b6"/><stop offset=".6" stop-color="#6b7278"/><stop offset="1" stop-color="#dfe3e6"/></linearGradient>
        <radialGradient id="wk-cap" cx=".36" cy=".28" r=".8"><stop stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-opacity=".08"/><stop offset="1" stop-opacity=".5"/></radialGradient>
        <linearGradient id="wk-neck"><stop stop-opacity=".1"/><stop offset=".3" stop-color="#fff" stop-opacity=".5"/><stop offset=".55" stop-opacity=".05"/><stop offset="1" stop-opacity=".55"/></linearGradient>
        <filter id="wk-blur" x="-10%" y="-20%" width="120%" height="150%"><feGaussianBlur stdDeviation="7"/></filter>
        <symbol id="wk-socket" viewBox="-23 -23 46 46"><circle cy="1.6" r="21.4" fill="#000" fill-opacity=".4"/><circle r="21" fill="url(#wk-nickel)"/><path d="M0-19.5 16.9-9.8V9.8L0 19.5-16.9 9.8V-9.8z" fill="#c9ced2" stroke="#4f565c" stroke-width=".8"/><circle r="13.2" fill="url(#wk-nickel)" stroke="#4f565c" stroke-width=".7"/><circle r="8.6" fill="#0b0d10"/><path d="M-6.4 4.6A8 8 0 0 0 6.4 4.6" stroke="#fff" stroke-opacity=".45" stroke-width="1.4"/></symbol>
        <g id="wk-plug"><path d="M-9 8H9L7.6 45A3 3 0 0 1 4.6 48H-4.6A3 3 0 0 1-7.6 45z" fill="currentColor"/><path d="M-9 8H9L7.6 45A3 3 0 0 1 4.6 48H-4.6A3 3 0 0 1-7.6 45z" fill="url(#wk-neck)"/><path d="M-8.4 28H8.4M-8.2 34H8.2M-8 40H8" stroke="#000" stroke-opacity=".32" stroke-width="2"/><circle cy="2.5" r="18.5" fill="#000" fill-opacity=".32"/><circle r="18" fill="currentColor"/><circle r="18" fill="url(#wk-cap)"/><circle r="11.5" fill="none" stroke="#000" stroke-opacity=".26" stroke-width="1.6"/><circle r="10.4" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".9"/></g>
      </defs></svg>
      <div class="wk-head">
        <div class="wk-say"><h2>Keep the tools.<br>Lose the retyping.</h2><p>Causeway plugs into the systems you already run, so an order is typed once and turns up everywhere it is needed.</p><a class="wk-btn" href="#">See all 60 connections</a></div>
        <div class="wk-flows" role="radiogroup" aria-label="What happens to">${FLOWS.map(({ name, says }, i) => `<label class="wk-c${i + 1}"><input type="radio" name="wk-flow" id="wk-flow-${i + 1}"><i></i><b>${name}</b><span>${says}</span>${panel('strip', strip(i))}</label>`).join('')}</div>
      </div>
      ${panel('wide', WIDE)}
    </section>`,
});
