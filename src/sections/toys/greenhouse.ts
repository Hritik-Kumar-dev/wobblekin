import { add, mix, navCss, on } from '../kit.ts';
import { STAY, spring } from './parts.ts';

// The menu is a greenhouse. Point at a shelf and the can comes over; what you water grows, and stays grown.

const SHELVES = ['Shade lovers', 'Hard to kill', 'In flower', 'Leafy ones'];
const daisy = (x: number, i: number) => `<svg class="wk-daisy" style="left:${x}%;--d:${900 + i * 160}ms" viewBox="0 0 40 60" aria-hidden="true"><path d="M20 58Q24 40 20 24" stroke="#3f8f4a" stroke-width="4" fill="none"/><path d="M21 44q10-9 15-3-6 7-15 3z" fill="#4fa858"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="20" cy="8" rx="5" ry="8" fill="#ffffff" transform="rotate(${a} 20 18)"/>`).join('')}<circle cx="20" cy="18" r="6" fill="#ffc928"/></svg>`;

add({
  id: 'header-mega', kind: 'Headers', name: 'Greenhouse menu', tags: 'nav dropdown mega menu shop categories plants water grow', height: 540, spill: true, fonts: ['capra'], toy: true,
  palette: { bg: '#16463a', ink: '#ffffff', accent: '#ffb3cf', soft: '#e3f4e4' }, style: 'flat', cast: ['mushroom', 'cactus', 'flower', 'plant'],
  css: ({ p }) => `${navCss}
    .wk-brand { font: 400 1.9rem/1 Caprasimo, serif; }
    .wk-nav-cta { padding: 0.65rem 1.4rem; border-radius: 999px; background: var(--accent); color: ${on(p.accent)}; }
    .wk-nav nav { align-items: center; }
    summary { padding: 0.65rem 0; font-weight: 600; cursor: pointer; list-style: none; }
    summary::-webkit-details-marker { display: none; }
    summary svg { display: inline; width: 0.8em; margin-left: 0.4em; transition: rotate 180ms; }
    details[open] summary svg { rotate: 180deg; }

    .wk-house { position: absolute; z-index: 5; inset: calc(100% - 0.35rem) clamp(0.75rem, 6vw, 5.5rem) auto; transform-origin: 50% 0; animation: wk-raise 520ms cubic-bezier(0.2, 1.2, 0.4, 1); filter: drop-shadow(0 26px 26px rgb(4 24 16 / 0.42)); }
    .wk-glass { position: relative; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); height: 24rem; overflow: hidden; border: 0.75rem solid #ffffff; border-radius: 1.6rem; background: linear-gradient(115deg, transparent 0 18%, rgb(255 255 255 / 0.55) 18% 25%, transparent 25% 29%, rgb(255 255 255 / 0.55) 29% 31%, transparent 31% 66%, rgb(255 255 255 / 0.5) 66% 74%, transparent 74%), linear-gradient(${mix(p.soft, '#bfe6f0', 0.4)}, ${mix(p.soft, '#8fd0a0', 0.32)}); }
    .wk-glass::before { content: ''; position: absolute; inset: 4.6rem 0 auto; height: 0.5rem; background: #ffffff; box-shadow: 0 2px 0 rgb(20 60 40 / 0.14); }
    .wk-nav nav .wk-shelf { position: relative; display: block; padding: 0; text-decoration: none; }
    .wk-shelf + .wk-shelf::after { content: ''; position: absolute; left: -0.25rem; top: 0; bottom: 4.2rem; width: 0.5rem; background: #ffffff; box-shadow: 2px 0 0 rgb(20 60 40 / 0.12); }
    .wk-shelf > b { position: absolute; z-index: 3; left: 0.7rem; right: 0.7rem; bottom: 0.65rem; padding: 0.55rem 0.4rem 0.65rem; border-radius: 0.5rem; background: #fffaf0; color: #1e3a2a; font-size: 1.08rem; font-weight: 700; line-height: 1.2; text-align: center; box-shadow: 0 2px 0 #c9b893, 0 5px 8px rgb(40 20 0 / 0.35); transition: background-color 180ms, color 180ms; }
    .wk-bed { position: absolute; z-index: 2; inset: auto 0 0; height: 4.4rem; background: repeating-linear-gradient(90deg, rgb(70 34 10 / 0.16) 0 2px, transparent 2px 34px), linear-gradient(#c98d55, #a4673a); box-shadow: inset 0 3px 0 #e5b27c, inset 0 -5px 0 #84502a; }
    .wk-soil { position: absolute; z-index: 1; inset: auto 0 4rem; height: 1.5rem; border-radius: 60% 60% 0 0 / 100% 100% 0 0; background: radial-gradient(circle at 20% 60%, #7a5236 0 3px, transparent 4px) 0 0 / 34px 18px, #5a3822; }
    .wk-plant { position: absolute; z-index: 1; left: 5%; right: 5%; bottom: 3.9rem; height: 14rem; transform: scale(0.62); transform-origin: 50% 100%; transition: transform 0s ${STAY}; }
    .wk-plant > svg { width: 100%; height: 100%; }
    .wk-daisy { position: absolute; z-index: 2; bottom: 4.4rem; width: 1.7rem; margin-left: -0.85rem; transform: scale(0); transform-origin: 50% 100%; transition: transform 0s ${STAY}; }
    .wk-can { --at: 0; position: absolute; z-index: 4; left: 0; top: 0.4rem; width: 25%; pointer-events: none; opacity: 0; transform: translateX(calc(var(--at) * 100%)); transition: transform 620ms cubic-bezier(0.4, 0, 0.2, 1), opacity 260ms 500ms; }
    .wk-can > svg { width: 9.2rem; margin-left: calc(50% + 0.4rem); overflow: visible; transform-origin: 62% 60%; transition: transform 300ms; }
    .wk-water { opacity: 0; } .wk-water path { animation: wk-drip 460ms linear var(--d) infinite; }
    ${SHELVES.map((_, i) => `&:has(.wk-s${i}:is(:hover, :focus-visible)) .wk-can { --at: ${i}; }`).join('\n    ')}
    &:has(.wk-shelf:is(:hover, :focus-visible)) .wk-can { opacity: 1; transition-delay: 0s; > svg { transform: rotate(-24deg); transition: transform 420ms 420ms cubic-bezier(0.34, 1.4, 0.6, 1); } .wk-water { opacity: 1; transition: opacity 80ms 720ms; } }
    .wk-shelf:is(:hover, :focus-visible) { .wk-plant { transform: scale(1.04); transition: transform 1500ms 760ms ${spring(4, 2, 28)}; } .wk-daisy { transform: scale(var(--k, 1)); transition: transform 700ms var(--d) ${spring(4.5, 1.6, 20)}; } > b { background: var(--accent); color: ${on(p.accent)}; } }
    @media (max-width: 52rem) {
      .wk-nav { gap: 1rem; } .wk-nav nav { display: flex; } .wk-nav nav > a { display: none; }
      .wk-glass { grid-template-columns: repeat(2, minmax(0, 1fr)); height: auto; } .wk-shelf { height: 15rem; } .wk-glass::before, .wk-can { display: none; } .wk-plant { height: 9.4rem; transform: none; }
      .wk-shelf:nth-child(3)::after { display: none; }
    }
    @media (prefers-reduced-motion: reduce) { .wk-house, .wk-water path { animation: none; } .wk-can, .wk-can > svg, .wk-plant, .wk-daisy { transition-duration: 1ms !important; } }`,
  after: `@keyframes wk-raise { from { opacity: 0; transform: scaleY(0.6); } }
@keyframes wk-drip { from { transform: translate(0, 0); opacity: 1; } to { transform: translate(-5px, 74px); opacity: 0.3; } }`,
  html: ({ art, p }) => {
    const [tin, dark, pale] = [p.accent, mix(p.accent, '#5a1030', 0.34), mix(p.accent, '#ffffff', 0.55)];
    return `
    <header class="wk-header-mega">
      <div class="wk-nav">
        <a class="wk-brand" href="#">Potluck</a>
        <nav aria-label="Main">
          <details open>
            <summary>Plants<svg viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M1 1.500l5 5 5-5"/></svg></summary>
            <div class="wk-house"><div class="wk-glass">
              ${SHELVES.map((l, i) => `<a class="wk-shelf wk-s${i}" href="#"><span class="wk-soil"></span><span class="wk-bed"></span><span class="wk-plant">${art(i)}</span>${daisy(16 + ((i * 7) % 9), 0)}${daisy(80 + ((i * 5) % 9), 1)}<b>${l}</b></a>`).join('\n              ')}
              <div class="wk-can" aria-hidden="true"><svg viewBox="0 0 170 120"><g class="wk-water" stroke="#4aa8e0" stroke-width="5" stroke-linecap="round">${Array.from({ length: 7 }, (_, i) => `<path style="--d:${-i * 66}ms" d="M${-6 + ((i * 5) % 7) * 3} ${38 + ((i * 3) % 5) * 2}l-1 9"/>`).join('')}</g><path d="M118 34C168 10 178 92 132 100" fill="none" stroke="${dark}" stroke-width="10"/><path d="M118 34C168 10 178 92 132 100" fill="none" stroke="${tin}" stroke-width="5"/><path d="M64 86L20 32l-9 8 44 70z" fill="${dark}"/><path d="M-6 38l26-24 9 11-24 25z" fill="${pale}" stroke="${dark}" stroke-width="3" stroke-linejoin="round"/><path d="M58 34h72l8 76q-44 12-88 0z" fill="${tin}"/><path d="M112 34h18l8 76q-10 4-22 5z" fill="${dark}" fill-opacity=".45"/><path d="M66 42l-5 60" stroke="${pale}" stroke-width="7" stroke-linecap="round"/><ellipse cx="94" cy="34" rx="36" ry="8" fill="${dark}"/><path d="M58 34a36 8 0 0 1 72 0" fill="none" stroke="${pale}" stroke-width="4"/><path d="M84 66c-7-9 3-16 10-8 7-8 17-1 10 8l-10 10z" fill="${pale}"/></svg></div>
            </div></div>
          </details>
          ${['Pots', 'Care guides', 'Gift cards'].map((l) => `<a href="#">${l}</a>`).join('')}
        </nav>
        <a class="wk-nav-cta" href="#">Basket</a>
      </div>
    </header>`;
  },
});
