import { add, btnCss, mix, on } from '../kit.ts';
import { STAY, links, menu, menuCss } from './parts.ts';

// It hops along the top of the header to whatever you point at, and its feet are not clean.

const LINKS = ['Features', 'Templates', 'Pricing', 'Help'];
const HOP = 540;
const print = '<path d="M12 30V14M12 18L3 8M12 18l9-10M12 14V3" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" fill="none"/>';

add({
  id: 'header-pill', kind: 'Headers', name: 'Chick with muddy feet', tags: 'nav floating rounded pill mascot logo hop footprints hover', height: 224, spill: true, toy: true,
  palette: { bg: '#a9cdf8', ink: '#182340', accent: '#ffc21a', soft: '#ffffff' }, style: 'flat', cast: ['chick'],
  css: ({ p }) => {
    const spots = [...LINKS.map((_, i) => [`.wk-pill > nav a:nth-child(${i + 1})`, `calc(var(--cell) * ${i - (LINKS.length - 1) / 2})`]), ['.wk-pill > .wk-btn', 'calc(var(--wide) / 2 - 5.6rem)'], ['.wk-brand', 'calc(var(--wide) / -2 + 4.6rem)']];
    return `${menuCss}${btnCss()}
    --cell: clamp(6.4rem, 9.4vw, 8.6rem); --wide: min(74rem, 100vw - 2 * clamp(0.75rem, 4vw, 3rem));
    padding: 6.6rem clamp(0.75rem, 4vw, 3rem) 2rem;
    .wk-pill { position: relative; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; width: var(--wide); min-height: 5.4rem; margin: 0 auto; padding: 0.8rem 0.95rem 1rem 2.4rem; border-radius: 999px; background: linear-gradient(${p.soft} 60%, ${mix(p.soft, p.bg, 0.28)}); color: ${on(p.soft)}; box-shadow: inset 0 -5px 0 ${mix(p.soft, p.bg, 0.5)}, inset 0 3px 0 #ffffff, 0 18px 34px -14px ${mix(p.bg, '#0a1a40', 0.62)}; }
    .wk-brand { justify-self: start; font-size: 1.7rem; font-weight: 800; letter-spacing: -0.045em; }
    .wk-pill > nav { display: grid; grid-template-columns: repeat(${LINKS.length}, var(--cell)); }
    .wk-pill > nav a { position: relative; padding: 0.9rem 0; border-radius: 99px; font-weight: 600; text-align: center; transition: background-color 160ms; }
    @media (hover: hover) { .wk-pill > nav a:hover { background: ${mix(p.soft, p.bg, 0.34)}; } }
    .wk-btn { justify-self: end; background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; box-shadow: inset 0 -4px 0 ${mix(p.accent, '#7a3b00', 0.28)}, inset 0 2px 0 ${mix(p.accent, '#ffffff', 0.55)}; }
    .wk-steps { position: absolute; z-index: 1; left: 50%; top: 0.35rem; width: var(--cell); margin-left: calc(var(--cell) / -2); transform: translateX(var(--x)); color: #7b4a26; opacity: 0; pointer-events: none; transition: opacity 0s ${STAY}; }
    .wk-steps svg { position: absolute; left: calc(50% + var(--l) * 1px - 6px); width: 13px; rotate: var(--t); }
    .wk-chick { --x: calc(var(--wide) / -2 + 4.6rem); position: absolute; z-index: 2; left: 50%; bottom: calc(100% - 0.55rem); width: 5.8rem; margin-left: -2.9rem; transform: translateX(var(--x)); transition: transform ${HOP - 60}ms cubic-bezier(0.4, 0.1, 0.6, 0.9) ${STAY}; pointer-events: none; }
    .wk-chick > div { transform-origin: 50% 100%; }
    .wk-chick svg { width: auto; max-width: 100%; height: 5.8rem; margin: 0 auto; }
    .wk-peep { position: absolute; left: 82%; top: -0.4rem; padding: 0.3rem 0.85rem 0.4rem; border-radius: 1rem 1rem 1rem 0.2rem; background: ${on(p.bg)}; color: ${p.bg}; font-weight: 800; opacity: 0; transform-origin: 0 100%; }
    ${spots.map(([where, x], i) => `&:has(${where}:is(:hover, :focus-visible)) .wk-chick { --x: ${x}; transition-delay: 0s; > div { animation: wk-hop-${i} ${HOP}ms both; } .wk-peep { animation: wk-peep-${i} 1.5s ${HOP}ms; } }`).join('\n    ')}
    ${spots.map(([where, x], i) => (i < 5 ? `.wk-s${i} { --x: ${i < 4 ? x : 'calc(var(--wide) / 2 - 5.6rem)'}; } &:has(${where}:is(:hover, :focus-visible)) .wk-s${i} { opacity: 0.85; transition-delay: ${HOP - 80}ms; }` : '')).filter(Boolean).join('\n    ')}
    .wk-btn:is(:hover, :focus-visible) { animation: wk-dip 620ms ${HOP - 110}ms; }
    &:has(.wk-pill a:active) .wk-chick svg { transform: scale(1.18, 0.72); transform-origin: 50% 100%; }
    @media (max-width: 52rem) { padding-top: 5.2rem; .wk-pill { grid-template-columns: 1fr auto; padding-left: 1.6rem; } .wk-pill > nav, .wk-pill > .wk-btn, .wk-steps { display: none; } .wk-chick { width: 4.8rem; margin-left: -2.4rem; } .wk-chick svg { height: 4.8rem; } }
    @media (prefers-reduced-motion: reduce) { .wk-chick > div, .wk-btn, .wk-peep { animation: none !important; } .wk-chick { transition-duration: 1ms; } }`;
  },
  after: `${Array.from({ length: LINKS.length + 2 }, (_, i) => `@keyframes wk-hop-${i} { 0% { transform: scale(1.14, 0.8); animation-timing-function: cubic-bezier(0.1, 0.7, 0.4, 1); } 46% { transform: translateY(-2.9rem) scale(0.94, 1.08) rotate(${i % 2 ? 7 : -7}deg); animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.4); } 84% { transform: none; } 91% { transform: scale(1.16, 0.8); } 100% { transform: none; } }
@keyframes wk-peep-${i} { 0% { opacity: 0; transform: scale(0.4) rotate(-14deg); } 14%, 70% { opacity: 1; transform: none; } 100% { opacity: 0; transform: none; } }`).join('\n')}
@keyframes wk-dip { 0%, 100% { transform: none; } 22% { transform: translateY(5px) scaleY(0.94); } 58% { transform: translateY(-2px); } }`,
  html: ({ art }) => `
    <header class="wk-header-pill">
      <div class="wk-pill">
        <a class="wk-brand" href="#">Peep</a>
        <nav aria-label="Main">${links(LINKS)}</nav>
        <a class="wk-btn" href="#">Try it free</a>
        ${menu([...LINKS, 'Try it free'])}
        ${[0, 1, 2, 3, 4].map((i) => `<div class="wk-steps wk-s${i}" aria-hidden="true">${[[-19 + ((i * 5) % 7), -16, 1], [-1 - ((i * 3) % 4), 4, 7], [17 + ((i * 3) % 5), 18, -1]].map(([l, t, y]) => `<svg style="--l:${l};--t:${t}deg;top:${y}px" viewBox="0 0 24 32">${print}</svg>`).join('')}</div>`).join('')}
        <div class="wk-chick" aria-hidden="true"><div>${art(0)}<b class="wk-peep">Peep!</b></div></div>
      </div>
    </header>`,
});
