import { add, hiddenInputs, isWide, mix, shapeOf } from '../kit.ts';
import { cols, colsCss, spring, vivid } from './parts.ts';

// The page is a theatre and this is its last act. Pull the rope and the curtain comes down; shout, and it goes up again.

const LISTS = [['Product', 'Overview', 'Pricing', 'Updates'], ['Company', 'About', 'Careers', 'Contact'], ['Help', 'Guides', 'Community', 'Status']];
const FOLD = 76;
const SWAG = 240;
/** The front row from behind, each around its own neck. */
const FANS = [
  '<circle cy="-56" r="42"/><path d="M-40-72l-4-44 34 20zM40-72l4-44-34 20z"/>',
  '<circle cy="-54" r="44"/><circle cy="-108" r="20"/>',
  '<circle cy="-52" r="41"/><circle cx="-34" cy="-88" r="18"/><circle cx="34" cy="-88" r="18"/>',
  '<circle cy="-52" r="40"/><path d="M-40-66a40 40 0 0 1 80 0zM-46-68h92v13h-92z"/><circle cy="-112" r="13"/>',
  '<circle cy="-50" r="38"/><path d="M-26-76C-44-140-34-168-22-166-8-164-6-124-8-84zM26-76C44-140 34-168 22-166 8-164 6-124 8-84z"/>',
  '<circle cy="-52" r="40"/><circle cx="-34" cy="-74" r="21"/><circle cx="34" cy="-74" r="21"/><circle cy="-96" r="24"/><circle cx="-42" cy="-46" r="18"/><circle cx="42" cy="-46" r="18"/>',
  '<circle cy="-54" r="42"/><path d="M-36-76C-66-92-74-44-58-20-46-24-40-44-38-56zM36-76C66-92 74-44 58-20 46-24 40-44 38-56z"/>',
  '<circle cy="-52" r="40"/><path d="M-6-90L-19-126h6L0-90zM0-90L13-126h6L6-90z"/><circle cx="-18" cy="-130" r="9"/><circle cx="18" cy="-130" r="9"/>',
];
const ORDER = [1, 0, 5, 3, 2, 7, 6, 1, 4, 3, 0, 5, 2, 6];

add({
  id: 'footer-horizon', kind: 'Footers', name: 'Curtain call', tags: 'wide full width landscape cat big links theatre curtain stage show the end encore', height: 806, fonts: ['rozha'], toy: true,
  palette: { bg: '#16264f', ink: '#fff1d6', accent: '#c9202e', soft: '#f3b740' }, style: 'flat', cast: ['footer-long-cat'],
  css: ({ p, cast, style }) => {
    const u = (n: number) => `calc(var(--u) * ${n})`;
    const wide = isWide(cast[0]);
    const s = shapeOf(cast[0], style);
    const w = wide ? Math.min(980, 300 * s) : Math.min(560, 290 * s);
    const red = vivid(p.accent) > 0.3 ? p.accent : '#c9202e';
    const [deep, lit, dark] = [mix(red, '#1a0010', 0.62), mix(red, '#ff9a7a', 0.24), mix(red, '#1a0010', 0.36)];
    const shut = '&:has(#wk-act-shut:checked)';
    const encore = '&:has(#wk-act-encore:checked)';
    return `${hiddenInputs()}${colsCss}
    --u: clamp(0.62px, 100vw / 1440, 1.3px);
    .wk-top { position: relative; display: flex; flex-wrap: wrap; align-items: start; justify-content: space-between; gap: 1.75rem 4rem; padding: clamp(2.5rem, 3.6vw, 3.4rem) clamp(1.25rem, 6vw, 5.5rem) clamp(2.25rem, 3vw, 2.8rem); }
    h2 { max-width: 13ch; font: 400 clamp(2.7rem, 4.8vw, 5rem)/0.98 'Rozha One', serif; letter-spacing: -0.015em; }

    .wk-stage { position: relative; height: ${u(560)}; padding: 0; border: 0; min-width: 0; overflow: hidden; background: #0d1020; }
    .wk-set, .wk-boards, .wk-pelmet, .wk-shells, .wk-fans { position: absolute; left: 0; width: 100%; }
    .wk-set { top: 0; height: ${u(424)}; } .wk-boards { bottom: ${u(104)}; height: ${u(92)}; }
    .wk-lip { position: absolute; inset: auto 0 0; height: ${u(105)}; background: linear-gradient(rgb(0 0 0 / 0.55), transparent 22%), linear-gradient(${p.soft} 0 ${u(6)}, transparent 0), linear-gradient(${dark}, ${mix(red, '#000000', 0.75)}); }
    .wk-star { position: absolute; left: calc(50% - ${u(w / 2)}); bottom: ${u(132)}; width: ${u(w)}; transform-origin: 50% 100%; }
    .wk-star::before { content: ''; position: absolute; inset: auto 4% ${u(-9)}; height: ${u(22)}; border-radius: 50%; background: radial-gradient(closest-side, rgb(40 14 0 / 0.45), transparent); }
    .wk-beam { position: absolute; inset: 0 0 ${u(104)}; background: conic-gradient(from 168deg at 26% -14%, transparent 0 3deg, rgb(255 248 214 / 0.42) 5deg 13deg, transparent 15deg) , conic-gradient(from 176deg at 74% -14%, transparent 0 3deg, rgb(255 248 214 / 0.42) 5deg 13deg, transparent 15deg); mix-blend-mode: soft-light; }

    .wk-drape { position: absolute; z-index: 2; top: 0; bottom: ${u(100)}; width: 50.4%; transition: transform 1700ms cubic-bezier(0.62, 0, 0.24, 1); background: linear-gradient(rgb(0 0 0 / 0.34), transparent 34% 82%, rgb(255 190 110 / 0.2)), repeating-linear-gradient(90deg, ${deep} 0, ${red} ${u(20)}, ${lit} ${u(32)}, ${red} ${u(44)}, ${deep} ${u(FOLD)}); }
    .wk-drape::after { content: ''; position: absolute; left: 0; right: 0; bottom: ${u(-7)}; height: ${u(34)}; background: repeating-linear-gradient(90deg, rgb(90 40 0 / 0.55) 0 ${u(2)}, transparent ${u(2)} ${u(5)}) 0 100% / 100% ${u(18)} no-repeat, linear-gradient(90deg, rgb(60 20 0 / 0.5), transparent 26% 58%, rgb(60 20 0 / 0.5)) 0 0 / ${u(FOLD)} 100%, linear-gradient(${mix(p.soft, '#ffffff', 0.35)}, ${p.soft} 40%, ${mix(p.soft, '#7a3a00', 0.4)}); -webkit-mask: radial-gradient(50% 100% at 50% 0, #000 97%, transparent) 0 0 / ${u(FOLD)} 100%; mask: radial-gradient(50% 100% at 50% 0, #000 97%, transparent) 0 0 / ${u(FOLD)} 100%; }
    .wk-drape-l { left: 0; transform-origin: 0 50%; transform: scaleX(0.145); } .wk-drape-r { right: 0; transform-origin: 100% 50%; transform: scaleX(0.145); }
    ${shut} .wk-drape { transform: none; }
    .wk-pelmet { z-index: 4; top: ${u(-2)}; height: ${u(150)}; filter: drop-shadow(0 ${u(9)} ${u(8)} rgb(10 0 0 / 0.5)); }

    .wk-end { position: absolute; z-index: 3; left: 0; right: 0; bottom: ${u(196)}; padding: 0; font: 400 ${u(176)}/1 'Rozha One', serif; letter-spacing: -0.03em; text-align: center; color: transparent; background: linear-gradient(#fff6cf 18%, #ffd46a 42%, #b8751a 56%, #ffe9a8 72%, #c98a22); background-clip: text; -webkit-background-clip: text; filter: drop-shadow(0 ${u(4)} 0 ${deep}) drop-shadow(0 ${u(12)} ${u(10)} rgb(20 0 0 / 0.5)); opacity: 0; transform: scale(0.86); pointer-events: none; transition: opacity 260ms, transform 0s 260ms; }
    ${shut} .wk-end { opacity: 1; transform: none; transition: opacity 500ms 1350ms, transform 1100ms 1350ms ${spring(5, 1.4, 22)}; }

    .wk-rope { position: absolute; z-index: 5; top: ${u(40)}; right: ${u(116)}; width: ${u(76)}; height: ${u(318)}; cursor: pointer; transform-origin: 50% 0; animation: wk-hang 3.4s ease-in-out infinite alternate; -webkit-tap-highlight-color: transparent; }
    .wk-rope svg { height: 100%; transition: translate 420ms ${spring(4, 1.6, 18)}; } .wk-rope:active svg { translate: 0 ${u(34)}; transition-duration: 90ms; }
    @media (hover: hover) { .wk-rope:hover svg { translate: 0 ${u(11)}; } }
    .wk-in:focus-visible ~ .wk-rope { outline: 3px solid ${p.soft}; }
    .wk-shout { position: absolute; z-index: 6; left: calc(50% + ${u(196)}); bottom: ${u(148)}; padding: 0.55rem 1.5rem 0.65rem; border-radius: 1.6rem; background: #ffffff; color: #20131a; font-size: 1.3rem; font-weight: 700; cursor: pointer; scale: 0; transform-origin: 20% 130%; rotate: -4deg; transition: scale 160ms; }
    .wk-shout::after { content: ''; position: absolute; left: 1.6rem; top: calc(100% - 2px); width: 1.3rem; height: 1rem; background: #ffffff; clip-path: polygon(0 0, 100% 0, 0 100%); }
    ${shut} .wk-shout { scale: 1; transition: scale 600ms 2100ms ${spring(4.5, 1.8, 20)}; } @media (hover: hover) { ${shut} .wk-shout:hover { scale: 1.1; transition: scale 200ms; } }
    ${shut} .wk-rope[for="wk-act-shut"], .wk-rope[for="wk-act-encore"] { display: none; } ${shut} .wk-rope[for="wk-act-encore"] { display: block; }

    .wk-shells { z-index: 3; bottom: ${u(88)}; height: ${u(46)}; } .wk-glow { position: absolute; z-index: 3; inset: auto 0 ${u(100)}; height: ${u(250)}; background: linear-gradient(transparent, rgb(255 196 110 / 0.4)); opacity: 0.35; pointer-events: none; transition: opacity 1200ms; } ${shut} .wk-glow { opacity: 1; }
    .wk-fans { z-index: 5; bottom: 0; height: ${u(176)}; pointer-events: none; }
    .wk-fan { transform-origin: 50% 100%; transform-box: fill-box; }
    .wk-hand { transform: translateY(150px); transition: transform 500ms var(--d) cubic-bezier(0.3, 1.3, 0.5, 1); }
    ${shut} .wk-hand, ${encore} .wk-hand { transform: none; }
    ${shut} .wk-fan { animation: wk-nod-a 420ms calc(1500ms + var(--d)) ease-in-out 5 alternate; } ${encore} .wk-fan { animation: wk-nod-b 420ms calc(500ms + var(--d)) ease-in-out 9 alternate; }
    ${shut} .wk-hand { transition-delay: calc(1400ms + var(--d)); animation: wk-down-a 500ms calc(4300ms + var(--d)) ease-in forwards; } ${encore} .wk-hand { animation: wk-down-b 500ms calc(4700ms + var(--d)) ease-in forwards; }
    ${shut} .wk-palm { animation: wk-clap-a 130ms calc(1500ms + var(--d)) ease-in-out 22 alternate; } ${encore} .wk-palm { animation: wk-clap-b 130ms calc(300ms + var(--d)) ease-in-out 34 alternate; }

    ${encore} .wk-star { animation: wk-bow 2600ms 1300ms both; }
    .wk-rose { position: absolute; z-index: 2; left: var(--x); bottom: calc(var(--u) * var(--y)); width: ${u(74)}; rotate: var(--r); opacity: 0; } ${encore} .wk-rose { animation: wk-throw 1000ms calc(1700ms + var(--d)) both; }
    @media (max-width: 48rem) { .wk-rope { right: ${u(80)}; } .wk-end { font-size: ${u(140)}; bottom: ${u(220)}; } .wk-shout { left: auto; right: 1.25rem; bottom: ${u(170)}; } .wk-star { ${wide ? `width: ${u(Math.min(w, 760))}; left: calc(50% - ${u(Math.min(w, 760) / 2)});` : ''} } }
    @media (max-width: 40rem) { .wk-stage { --u: 0.8px; } .wk-star { ${wide ? `width: 88vw; left: 6vw;` : ''} } .wk-rope { right: 0; } .wk-end { font-size: 20vw; } .wk-drape-l, .wk-drape-r { transform: scaleX(0.12); } }
    @media (prefers-reduced-motion: reduce) { .wk-rope, .wk-fan, .wk-hand, .wk-palm, .wk-star, .wk-rose { animation: none !important; } ${encore} .wk-rose { opacity: 1; } .wk-drape { transition-duration: 1ms; } .wk-hand { transition: none; transform: translateY(150px) !important; } .wk-end { transform: none !important; transition: opacity 400ms !important; } .wk-shout { transition: none !important; } }`;
  },
  after: `@keyframes wk-hang { from { rotate: -1.6deg; } to { rotate: 1.6deg; } }
@keyframes wk-bow { 0%, 100% { transform: none; } 12% { transform: translateY(calc(var(--u) * -34)) scale(0.98, 1.03); } 22% { transform: scale(1.03, 0.94); } 32% { transform: none; } 46%, 66% { transform: scale(1.02, 0.86); } 80% { transform: scale(0.99, 1.02); } }
@keyframes wk-throw { 0% { opacity: 1; transform: translate(var(--from), calc(var(--u) * 330)) rotate(-300deg); animation-timing-function: cubic-bezier(0.15, 0.7, 0.5, 1); } 58% { opacity: 1; transform: translate(calc(var(--from) * 0.35), calc(var(--u) * -120)) rotate(-90deg); animation-timing-function: cubic-bezier(0.6, 0, 0.85, 0.5); } 100% { opacity: 1; transform: none; } }
${['a', 'b'].map((k) => `@keyframes wk-nod-${k} { from { transform: none; } to { transform: translateY(-7px) rotate(1.5deg); } }
@keyframes wk-clap-${k} { from { transform: none; } to { transform: translateX(var(--in)) rotate(var(--tip)); } }
@keyframes wk-down-${k} { from { transform: none; } to { transform: translateY(150px); } }`).join('\n')}`,
  html: ({ art, p, dark }) => {
    const red = vivid(p.accent) > 0.3 ? p.accent : '#c9202e';
    const [deep, lit] = [mix(red, '#1a0010', 0.5), mix(red, '#ff9a7a', 0.28)];
    const seat = mix(p.bg, '#070918', dark ? 0.62 : 0.92);
    // white gloves, so the clapping can be seen
    const palm = (k: 1 | -1) => `<g class="wk-palm" style="--in:${k * 9}px;--tip:${k * 9}deg"><path d="M${-21 * k} -122L${-46 * k} -36" stroke-width="16" stroke-linecap="round"/><use href="#wk-glove" transform="translate(${-19 * k} -137) scale(${k} 1) rotate(9)"/></g>`;
    const glove = '<g id="wk-glove"><path d="M-12 18C-16 4-16-12-10-19-4-25 8-24 12-17c4 7 3 23 1 35z" fill="#fff6e4"/><path d="M11 0c7-6 13-1 9 6l-9 11z" fill="#fff6e4"/><path d="M-5-19v13M1-21v14M7-19v12" stroke="#c8b79a" stroke-width="2" stroke-linecap="round"/><path d="M-13 13q13 5 27 0v7q-14 4-27 0z" fill="#e6d6b8"/></g>';
    const cloud = 'M0 40a24 24 0 0 1 10-46 38 38 0 0 1 70-13 30 30 0 0 1 50 19 22 22 0 0 1 2 40z';
    const swag = `<path d="M0 0h${SWAG}v44Q120 138 0 44z" fill="${red}"/><path d="M0 0h${SWAG}L${SWAG} 44Q${SWAG - 6} 58 ${SWAG - 14} 68 176 20 120 20 64 20 14 68 6 58 0 44z" fill="${deep}" fill-opacity=".55"/><path d="M8 14Q120 104 232 14M20 6Q120 74 220 6" fill="none" stroke="${lit}" stroke-width="7" stroke-opacity=".75"/><path d="M0 40Q120 134 240 40" fill="none" stroke="${p.soft}" stroke-width="9"/><path d="M0 50Q120 146 240 50" fill="none" stroke="${mix(p.soft, '#7a3a00', 0.18)}" stroke-width="15" stroke-dasharray="3 2.500"/>`;
    const rope = '<svg viewBox="0 0 76 318" aria-hidden="true"><path d="M38 0v214" stroke="#c98a22" stroke-width="11"/><path d="M38 0v214" stroke="#ffe39a" stroke-width="11" stroke-dasharray="3 7"/><path d="M22 214h32l6 26H16z" fill="#f3b740"/><circle cx="38" cy="214" r="17" fill="#ffd46a"/><circle cx="33" cy="208" r="5" fill="#fff6cf"/><path d="M16 238h44l8 74q-30 10-60 0z" fill="#d9961f"/><path d="M22 242l-6 70M30 242l-4 73M38 242v74M46 242l4 73M54 242l6 70" stroke="#8a5a12" stroke-width="2.500"/><path d="M14 236h48v9H14z" fill="#ffe39a"/></svg>';
    return `
    <footer class="wk-footer-horizon">
      <div class="wk-top">
        <h2>That is the end of the page</h2>
        <nav class="wk-cols" aria-label="Footer">
          ${cols(LISTS)}
        </nav>
      </div>
      <fieldset class="wk-stage" aria-label="The curtain">
        ${['open', 'shut', 'encore'].map((k, i) => `<input class="wk-in" type="radio" name="wk-act" id="wk-act-${k}" aria-label="${['Curtain up', 'Curtain down', 'Encore'][i]}"${i ? '' : ' checked'}>`).join('')}
        <svg class="wk-set" viewBox="0 0 1440 424" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="wk-sky" x2="0" y2="1"><stop stop-color="#5fb7e6"/><stop offset="1" stop-color="#d9f1f4"/></linearGradient></defs><path d="M0 0h1440v424H0z" fill="url(#wk-sky)"/><path d="M1080 0v120M300 0v150M560 0v96M860 0v166" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><circle cx="1080" cy="176" r="62" fill="#ffd257"/><circle cx="1080" cy="176" r="62" fill="none" stroke="#f0a62a" stroke-width="7" stroke-dasharray="14 12"/><g fill="#ffffff" stroke="#bfe0ea" stroke-width="3">${[[234, 172, 1], [494, 118, 0.8], [790, 188, 0.95]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="${cloud}"/>`).join('')}</g><path d="M0 330Q200 214 420 306T860 286 1240 300 1440 262V424H0z" fill="#8ccf9b"/><path d="M0 372Q260 286 560 356T1100 344 1440 330V424H0z" fill="#58b283"/></svg>
        <svg class="wk-boards" viewBox="0 0 1440 92" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h1440v92H0z" fill="#d79a5e"/><path d="${Array.from({ length: 31 }, (_, i) => `M${720 + (i - 15) * 62} 0L${720 + (i - 15) * 92} 92`).join('')}" stroke="#a5672f" stroke-width="2.500"/><path d="M0 0h1440v14H0z" fill="#7a4418" fill-opacity=".35"/></svg>
        <div class="wk-beam"></div>
        <div class="wk-star">${art(0)}</div>
        ${[[24, 118, -14, 0, 300], [33, 134, 22, 260, -200], [41, 112, 160, 120, 100], [54, 122, 12, 420, -260], [62, 110, -30, 60, 240], [70, 132, 170, 340, 120], [78, 116, 8, 200, -180]].map(([x, y, r, d, from]) => `<svg class="wk-rose" style="--x:${x}%;--y:${y};--r:${r}deg;--d:${d}ms;--from:${from}px" viewBox="0 0 74 30" aria-hidden="true"><path d="M70 17Q44 22 20 14" fill="none" stroke="#2f8f4e" stroke-width="4" stroke-linecap="round"/><path d="M46 18q8-12 18-8-6 10-18 8zM38 18q4 12 14 10-2-10-14-10z" fill="#3fa85f"/><circle cx="15" cy="14" r="13" fill="#e23a4e"/><path d="M8 14a7 7 0 1 1 8 7 5 5 0 1 1 1-9" fill="none" stroke="#8f1428" stroke-width="3" stroke-linecap="round"/></svg>`).join('')}
        <div class="wk-drape wk-drape-l"></div><div class="wk-drape wk-drape-r"></div>
        <p class="wk-end">The end</p>
        <div class="wk-glow"></div>
        <div class="wk-lip"></div>
        <svg class="wk-pelmet" aria-hidden="true"><defs><pattern id="wk-swag" width="${SWAG}" height="150" patternUnits="userSpaceOnUse">${swag}</pattern></defs><rect width="100%" height="100%" fill="url(#wk-swag)"/></svg>
        <svg class="wk-shells" viewBox="0 0 1440 46" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g id="wk-shell"><path d="M-34 46a34 34 0 0 1 68 0z" fill="#d9961f"/><path d="M-26 46a26 28 0 0 1 52 0z" fill="#ffe39a"/><path d="M0 46V20M0 46l-14-22M0 46l14-22M0 46l-24-12M0 46l24-12" stroke="#b8751a" stroke-width="2.500"/></g>${Array.from({ length: 13 }, (_, i) => `<use href="#wk-shell" x="${i * 120}"/>`).join('')}</svg>
        <svg class="wk-fans" viewBox="0 0 1440 176" preserveAspectRatio="xMidYMax slice" fill="${seat}" stroke="${seat}" aria-hidden="true"><defs>${glove}${FANS.map((f, k) => `<g id="wk-fan-${k}">${f}</g>`).join('')}</defs>${ORDER.map((k, i) => {
          const x = 40 + i * 105;
          return `<g transform="translate(${x} ${186 + ((i * 7) % 4) * 5})"><g class="wk-fan" style="--d:${(i * 137) % 420}ms"><g class="wk-hand">${palm(1)}${palm(-1)}</g><use href="#wk-fan-${k}" stroke="#ffcf7a" stroke-opacity=".5" stroke-width="3"/><use href="#wk-fan-${k}" stroke="none"/><path d="M-74 40C-72-14-40-22 0-22s72 8 74 62z"/></g></g>`;
        }).join('')}</svg>
        <label class="wk-rope" for="wk-act-shut" title="Pull the rope">${rope}</label><label class="wk-rope" for="wk-act-encore" title="Pull the rope">${rope}</label>
        <label class="wk-shout" for="wk-act-encore">Encore!</label>
      </fieldset>
    </footer>`;
  },
});
