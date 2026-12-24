import { add, hiddenInputs, isWide, mix, on, shapeOf, silhouette } from '../kit.ts';
import { light } from '../../lib/color.ts';
import { rng } from '../../lib/geometry.ts';
import { asUrl, pairCss, placed, spring } from './parts.ts';

// The cookie notice is a cookie on a baking tray. Say yes and it gets eaten, say no and it rolls away. Either way the tray goes back to the kitchen.

/** Where the teeth go in, as shares of the drawing, and how big a mouth. The middle is left, because that is where the face is. */
const BITES = [[0.9, 0.16, 46], [0.07, 0.3, 42], [0.93, 0.74, 48], [0.24, 0.98, 46]];
const EACH = 440;
/** Enamel is never quite even: flecks of the other colour all over it. */
const flecks = (colour: string) => {
  const r = rng('enamel');
  return asUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="180"><g fill="${colour}">${Array.from({ length: 74 }, () => `<ellipse cx="${(r() * 220).toFixed(0)}" cy="${(r() * 180).toFixed(0)}" rx="${(0.5 + r() * r() * 2.6).toFixed(1)}" ry="${(0.5 + r() * r() * 2).toFixed(1)}" fill-opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`).join('')}</g></svg>`);
};
/** Paper torn off a roll with teeth on both ends. */
const teeth = (n: number) => `polygon(${[...Array.from({ length: n * 2 + 1 }, (_, i) => `${i % 2 ? '0' : '5px'} ${((i / (n * 2)) * 100).toFixed(1)}%`), ...Array.from({ length: n * 2 + 1 }, (_, i) => `${i % 2 ? '100%' : 'calc(100% - 5px)'} ${(100 - (i / (n * 2)) * 100).toFixed(1)}%`)].join(', ')})`;

add({
  id: 'notice-spot', kind: 'Page moments', name: 'Cookie on a tray', tags: 'cookie popup toast card corner message consent biscuit baking tray notice', height: 420, fonts: ['bagel'], toy: true, spill: true,
  palette: { bg: '#ffffff', ink: '#17234a', accent: '#ffc53a', soft: '#24489c' }, style: 'biscuit', cast: ['cookie'],
  css: ({ p, cast }) => {
    const wide = isWide(cast[0]);
    const dim = light(p.soft) < 0.6;
    const [yes, no] = ['&:has(#wk-cookie-yes:checked)', '&:has(#wk-cookie-no:checked)'];
    const [pale, deep] = [mix(p.soft, '#ffffff', dim ? 0.24 : 0.5), mix(p.soft, '#0a1024', dim ? 0.42 : 0.2)];
    const eaten = BITES.length * EACH;
    return `${hiddenInputs()}${pairCss(p)}
    width: min(100% - 2rem, 47rem); margin: 3.4rem auto 1.75rem; background: none; pointer-events: none;
    .wk-tray, .wk-tag { pointer-events: auto; }
    .wk-tray { position: relative; padding: 1.5rem; border-radius: 34px; background: ${flecks(dim ? '#ffffff' : p.ink)}, linear-gradient(150deg, ${pale}, ${p.soft} 34% 66%, ${deep}); box-shadow: inset 0 2px 1px rgb(255 255 255 / 0.55), inset 0 -3px 3px rgb(0 0 0 / 0.3), 0 2rem 2.6rem -1.2rem rgb(10 16 40 / 0.55), 0 0.4rem 0.8rem rgb(10 16 40 / 0.16); }
    .wk-tray::before { content: ''; position: absolute; inset: 0.75rem; border-radius: 24px; background: ${flecks(dim ? '#ffffff' : p.ink)} 60px 30px, linear-gradient(${deep}, ${mix(p.soft, deep, 0.4)}); box-shadow: inset 0 7px 12px rgb(0 0 0 / 0.42), inset 0 -1px 0 rgb(255 255 255 / 0.35); }
    .wk-grip { position: absolute; z-index: -1; top: 50%; width: 2.6rem; height: 7rem; border: 0.72rem solid ${p.soft}; border-radius: 1.7rem; box-shadow: inset 0 2px 2px rgb(0 0 0 / 0.35), 0 -2px 0 ${pale}, 0 1rem 1.2rem -0.5rem rgb(10 16 40 / 0.5); translate: 0 -50%; } .wk-grip-l { left: -1.55rem; } .wk-grip-r { right: -1.55rem; }

    .wk-sheet { position: relative; display: grid; grid-template-columns: ${wide ? '18rem' : '14.5rem'} minmax(0, 1fr); align-items: center; gap: 0 1.6rem; min-height: 14.5rem; padding: 1.6rem 2.2rem 1.6rem 1.2rem; }
    .wk-sheet::before { content: ''; position: absolute; inset: 0; background: radial-gradient(3.4rem 2.6rem at 6rem 11.6rem, rgb(150 110 40 / 0.16), transparent 72%), radial-gradient(1.1rem 0.9rem at 14.6rem 2.4rem, rgb(150 110 40 / 0.16) 60%, transparent 72%), radial-gradient(0.6rem 0.6rem at 15.9rem 11.9rem, rgb(150 110 40 / 0.14) 60%, transparent 76%), linear-gradient(101deg, transparent 61.5%, rgb(0 0 0 / 0.07) 62%, transparent 63%), linear-gradient(83deg, transparent 37.5%, rgb(0 0 0 / 0.06) 38%, transparent 39%), ${p.bg}; clip-path: ${teeth(22)}; }
    .wk-sheet > * { position: relative; }
    h2 { font: 400 clamp(1.9rem, 5vw, 2.75rem)/1 'Bagel Fat One', sans-serif; letter-spacing: -0.01em; } .wk-copy p { max-width: 30ch; margin: 0.7rem 0 1.2rem; }
    .wk-btn { min-height: 3.1rem; padding: 0 1.4rem; -webkit-tap-highlight-color: transparent; } &:has(#wk-cookie-yes:focus-visible) [for="wk-cookie-yes"], &:has(#wk-cookie-no:focus-visible) [for="wk-cookie-no"], &:has(#wk-cookie-ask:focus-visible) [for="wk-cookie-ask"] { outline: 3px solid currentColor; outline-offset: 3px; }

    .wk-treat { z-index: 1; ${wide ? 'margin: -4rem 0 -2.4rem -0.4rem;' : 'margin: -5.8rem -1.2rem -1.8rem -2.2rem; rotate: -7deg;'} }
    .wk-treat svg { overflow: visible; } .wk-treat > svg { filter: drop-shadow(0 3px 1px rgb(60 30 0 / 0.4)) drop-shadow(0 12px 9px rgb(60 30 0 / 0.32)); }
    .wk-bite, .wk-crumb { opacity: 0; }
    .wk-nom { position: absolute; left: var(--x); top: var(--y); color: var(--ink); font: 400 1.7rem/1 'Bagel Fat One', sans-serif; -webkit-text-stroke: 7px var(--bg); paint-order: stroke; rotate: var(--r); scale: 0; }
    @media (hover: hover) { &:has([for="wk-cookie-yes"]:hover):has(#wk-cookie-ask:checked) .wk-treat { animation: wk-shiver 90ms linear infinite alternate; } }

    ${yes} { .wk-bite { animation: wk-there 1ms calc(var(--n) * ${EACH}ms + 160ms) forwards; } .wk-crumb { animation: wk-crumb 620ms calc(var(--n) * ${EACH}ms + 160ms) forwards; } .wk-nom { animation: wk-nom ${EACH + 60}ms calc(var(--n) * ${EACH}ms + 130ms); } .wk-treat { animation: wk-chew ${EACH}ms 100ms ${BITES.length}; } .wk-tray { animation: wk-leave 760ms ${eaten + 700}ms forwards; } .wk-tag { animation: wk-tag 620ms ${eaten + 1350}ms ${spring(5, 1.3, 18)} backwards; } }
    ${no} { .wk-treat { animation: wk-roll 1500ms forwards; } .wk-tray { animation: wk-leave 760ms 1350ms forwards; } .wk-tag { animation: wk-tag 620ms 2000ms ${spring(5, 1.3, 18)} backwards; } }
    .wk-tag { position: absolute; right: 0; bottom: 0; display: flex; align-items: center; gap: 0.8rem; padding: 0.6rem 0.75rem 0.6rem 1.1rem; border-radius: 999px; background: linear-gradient(${pale}, ${p.soft} 40%, ${deep}); color: ${on(p.soft)}; font-weight: 700; box-shadow: inset 0 1px 1px rgb(255 255 255 / 0.5), 0 0.8rem 1.2rem -0.5rem rgb(10 16 40 / 0.5); visibility: hidden; } ${yes} .wk-tag, ${no} .wk-tag { visibility: visible; }
    .wk-tag label { display: grid; place-items: center; min-height: 2.4rem; padding: 0 1rem; border-radius: 999px; background: ${p.bg}; color: ${p.ink}; cursor: pointer; } ${yes} .wk-off, ${no} .wk-on { display: none; }

    @media (max-width: 46rem) {
      .wk-grip { display: none; } .wk-tray { padding: 1.1rem; border-radius: 28px; } .wk-tray::before { inset: 0.55rem; border-radius: 20px; }
      .wk-sheet { grid-template-columns: ${wide ? '10rem' : '8rem'} minmax(0, 1fr); gap: 0 0.9rem; min-height: 0; padding: 1.3rem 1.2rem 1.3rem 0.7rem; } .wk-sheet::before { background: ${p.bg}; }
      .wk-treat { grid-row: 1 / 3; ${wide ? 'margin: -2.6rem 0 -0.5rem;' : 'margin: -4.6rem -0.7rem 0 -1.3rem;'} } .wk-copy { display: contents; } .wk-copy p { margin: 0.5rem 0 0; font-size: 1rem; } .wk-actions { position: relative; grid-column: 1 / -1; margin: 1.1rem 0 0 0.5rem; } .wk-actions .wk-btn { flex: 1; padding: 0 0.5rem; } h2, .wk-copy p { position: relative; }
    }
    @media (max-width: 23rem) { .wk-sheet { grid-template-columns: minmax(0, 1fr); padding: 0 1.1rem 1.2rem; text-align: center; } .wk-treat { grid-row: auto; width: 9.5rem; margin: -2.6rem auto 0.4rem; } .wk-actions { gap: 0.5rem; margin-left: 0; } .wk-actions .wk-btn { padding: 0 0.3rem; font-size: 1rem; } }
    @media (prefers-reduced-motion: reduce) { *, .wk-treat, .wk-nom { animation: none !important; } ${yes} .wk-tray, ${no} .wk-tray { visibility: hidden; } }`;
  },
  after: `@keyframes wk-there { to { opacity: 1; } }
@keyframes wk-shiver { from { transform: translateX(-1.5px) rotate(-0.5deg); } to { transform: translateX(1.5px) rotate(0.5deg); } }
@keyframes wk-chew { 0%, 60%, 100% { transform: none; } 14% { transform: translate(5px, -7px) rotate(4deg) scale(0.97); } 32% { transform: translate(-4px, 3px) rotate(-3deg); } }
@keyframes wk-crumb { 0% { opacity: 1; translate: 0 0; animation-timing-function: cubic-bezier(0.2, 0.8, 0.6, 1); } 34% { translate: calc(var(--x) * 0.45) -30px; animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.6); } 100% { opacity: 1; translate: var(--x) var(--y); rotate: 260deg; } }
@keyframes wk-nom { 0% { scale: 0; } 28% { scale: 1.15; } 40%, 74% { scale: 1; opacity: 1; } 100% { scale: 1; opacity: 0; translate: 0 -0.8rem; } }
@keyframes wk-roll { 0% { transform: none; } 14% { transform: translateY(-2.4rem) rotate(10deg); } 26% { transform: rotate(-4deg) scale(1.03, 0.97); } 34% { transform: rotate(0deg); animation-timing-function: cubic-bezier(0.5, 0, 0.8, 0.6); } 72% { transform: translateX(-17rem) rotate(-330deg); opacity: 1; animation-timing-function: cubic-bezier(0.3, 0, 0.8, 0.5); } 99% { transform: translate(-25rem, 15rem) rotate(-520deg); opacity: 0; } 100% { transform: scale(0); opacity: 0; } }
@keyframes wk-leave { 0% { transform: none; } 24% { transform: translateY(-0.7rem) rotate(-0.6deg); animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.5); } 99% { transform: translateY(22rem) rotate(4deg); opacity: 0; } 100% { transform: scale(0); opacity: 0; visibility: hidden; } }
@keyframes wk-tag { from { transform: translateY(4rem) scale(0.7); opacity: 0; } }`,
  html: ({ art, cast, style }) => {
    const id = cast[0];
    const s = shapeOf(id, style);
    const [w, h] = s > 1 ? [214, 214 / s] : [214 * s, 214];
    const [x, y] = [120 - w / 2, 120 - h / 2];
    // drawings that are not biscuits yet are iced onto one
    const plain = style === 'biscuit' || isWide(id);
    const dough = (fill: string, down: number) => placed(silhouette(id, style, fill, 6), x, y + down, w, h);
    const r = rng('crumbs');
    const crumbs = BITES.flatMap(([bx, by], n) => Array.from({ length: 5 }, () => {
      const size = 0.6 + r() * 0.8;
      return `<g transform="translate(${(x + bx * w + (r() - 0.5) * 30).toFixed(0)} ${(y + by * h + (r() - 0.5) * 24).toFixed(0)}) scale(${size.toFixed(2)})"><path class="wk-crumb" style="--n:${n};--x:${((r() - 0.5) * 84).toFixed(0)}px;--y:${(10 + r() * 40).toFixed(0)}px" d="M-4-2L1-5 5-1 2 4-3 3z" fill="${['#c9813c', '#e2a661', '#9c5a24', '#f3dcb4'][Math.floor(r() * 4)]}"/></g>`;
    })).join('');
    return `
    <aside class="wk-notice-spot" aria-label="Cookies">
      ${[['ask', 'Ask me about cookies'], ['yes', 'Yes to cookies'], ['no', 'No to cookies']].map(([k, label], i) => `<input class="wk-in" type="radio" name="wk-cookie" id="wk-cookie-${k}" value="${k}" aria-label="${label}"${i ? '' : ' checked'}>`).join('')}
      <div class="wk-tray">
        <i class="wk-grip wk-grip-l"></i><i class="wk-grip wk-grip-r"></i>
        <div class="wk-sheet">
          <div class="wk-treat">
            <svg viewBox="0 0 240 240" aria-hidden="true">
              <defs>
                <g id="wk-mouth"><circle r="1"/><circle r="1" fill="none" stroke="#000" stroke-width=".56" stroke-linecap="round" stroke-dasharray="0 .5236"/></g>
                <mask id="wk-bites" maskUnits="userSpaceOnUse" x="-40" y="-40" width="320" height="320"><path d="M-40-40h320v320H-40z" fill="#fff"/>${BITES.map(([bx, by, size], n) => `<g class="wk-bite" style="--n:${n}"><use href="#wk-mouth" transform="translate(${(x + bx * w).toFixed(1)} ${(y + by * h).toFixed(1)}) scale(${size}) rotate(${n * 37})"/></g>`).join('')}</mask>
              </defs>
              <g mask="url(#wk-bites)">${plain ? '' : dough('#8a4c1b', 5) + dough('#d3924b', 0)}${placed(art(0), x, y, w, h)}</g>
              ${crumbs}
            </svg>
            ${[['64%', '-4%', '12deg'], ['-8%', '20%', '-16deg'], ['74%', '62%', '10deg'], ['6%', '86%', '-8deg']].map(([a, b, turn], n) => `<b class="wk-nom" style="--n:${n};--x:${a};--y:${b};--r:${turn}" aria-hidden="true">nom</b>`).join('')}
          </div>
          <div class="wk-copy">
            <h2>Would you like a cookie?</h2>
            <p>We use them to count visits, and for nothing else.</p>
            <div class="wk-actions"><label class="wk-btn wk-main" for="wk-cookie-yes">Yes, please</label><label class="wk-btn" for="wk-cookie-no">No, thanks</label></div>
          </div>
        </div>
      </div>
      <p class="wk-tag"><span class="wk-on">Cookies are on</span><span class="wk-off">Cookies are off</span><label for="wk-cookie-ask">Change</label></p>
    </aside>`;
  },
});
