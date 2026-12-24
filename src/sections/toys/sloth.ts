import { rng } from '../../lib/geometry.ts';
import { add, btnCss, mix, on } from '../kit.ts';
import { STAY, links, menu, menuCss } from './parts.ts';

// Point at a link and the sloth sets off for it. It gets there, hand over hand, in its own time.

const LINKS = ['Coffee', 'Subscriptions', 'Cafés', 'Journal'];
const r = (v: number) => +v.toFixed(1);
/** Five pulls along the branch, with a rest after each. */
const PULLS = `linear(${Array.from({ length: 41 }, (_, i) => {
  const [pull, t] = [Math.floor(i / 8), (i % 8) / 8];
  const k = Math.min(1, t / 0.75);
  return i === 40 ? 1 : +((pull + k * k * (3 - 2 * k)) / 5).toFixed(3);
}).join(', ')})`;
const PACE = 3400;
const branch = () => {
  const rand = rng('branch');
  const edge = (y: number) => Array.from({ length: 21 }, (_, i) => [i * 120, y + (rand() - 0.5) * 7]);
  const [top, foot] = [edge(9), edge(33)];
  const run = (pts: number[][]) => pts.slice(1).map(([x, y], i) => `Q${r(pts[i][0] + 60)} ${r(pts[i][1] + (rand() - 0.5) * 5)} ${x} ${r(y)}`).join('');
  const back = [...foot].reverse();
  const bark = Array.from({ length: 46 }, () => { const [x, y] = [rand() * 2360, 15 + rand() * 13]; return `M${r(x)} ${r(y)}q${r(12 + rand() * 20)} ${r((rand() - 0.5) * 5)} ${r(26 + rand() * 44)} 0`; }).join('');
  return `<path d="M0 ${r(top[0][1])}${run(top)}L2400 ${r(back[0][1])}${run(back)}z" fill="url(#wk-bark)"/><path d="${bark}" stroke="#6b3d1c" stroke-width="2.4" stroke-opacity=".6" fill="none" stroke-linecap="round"/><path d="M0 ${r(top[0][1] + 3)}${run(top.map(([x, y]) => [x, y + 3]))}" stroke="#e0a56c" stroke-width="3" stroke-opacity=".8" fill="none"/>${[430, 1130, 1880].map((x) => `<ellipse cx="${x}" cy="22" rx="11" ry="7" fill="#7b4822"/><ellipse cx="${x}" cy="22" rx="6" ry="3.500" fill="#59310f"/>`).join('')}`;
};
const leaves = (a: string, b: string) => `<path d="M60 14C40 10 22 26 12 54 40 56 60 40 60 14z" fill="${a}"/><path d="M60 14C74 26 82 48 74 80 52 66 48 38 60 14z" fill="${b}"/><path d="M60 14C84 8 106 20 118 46 90 52 68 40 60 14z" fill="${a}"/><path d="M58 18C44 30 30 42 18 50M62 20c8 16 11 32 11 50M64 18c16 8 32 16 46 25" stroke="#0b3a20" stroke-opacity=".35" stroke-width="2.500" fill="none"/>`;

add({
  id: 'header-hang', kind: 'Headers', name: 'Sloth on its way', tags: 'nav bar sloth branch simple slow hover climbs', height: 330, spill: true, fonts: ['capra'], toy: true,
  palette: { bg: '#f7e0bd', ink: '#3a210f', accent: '#22724a', soft: '#fffaf0' }, style: 'flat', cast: ['sloth'],
  css: ({ p, dark, cast }) => `${menuCss}${btnCss()}
    --cell: clamp(7rem, 10.6vw, 10rem);
    .wk-bar { position: relative; z-index: 2; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 1rem; padding: 1.35rem clamp(1.25rem, 6vw, 5.5rem) 3.2rem; }
    .wk-brand { font: 400 2rem/1 Caprasimo, serif; letter-spacing: -0.02em; }
    .wk-bar > nav { display: grid; grid-template-columns: repeat(${LINKS.length}, var(--cell)); }
    .wk-bar > nav a { padding: 0.85rem 0; font-size: 1.1rem; font-weight: 700; text-align: center; border-radius: 99px; transition: background-color 160ms; }
    @media (hover: hover) { .wk-bar > nav a:hover { background: ${mix(p.bg, p.ink, 0.11)}; } }
    .wk-btn { justify-self: end; min-height: 3rem; padding: 0 1.4rem; background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    .wk-branch { position: absolute; z-index: 1; left: 50%; bottom: -0.7rem; width: 2400px; height: 42px; margin-left: -1200px; pointer-events: none; }
    .wk-wood { position: absolute; inset: 0; overflow: hidden; pointer-events: none; inset-block-end: -5rem; }
    .wk-leaf { position: absolute; bottom: 1.45rem; width: 7.5rem; transform-origin: 50% 12%; animation: wk-rustle 4.5s ease-in-out var(--d) infinite alternate; }
    .wk-climb { --at: 2.35; position: absolute; z-index: 3; left: 50%; top: calc(100% ${cast[0] === 'sloth' ? '- 1.75rem' : '+ 0.6rem'}); width: 9rem; margin-left: -4.5rem; transform: translateX(calc(var(--at) * var(--cell))); transition: transform ${PACE}ms ${PULLS} ${STAY}; }
    ${LINKS.map((_, i) => `&:has(.wk-bar > nav a:nth-child(${i + 1}):is(:hover, :focus-visible)) .wk-climb { --at: ${i - (LINKS.length - 1) / 2}; transition-delay: 0s; .wk-made { animation: wk-made-${i} ${PACE + 150}ms both; } .wk-going { animation: wk-going-${i} ${PACE + 150}ms both; } }`).join('\n    ')}
    .wk-poke { display: block; width: 100%; padding: 0; border: 0; background: none; cursor: pointer; transform-origin: 50% 0; animation: wk-sway 4.4s ease-in-out infinite alternate; -webkit-tap-highlight-color: transparent; }
    .wk-poke > div { transform-origin: 50% 0; transition: transform 2.6s linear(0, -0.5 9%, 0.4 20%, 1.38 32%, 1.2 41%, 0.72 53%, 0.86 62%, 1.12 73%, 0.96 86%, 1); }
    .wk-poke:active > div { transform: rotate(16deg); transition: transform 160ms ease-out; }
    .wk-swing { position: absolute; inset: -2.1rem 4% -0.6rem; border: solid #b98a4e; border-width: 0 4px 12px; border-bottom-color: #8a5326; border-radius: 0 0 5px 5px; }
    .wk-says { position: absolute; left: calc(100% - 0.6rem); top: 3.2rem; display: grid; font-weight: 700; white-space: nowrap; opacity: 0; transform: scale(0.7); transform-origin: 0 60%; transition: opacity 160ms, transform 260ms cubic-bezier(0.34, 1.6, 0.6, 1); pointer-events: none; }
    .wk-says span { grid-area: 1 / 1; justify-self: start; padding: 0.5rem 1rem 0.55rem; border-radius: 1.2rem 1.2rem 1.2rem 0.25rem; background: ${dark ? '#ffffff' : p.ink}; color: ${dark ? '#2a1a0c' : '#ffffff'}; }
    .wk-made { visibility: hidden; }
    &:has(.wk-bar > nav a:is(:hover, :focus-visible)) .wk-says { opacity: 1; transform: none; }
    @media (max-width: 52rem) { .wk-bar { grid-template-columns: 1fr auto auto; gap: 0.5rem; } .wk-brand { font-size: 1.6rem; } .wk-btn { padding: 0 1rem; font-size: 1rem; } .wk-bar > nav { display: none; } .wk-climb { left: 58%; --at: 0; width: 7.5rem; } }
    @media (max-width: 23rem) { .wk-brand { font-size: 1.35rem; } .wk-bar { gap: 0.2rem; } }
    @media (prefers-reduced-motion: reduce) { .wk-leaf, .wk-poke { animation: none; } .wk-climb { transition-duration: 1ms; } }`,
  after: `@keyframes wk-sway { from { rotate: -3deg; } to { rotate: 3deg; } }
@keyframes wk-rustle { from { rotate: -4deg; } to { rotate: 5deg; } }
${LINKS.map((_, i) => `@keyframes wk-made-${i} { 0%, 99% { visibility: hidden; } 100% { visibility: visible; } }\n@keyframes wk-going-${i} { 0%, 99% { visibility: visible; } 100% { visibility: hidden; } }`).join('\n')}`,
  html: ({ art, cast, p }) => {
    const [a, b] = [mix(p.accent, '#7fd36a', 0.35), mix(p.accent, '#0d3b22', 0.25)];
    return `
    <header class="wk-header-hang">
      <div class="wk-bar">
        <a class="wk-brand" href="#">Slowpoke</a>
        <nav aria-label="Main">${links(LINKS)}</nav>
        <a class="wk-btn" href="#">Shop beans</a>
        ${menu(LINKS)}
      </div>
      <div class="wk-wood" aria-hidden="true">
        <svg class="wk-branch" style="bottom:4.3rem" viewBox="0 0 2400 42"><defs><linearGradient id="wk-bark" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c2834a"/><stop offset=".5" stop-color="#a5693a"/><stop offset="1" stop-color="#713f1b"/></linearGradient></defs>${branch()}</svg>
        ${[[2, -8], [21, 6], [83, -4], [94, 10]].map(([x, t], i) => `<svg class="wk-leaf" style="left:${x}%;--d:${-i * 1.3}s" viewBox="0 0 130 90"><g transform="rotate(${t} 60 14)">${leaves(i % 2 ? b : a, i % 2 ? a : b)}</g></svg>`).join('')}
      </div>
      <div class="wk-climb">
        <button class="wk-poke" type="button" aria-label="Give it a push"><div>${cast[0] === 'sloth' ? '' : '<i class="wk-swing"></i>'}${art(0)}</div></button>
        <p class="wk-says" aria-hidden="true"><span class="wk-going">On my way.</span><span class="wk-made">Made it.</span></p>
      </div>
    </header>`;
  },
});
