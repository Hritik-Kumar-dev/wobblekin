import { add, eyesOf, hiddenInputs, isWide, mix, shapeOf } from '../kit.ts';
import { cols, colsCss, gold, spring, vivid } from './parts.ts';

// A tin toy with a key in its side. Wind it up and it leaves, and comes back with something.

const TRIPS = ['Back in a minute', 'Gone to fetch someone', 'On holiday'];
const LISTS = [['Product', 'Overview', 'Pricing', 'Updates'], ['Company', 'About', 'Careers', 'Contact'], ['Help', 'Guides', 'Community', 'Status']];
const SECONDS = 5.4;

const wheel = (x: number, r: number, hex: string, trim: string) => `<g class="wk-wheel"><circle cx="${x}" cy="0" r="${r}" fill="#2a2320"/><circle cx="${x}" cy="0" r="${r - 6}" fill="${trim}"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M${x} ${-r + 9}l8 11h-16z" fill="${hex}" transform="rotate(${a} ${x} 0)"/>`).join('')}<circle cx="${x}" cy="0" r="8" fill="#c9d2d6"/><circle cx="${x - 2}" cy="-2" r="3" fill="#ffffff"/></g>`;
/** The printed tin wagon, as long as whoever stands on it. */
const wagon = (w: number, hex: string, trim: string) => {
  const n = Math.round((w - 40) / 26);
  const step = (w - 40) / n;
  return `<svg class="wk-tin" viewBox="0 0 ${w} 122" aria-hidden="true"><defs><linearGradient id="wk-shine" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".22" stop-color="#fff" stop-opacity=".12"/><stop offset=".3" stop-color="#fff" stop-opacity=".34"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a0a00" stop-opacity=".42"/></linearGradient></defs>
      <path d="M12 10h${w - 24}a12 12 0 0 1 12 12v44a14 14 0 0 1-14 14H14A14 14 0 0 1 0 66V22a12 12 0 0 1 12-12z" fill="${hex}"/><path d="M0 24h${w}v7H0zM0 62h${w}v7H0z" fill="${trim}"/><path d="${Array.from({ length: n }, (_, i) => `M${(20 + i * step).toFixed(1)} 58l${(step / 2).toFixed(1)}-23 ${(step / 2).toFixed(1)} 23z`).join('')}" fill="#fff6e2"/><path d="${Array.from({ length: n }, (_, i) => `M${(20 + i * step + step / 2).toFixed(1)} 56m-3.500 0a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0`).join('')}" fill="#e5402f"/>
      <path d="M12 10h${w - 24}a12 12 0 0 1 12 12v44a14 14 0 0 1-14 14H14A14 14 0 0 1 0 66V22a12 12 0 0 1 12-12z" fill="url(#wk-shine)"/><path d="M6 6h${w - 12}a5 5 0 0 1 0 10H6A5 5 0 0 1 6 6z" fill="${mix(hex, '#ffffff', 0.45)}"/><path d="M6 13h${w - 12}" stroke="#1a0a00" stroke-opacity=".3" stroke-width="3"/>
      <path d="M32 84a46 46 0 0 1 92 0zM${w - 124} 84a46 46 0 0 1 92 0z" fill="${mix(hex, '#1a0a00', 0.45)}"/><g transform="translate(0 86)">${wheel(78, 35, hex, trim)}${wheel(w - 78, 35, hex, trim)}</g></svg>`;
};
const chick = '<svg viewBox="0 0 90 92" aria-hidden="true"><path d="M18 60C10 20 34 8 50 12c20 4 26 22 24 36 0 22-14 28-30 28-14 0-24-6-26-16z" fill="#ffd03c"/><path d="M12 44c-8 2-10 12-4 18 8 8 24 6 28-4z" fill="#f2ab1d"/><path d="M72 30l16 5-15 8z" fill="#f4703a"/><circle cx="58" cy="30" r="5" fill="#2a2320"/><path d="M14 74h62v6H14z" fill="#e5402f"/><circle cx="28" cy="82" r="9" fill="#2a2320"/><circle cx="62" cy="82" r="9" fill="#2a2320"/><circle cx="28" cy="82" r="4" fill="#fff6e2"/><circle cx="62" cy="82" r="4" fill="#fff6e2"/></svg>';

add({
  id: 'footer-spot', kind: 'Footers', name: 'Wind-up toy', tags: 'simple links standing mascot wind up key tin toy shelf drive', height: 602, fonts: ['familjen'], toy: true,
  palette: { bg: '#40231a', ink: '#ffe9d3', accent: '#1fb0a2', soft: '#5a3426' }, style: 'flat', cast: ['greeter'],
  css: ({ cast, style }) => {
    const wide = isWide(cast[0]);
    const u = (n: number) => `calc(var(--u) * ${n})`;
    const s = shapeOf(cast[0], style);
    const long = wide ? 620 : 300;
    const tall = wide ? Math.min(300, 560 / s) : Math.min(272, 250 / s);
    const at = (i: number) => `&:has(#wk-trip-${i}:checked)`;
    return `${hiddenInputs()}${colsCss}
    --u: clamp(0.72px, 100vw / 1440, 1.15px); padding-top: clamp(2.75rem, 5vw, 4.5rem);
    .wk-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2.25rem 4rem; padding: 0 clamp(1.25rem, 6vw, 5.5rem); }
    h2 { max-width: 7ch; font: 700 clamp(3rem, 5.6vw, 5.6rem)/0.92 'Familjen Grotesk', sans-serif; letter-spacing: -0.045em; }
    .wk-cols { gap: 2rem clamp(1.75rem, 4vw, 4rem); }

    .wk-lane { position: relative; height: ${u(tall + 104 + 74)}; margin-top: ${wide ? '1.5rem' : `calc(8rem - var(--u) * ${Math.round(tall)})`}; padding: 0; border: 0; min-width: 0; pointer-events: none; }
    .wk-shelf { position: absolute; inset: auto 0 0; height: ${u(90)}; background: repeating-linear-gradient(91deg, rgb(70 30 5 / 0.1) 0 2px, transparent 2px 23px, rgb(255 230 190 / 0.1) 23px 25px, transparent 25px 61px) 0 ${u(24)} / auto no-repeat, linear-gradient(#e0ac72 0, #d39a5f ${u(22)}, #f0c391 ${u(22)}, #b97b46 ${u(28)}, #a4673a); box-shadow: 0 ${u(-1)} 0 rgb(255 240 215 / 0.35); }
    .wk-shelf p { position: absolute; left: clamp(1.25rem, 6vw, 5.5rem); bottom: ${u(14)}; color: #2f1608; font-size: 1rem; font-weight: 600; }
    .wk-plate { position: absolute; left: 50%; bottom: ${u(13)}; display: none; padding: 0.4rem 1.3rem 0.45rem; border-radius: 6px; background: radial-gradient(circle at 0.55rem 50%, #6b4408 0 2px, transparent 3px), radial-gradient(circle at calc(100% - 0.55rem) 50%, #6b4408 0 2px, transparent 3px), ${gold}; box-shadow: 0 2px 3px rgb(50 20 0 / 0.55), inset 0 1px 0 rgb(255 255 255 / 0.7); color: #3a2204; font-size: 1rem; font-weight: 700; white-space: nowrap; translate: -50% 0; pointer-events: auto; cursor: pointer; }

    .wk-toy { --far: calc(60vw + ${u(long + 80)}); --spin: ${wide ? 2500 : 2050}deg; position: absolute; z-index: 2; left: 50%; bottom: ${u(76)}; width: ${u(long)}; margin-left: ${u(-long / 2)}; }
    .wk-toy::before { content: ''; position: absolute; inset: auto ${u(8)} ${u(-7)}; height: ${u(16)}; border-radius: 50%; background: radial-gradient(closest-side, rgb(50 18 0 / 0.6), transparent); }
    .wk-tin { position: relative; overflow: visible; }
    .wk-who { position: absolute; left: 50%; bottom: ${u(108)}; width: ${u(tall * s)}; margin-left: ${u((-tall * s) / 2)}; transform-origin: 50% 100%; }
    .wk-wheel { transform-box: fill-box; transform-origin: 50% 50%; }
    .wk-key { position: absolute; left: 50%; bottom: ${u(33)}; width: ${u(104)}; height: ${u(104)}; margin-left: ${u(-52)}; filter: drop-shadow(0 ${u(3)} ${u(2)} rgb(40 15 0 / 0.5)); }
    .wk-key svg { overflow: visible; transition: rotate 300ms cubic-bezier(0.34, 1.6, 0.6, 1); rotate: -24deg; }
    @media (hover: hover) { .wk-lane:has(.wk-wind:hover, .wk-plate:hover) .wk-key svg { rotate: -62deg; } }
    .wk-wind { position: absolute; inset: ${u(-tall)} 0 0; display: none; pointer-events: auto; cursor: pointer; }
    .wk-lane:has(.wk-wind:active, .wk-plate:active) .wk-key svg { rotate: -120deg; }
    ${[0, 1, 2, 3].map((i) => `${at(i)} .wk-from-${i}`).join(', ')} { display: block; }
    .wk-from-1, .wk-from-2, .wk-from-3 { animation: wk-busy ${SECONDS}s; }
    .wk-in:focus-visible ~ .wk-toy .wk-key { outline: 3px solid var(--ink); border-radius: 50%; }

    .wk-gift { position: absolute; visibility: hidden; transition: visibility 0s ${SECONDS * 0.5}s; } ${[1, 2, 3].map((i) => `${at(i)} .wk-gift-${i}`).join(', ')} { visibility: visible; }
    .wk-air { left: ${u(-92)}; bottom: ${u(96)}; width: ${u(150)}; transform-origin: 72% 100%; animation: wk-sway 2.6s ease-in-out infinite alternate; }
    .wk-tow { right: calc(100% + ${u(4)}); bottom: ${u(-2)}; display: flex; align-items: end; gap: ${u(18)}; } .wk-tow svg { width: ${u(66)}; } .wk-tow::after { content: ''; position: absolute; z-index: -1; left: ${u(30)}; right: ${u(-10)}; bottom: ${u(18)}; height: ${u(2.5)}; background: #ffe9d3; }
    .wk-palm { right: ${u(-14)}; bottom: ${u(104)}; width: ${u(118)}; transform-origin: 50% 100%; }
    .wk-shades { overflow: visible; }

    .wk-note { position: absolute; z-index: 1; left: 50%; bottom: ${u(78)}; padding: 0.9rem 1.5rem 1rem; background: linear-gradient(#fffdf6, #fff3dc); border-top: 3px solid #e8d7b4; box-shadow: 0 0.5rem 0.5rem -0.3rem rgb(40 12 0 / 0.6); color: #40231a; font: 700 1.45rem/1.1 'Familjen Grotesk', sans-serif; letter-spacing: -0.02em; white-space: nowrap; translate: -50% 0; transform-origin: 50% 100%; visibility: hidden; }
    ${[1, 2, 3].map((i) => `${at(i)} { .wk-toy { animation: wk-trip-${i} ${SECONDS}s both; } .wk-wheel { animation: wk-roll-${i} ${SECONDS}s both; } .wk-key { animation: wk-turn-${i} ${SECONDS}s both; } .wk-who { animation: wk-rock-${i} 360ms 830ms ease-in-out 12; } .wk-note-${i} { animation: wk-sign-${i} ${SECONDS}s both; } }`).join('\n    ')}
    @media (max-width: 64rem) { .wk-lane { margin-top: ${wide ? '1.5rem' : '0.5rem'}; } .wk-toy { --spin: 1500deg; } }
    @media (max-width: 40rem) { ${wide ? `.wk-lane { --u: calc(100vw / 760); height: ${u(tall + 104 + 110)}; }` : `.wk-toy { left: 58%; } .wk-plate, .wk-note { left: 58%; }`} .wk-shelf p { bottom: auto; top: calc(100% + 1rem); color: var(--ink); } padding-bottom: 3.5rem; overflow: hidden; }
    @media (prefers-reduced-motion: reduce) { .wk-toy, .wk-wheel, .wk-key, .wk-who, .wk-note, .wk-air, .wk-from-1, .wk-from-2, .wk-from-3 { animation: none !important; } .wk-gift { transition: none; } }`;
  },
  after: `@keyframes wk-sway { from { rotate: -3deg; } to { rotate: 3deg; } }
@keyframes wk-busy { 0%, 97% { visibility: hidden; } }
${[1, 2, 3].map((i) => `@keyframes wk-trip-${i} { 0%, 6% { transform: none; } 3%, 9% { transform: translateX(-7px); } 12% { transform: none; } 15% { transform: translateX(-12px); animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.7); } 44% { transform: translateX(var(--far)); visibility: visible; } 44.1%, 57.9% { transform: translateX(calc(var(--far) * -1)); visibility: hidden; } 58% { transform: translateX(calc(var(--far) * -1)); visibility: visible; animation-timing-function: cubic-bezier(0.15, 0.55, 0.35, 1); } 97% { transform: translateX(7px); } 100% { transform: none; } }
@keyframes wk-roll-${i} { 0%, 12% { rotate: 0deg; } 15% { rotate: -20deg; animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.7); } 44%, 58% { rotate: var(--spin); animation-timing-function: cubic-bezier(0.15, 0.55, 0.35, 1); } 97% { rotate: calc(var(--spin) * 2 + 12deg); } 100% { rotate: calc(var(--spin) * 2); } }
@keyframes wk-turn-${i} { 0% { rotate: 0deg; animation-timing-function: ease-in-out; } 5% { rotate: -180deg; animation-timing-function: ease-in-out; } 10% { rotate: -360deg; animation-timing-function: ease-in-out; } 15% { rotate: -540deg; } 97%, 100% { rotate: 0deg; } }
@keyframes wk-rock-${i} { 25% { rotate: 2.6deg; } 75% { rotate: -2.6deg; } }
@keyframes wk-sign-${i} { 0%, 22% { visibility: hidden; transform: scaleY(0); } 23% { visibility: visible; transform: scaleY(0); animation-timing-function: ${spring(4.5, 1.8, 20)}; } 36%, 88% { visibility: visible; transform: none; } 89%, 100% { visibility: hidden; } }`).join('\n')}`,
  html: ({ art, p, cast, style }) => {
    const wide = isWide(cast[0]);
    const hex = vivid(p.accent) > 0.3 ? p.accent : '#1fb0a2';
    const trim = '#ffd257';
    const eyes = eyesOf(cast[0], style);
    const across = Math.min(0.96, Math.max(0.3, eyes.wide * 1.75));
    return `
    <footer class="wk-footer-spot">
      <div class="wk-top">
        <h2>Come back soon</h2>
        <nav class="wk-cols" aria-label="Footer">
          ${cols(LISTS)}
        </nav>
      </div>
      <fieldset class="wk-lane" aria-label="Wind up the toy">
        ${['At home', ...TRIPS].map((t, i) => `<input class="wk-in" type="radio" name="wk-trip" id="wk-trip-${i}" aria-label="${t}"${i ? '' : ' checked'}>`).join('')}
        <div class="wk-shelf"><p>© 2026 Your company</p></div>
        ${TRIPS.map((t, i) => `<p class="wk-note wk-note-${i + 1}">${t}</p>`).join('')}
        <div class="wk-toy">
          <svg class="wk-gift wk-gift-1 wk-air" viewBox="0 0 150 250" aria-hidden="true"><path d="M108 246C100 180 60 150 40 96M108 246C104 180 84 130 88 74M108 246C108 190 124 160 122 122" fill="none" stroke="#ffe9d3" stroke-width="2"/>${[[40, 56, '#ffd257'], [90, 34, '#e5402f'], [122, 84, hex]].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="27" ry="33" fill="${c}"/><path d="M${+x - 5} ${+y + 38}l5-7 5 7z" fill="${c}"/><path d="M${+x - 14} ${+y - 6}q2-13 11-17" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>`).join('')}</svg>
          <div class="wk-gift wk-gift-2 wk-tow">${chick}${chick}</div>
          <svg class="wk-gift wk-gift-3 wk-palm" viewBox="0 0 120 190" aria-hidden="true"><path d="M58 186C50 130 56 90 70 58" fill="none" stroke="#b97b46" stroke-width="13"/><path d="M52 160l14-3M52 136l15-2M55 112l14 0M61 88l13 3" stroke="#8a5528" stroke-width="4"/><path d="M70 58C40 30 14 40 4 66 26 54 46 54 70 58zM70 58C52 20 28 8 8 16 34 22 50 36 70 58zM70 58C76 22 98 8 116 20 96 26 82 38 70 58zM70 58C96 36 114 50 118 76 102 60 88 56 70 58z" fill="#36b37e"/><path d="M70 58C40 30 14 40 4 66M70 58C96 36 114 50 118 76" fill="none" stroke="#1f8a5c" stroke-width="3"/><circle cx="64" cy="64" r="8" fill="#7a4a22"/><circle cx="78" cy="66" r="8" fill="#6a3f1c"/></svg>
          <div class="wk-who">${art(0)}${wide ? '' : `<svg class="wk-gift wk-gift-3 wk-shades" viewBox="0 0 100 38" style="left:${((eyes.x - across / 2) * 100).toFixed(1)}%;top:${(eyes.y * 100).toFixed(1)}%;width:${(across * 100).toFixed(1)}%;translate:0 -46%" aria-hidden="true"><path d="M4 6h92" stroke="#1c1614" stroke-width="6" stroke-linecap="round"/><path d="M6 6h38v12a19 17 0 0 1-38 0zM56 6h38v12a19 17 0 0 1-38 0z" fill="#1c1614"/><path d="M13 11h12l-8 12zM63 11h12l-8 12z" fill="#fff" fill-opacity=".55"/></svg>`}</div>
          ${wagon(wide ? 620 : 300, hex, trim)}
          <div class="wk-key" aria-hidden="true"><svg viewBox="0 0 104 104"><defs><linearGradient id="wk-brass" x2="1" y2="1"><stop stop-color="#fff6cf"/><stop offset=".4" stop-color="#ffd05c"/><stop offset="1" stop-color="#a86c12"/></linearGradient></defs><path fill-rule="evenodd" d="M52 38C44 20 14 20 8 40c-4 14 0 26 12 32 14 6 26-2 32-12 6 10 18 18 32 12 12-6 16-18 12-32C90 20 60 20 52 38zM36 52c-4 10-16 12-20 2-2-8 2-18 10-18 6 0 10 8 10 16zM68 52c4 10 16 12 20 2 2-8-2-18-10-18-6 0-10 8-10 16z" fill="url(#wk-brass)" stroke="#7a4c0c" stroke-width="2.500"/><circle cx="52" cy="50" r="10" fill="#fff0b8" stroke="#7a4c0c" stroke-width="2.500"/></svg></div>
          ${[1, 2, 3, 1].map((to, from) => `<label class="wk-wind wk-from-${from}" for="wk-trip-${to}" title="Turn the key"></label>`).join('')}
        </div>
        ${[1, 2, 3, 1].map((to, from) => `<label class="wk-plate wk-from-${from}" for="wk-trip-${to}">Turn the key</label>`).join('')}
      </fieldset>
    </footer>`;
  },
});
