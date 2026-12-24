import { actions, add, hiddenInputs, isWide, mix, shapeOf } from '../kit.ts';
import { pairCss, vivid } from './parts.ts';

// A toaster in a diner. Push the lever at eight, and whoever stands in the slot is up by noon.

const RUN = 3600;
const slice = (smile: boolean) => `<svg viewBox="0 0 150 160" aria-hidden="true"><path d="M28 22C50 2 100 2 122 22c16 12 14 34 2 42v82a10 10 0 0 1-10 10H36a10 10 0 0 1-10-10V64C14 56 12 34 28 22z" fill="#b06a28"/><path d="M36 31C54 14 96 14 114 31c11 8 10 24 0 30v84H36V61c-10-6-11-22 0-30z" fill="#f4d193"/><path d="M50 42c14-10 36-10 50 0 6 6 4 14-2 18v68H52V60c-6-4-8-12-2-18z" fill="#e5ab5b"/>${smile ? '<path d="M58 74v10M92 74v10M52 102q23 24 46 0" fill="none" stroke="#9a5a22" stroke-width="8" stroke-linecap="round"/>' : ''}</svg>`;
const flutes = [92, 106, 120].flatMap((x, i) => [x, 500 - x].map((at) => `M${at} 236V${140 - i * 16}`)).join('');

add({
  id: 'cta-spot', kind: 'Calls to action', name: 'Toaster at eight', tags: 'banner strip simple sign up toaster toast breakfast diner clock pop', height: 720, fonts: ['bagel'], toy: true,
  palette: { bg: '#79cfc7', ink: '#142f31', accent: '#df3528', soft: '#fff5e2' }, style: 'flat', cast: ['runner'],
  css: ({ p, cast, style, dark }) => {
    const u = (n: number) => `calc(var(--u) * ${n})`;
    const s = shapeOf(cast[0], style);
    const wide = isWide(cast[0]);
    const w = wide ? Math.min(430, 262 * s) : Math.min(268 * s, 290);
    const grout = mix(p.bg, dark ? '#000000' : '#ffffff', 0.36);
    const at = (s2: string) => `&:has(#wk-toast-${s2}:checked)`;
    return `${pairCss(p, '14px')}${hiddenInputs()}
    --u: clamp(0.62px, 100vw / 1440, 1.2px); background: linear-gradient(135deg, rgb(255 255 255 / ${dark ? 0.06 : 0.2}), transparent 34%) 0 0 / ${u(90)} ${u(90)}, linear-gradient(${grout} ${u(4)}, transparent 0) 0 0 / ${u(90)} ${u(90)}, linear-gradient(90deg, ${grout} ${u(4)}, transparent 0) 0 0 / ${u(90)} ${u(90)}, ${p.bg};
    .wk-split { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) ${u(500)}; align-items: end; gap: ${u(40)} ${u(70)}; min-height: ${u(720)}; padding: ${u(40)} calc(6vw + ${u(96)}) ${u(62)} clamp(1.25rem, 6vw, 5.5rem); }
    .wk-copy { position: relative; z-index: 3; display: grid; justify-items: start; gap: 1.4rem; align-self: center; padding-bottom: ${u(170)}; }
    h2 { font: 400 clamp(3.1rem, 6.3vw, 6.8rem)/0.98 'Bagel Fat One', system-ui, sans-serif; letter-spacing: -0.02em; }
    .wk-copy p { font-size: 1.3rem; font-weight: 600; }

    .wk-counter { position: absolute; inset: auto 0 0; height: ${u(166)}; background: repeating-linear-gradient(#ffffff 0 ${u(2)}, #b9c6cc ${u(5)}, #64737c ${u(8)}, #e8eef0 ${u(11)}) 0 100% / 100% ${u(44)} no-repeat, linear-gradient(${mix(p.accent, '#ffffff', 0.24)}, ${p.accent} 60%, ${mix(p.accent, '#000000', 0.2)}) 0 ${u(74)} / 100% ${u(48)} no-repeat, repeating-conic-gradient(${p.accent} 0 25%, ${p.soft} 0 50%) 50% 0 / ${u(74)} ${u(74)}; }
    .wk-counter::after { content: ''; position: absolute; inset: ${u(66)} 0 auto; height: ${u(8)}; background: linear-gradient(transparent, rgb(0 0 0 / 0.28)); }

    .wk-cook { position: relative; z-index: 2; width: ${u(500)}; height: ${u(290)}; padding: 0; border: 0; min-width: 0; }
    .wk-cook::before { content: ''; position: absolute; inset: auto ${u(-26)} ${u(-13)}; height: ${u(34)}; border-radius: 50%; background: radial-gradient(closest-side, rgb(20 4 0 / 0.62), rgb(20 4 0 / 0.3) 60%, transparent); }
    .wk-back, .wk-front { position: absolute; inset: 0; overflow: visible; }
    .wk-slot { position: absolute; inset: auto 0 ${u(226)}; height: 0; }
    .wk-in-slot { position: absolute; left: 0; right: 0; bottom: 0; height: ${u(340)}; clip-path: inset(-100vh -100vw 0 -100vw); }
    .wk-who { position: absolute; bottom: 0; left: calc(50% - ${u(w / 2)}); width: ${u(w)}; transform-origin: 50% 100%; }
    .wk-slice { position: absolute; bottom: ${u(-22)}; width: ${u(132)}; transform-origin: 50% 55%; } .wk-slice:nth-child(1) { left: ${u(98)}; rotate: -8deg; } .wk-slice:nth-child(2) { right: ${u(98)}; rotate: 9deg; }
    .wk-heat { position: absolute; left: 50%; bottom: ${u(-8)}; width: ${u(420)}; height: ${u(230)}; margin-left: ${u(-210)}; background: radial-gradient(50% 100% at 50% 100%, rgb(255 150 40 / 0.85), rgb(255 110 30 / 0.3) 50%, transparent); opacity: 0; }
    .wk-coil { opacity: 0; }
    .wk-lever { transition: translate 260ms cubic-bezier(0.34, 1.6, 0.6, 1); }
    .wk-bit { position: absolute; left: 50%; bottom: 0; width: ${u(8)}; height: ${u(6)}; border-radius: 40%; background: #a3622a; opacity: 0; }
    .wk-push { position: absolute; inset: ${u(-260)} 0 0; z-index: 4; display: none; cursor: pointer; }
    @media (hover: hover) { .wk-cook:has(.wk-push:hover) .wk-lever { translate: 0 11px; } }
    .wk-cook:has(.wk-push:active) .wk-lever { translate: 0 30px; }
    .wk-in:focus-visible ~ .wk-front { outline: 3px solid var(--ink); outline-offset: 6px; border-radius: 2rem; }
    ${['0', 'a', 'b'].map((k) => `${at(k)} .wk-from-${k}`).join(', ')} { display: block; }
    .wk-from-a, .wk-from-b { animation: wk-busy ${RUN}ms; }

    .wk-clock { position: absolute; z-index: 1; right: ${u(-138)}; bottom: ${u(388)}; width: ${u(176)}; }
    .wk-clock svg { overflow: visible; filter: drop-shadow(0 ${u(7)} ${u(6)} rgb(0 30 30 / 0.35)); }
    .wk-hour, .wk-minute { transform-origin: 80px 80px; } .wk-hour { rotate: 240deg; }
    .wk-ding { position: absolute; right: 82%; top: -14%; display: grid; place-items: center; width: ${u(128)}; aspect-ratio: 1; color: #3a1204; font: 400 ${u(30)}/1 'Bagel Fat One', system-ui, sans-serif; rotate: -12deg; scale: 0; background: #ffd23f; clip-path: polygon(50% 0, 60% 18%, 78% 7%, 79% 28%, 100% 29%, 88% 47%, 100% 62%, 81% 67%, 84% 88%, 64% 81%, 53% 100%, 41% 82%, 22% 92%, 21% 71%, 0 70%, 12% 52%, 0 34%, 20% 30%, 18% 9%, 38% 18%); }
    ${['a', 'b'].map((k) => `${at(k)} { .wk-who { animation: wk-up-${k} ${RUN}ms both; } .wk-slice:nth-child(1) { --fly: ${u(-104)}; --turn: -360deg; animation: wk-flip-${k} ${RUN}ms both; } .wk-slice:nth-child(2) { --fly: ${u(110)}; --turn: 360deg; animation: wk-flip-${k} ${RUN}ms both; } .wk-lever { animation: wk-lever-${k} ${RUN}ms both; } .wk-heat, .wk-coil { animation: wk-glow-${k} ${RUN}ms both; } .wk-front, .wk-back { animation: wk-hum-${k} 90ms 340ms linear 18 alternate; } .wk-hour { animation: wk-hours-${k} ${RUN}ms both; } .wk-minute { animation: wk-minutes-${k} ${RUN}ms both; } .wk-ding { animation: wk-ding-${k} ${RUN}ms both; } .wk-bit { animation: wk-crumb-${k} ${RUN}ms both; } }`).join('\n    ')}
    @media (max-width: 60rem) {
      .wk-split { grid-template-columns: minmax(0, 1fr); justify-items: center; gap: ${u(300)}; padding: 3rem 1.25rem ${u(62)}; } .wk-copy { justify-self: stretch; padding: 0; } .wk-clock { right: ${u(-40)}; }
    }
    @media (max-width: 40rem) { --u: calc(100vw / 560); .wk-clock { right: ${u(-14)}; bottom: ${u(420)}; width: ${u(150)}; } }
    @media (prefers-reduced-motion: reduce) { .wk-cook *, .wk-clock * { animation: none !important; } &:has(#wk-toast-a:checked, #wk-toast-b:checked) .wk-hour { rotate: 0deg; } }`;
  },
  after: ['a', 'b'].map((k) => `@keyframes wk-up-${k} { 0% { transform: none; animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.6); } 9% { transform: translateY(103%); } 55% { transform: translateY(103%); animation-timing-function: cubic-bezier(0.12, 0.7, 0.4, 1); } 66% { transform: translateY(calc(var(--u) * -150)) rotate(-6deg); animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.5); } 77% { transform: translateY(5%) scale(1.07, 0.92); animation-timing-function: ease-out; } 84% { transform: translateY(calc(var(--u) * -18)); animation-timing-function: ease-in; } 91% { transform: translateY(1%) scale(1.02, 0.97); } 100% { transform: none; } }
@keyframes wk-flip-${k} { 0% { transform: none; animation-timing-function: ease-in; } 9% { transform: translateY(130%); } 54% { transform: translateY(130%); animation-timing-function: cubic-bezier(0.12, 0.7, 0.4, 1); } 67% { transform: translate(var(--fly), calc(var(--u) * -262)) rotate(calc(var(--turn) * 0.55)); animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.5); } 80% { transform: translateY(6%) rotate(var(--turn)); animation-timing-function: ease-out; } 86% { transform: translateY(-7%) rotate(var(--turn)); } 92%, 100% { transform: rotate(var(--turn)); } }
@keyframes wk-lever-${k} { 0% { transform: none; } 7%, 54% { transform: translateY(86px); animation-timing-function: ease-out; } 57% { transform: translateY(-12px); } 62% { transform: translateY(5px); } 67%, 100% { transform: none; } }
@keyframes wk-glow-${k} { 0%, 9% { opacity: 0; } 26% { opacity: 1; } 34% { opacity: 0.8; } 44%, 55% { opacity: 1; } 68%, 100% { opacity: 0; } }
@keyframes wk-hum-${k} { from { transform: translateX(-1.2px); } to { transform: translateX(1.2px); } }
@keyframes wk-hours-${k} { 0%, 9% { rotate: 240deg; animation-timing-function: ease-in-out; } 55%, 100% { rotate: 360deg; } }
@keyframes wk-minutes-${k} { 0%, 9% { rotate: 0deg; animation-timing-function: ease-in-out; } 55%, 100% { rotate: 1440deg; } }
@keyframes wk-ding-${k} { 0%, 55% { scale: 0; } 60% { scale: 1.2; } 65%, 88% { scale: 1; } 93%, 100% { scale: 0; } }
@keyframes wk-crumb-${k} { 0%, 55% { opacity: 0; transform: none; } 56% { opacity: 1; transform: none; animation-timing-function: cubic-bezier(0.1, 0.7, 0.4, 1); } 66% { opacity: 1; transform: translate(var(--x), var(--y)) rotate(200deg); animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.6); } 80% { opacity: 1; } 84%, 100% { opacity: 0; transform: translate(calc(var(--x) * 1.7), calc(var(--u) * 210)) rotate(500deg); } }`).join('\n') + '\n@keyframes wk-busy { 0%, 96% { visibility: hidden; } }',
  html: ({ art, p }) => {
    const knob = vivid(p.accent) > 0.3 ? p.accent : '#df3528';
    const wall = mix(p.bg, '#ffffff', 0.55);
    const push = { 0: 'a', a: 'b', b: 'a' };
    return `
    <section class="wk-cta-spot">
      <div class="wk-counter"></div>
      <div class="wk-split">
        <div class="wk-copy">
          <h2>Be up and running by lunch</h2>
          <p>It takes about as long as toast.</p>
          ${actions('Create an account')}
        </div>
        <fieldset class="wk-cook" aria-label="Push the lever">
          ${['0', 'a', 'b'].map((k, i) => `<input class="wk-in" type="radio" name="wk-toast" id="wk-toast-${k}" aria-label="${['Eight o’clock', 'Toast', 'Toast again'][i]}"${i ? '' : ' checked'}>`).join('')}
          <svg class="wk-back" viewBox="0 0 500 290" aria-hidden="true"><path d="M112 46C140 18 360 18 388 46z" fill="#8d9ca5"/><path d="M112 46C140 18 360 18 388 46" fill="none" stroke="#ffffff" stroke-width="4"/><path d="M134 48C160 28 340 28 366 48z" fill="#1b120d"/><path class="wk-coil" d="M134 48C160 28 340 28 366 48z" fill="#ff8a2a"/></svg>
          <div class="wk-slot"><div class="wk-heat"></div><div class="wk-in-slot"><div class="wk-slice">${slice(true)}</div><div class="wk-slice">${slice(false)}</div><div class="wk-who">${art(0)}</div>${Array.from({ length: 11 }, (_, i) => `<i class="wk-bit" style="--x:calc(var(--u) * ${((i * 71) % 230) - 115});--y:calc(var(--u) * ${-110 - ((i * 47) % 130)})"></i>`).join('')}</div></div>
          <svg class="wk-front" viewBox="0 0 500 290" aria-hidden="true">
            <defs><linearGradient id="wk-chrome" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset=".12" stop-color="${wall}"/><stop offset=".38" stop-color="${mix(wall, '#7d8f99', 0.5)}"/><stop offset=".56" stop-color="#42525c"/><stop offset=".6" stop-color="#26333b"/><stop offset=".68" stop-color="#93a3ab"/><stop offset=".84" stop-color="#e6edef"/><stop offset="1" stop-color="${mix(p.accent, '#ffffff', 0.55)}"/></linearGradient><linearGradient id="wk-side"><stop stop-color="#0d171c" stop-opacity=".6"/><stop offset=".1" stop-color="#0d171c" stop-opacity="0"/><stop offset=".22" stop-color="#fff" stop-opacity=".55"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#0d171c" stop-opacity="0"/><stop offset="1" stop-color="#0d171c" stop-opacity=".55"/></linearGradient></defs>
            <path d="M40 122H10a10 10 0 0 0-10 10v18a10 10 0 0 0 10 10h28zM460 122h30a10 10 0 0 1 10 10v18a10 10 0 0 1-10 10h-28z" fill="#221c1e"/><path d="M10 127h26M464 127h26" stroke="#fff" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/>
            <path d="M38 254C32 130 48 44 126 40H374C452 44 468 130 462 254z" fill="url(#wk-chrome)"/><path d="M38 254C32 130 48 44 126 40H374C452 44 468 130 462 254z" fill="url(#wk-side)"/>
            <path d="M37 196C150 178 350 178 463 196L463 204C350 188 150 188 37 204z" fill="${p.accent}" fill-opacity=".55"/><path d="M126 42H374" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
            <path d="${flutes}" stroke="#0d171c" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/><path d="${flutes}" transform="translate(4 0)" stroke="#ffffff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>
            <g><circle cx="250" cy="196" r="35" fill="#e9eff1" stroke="#5b6a73" stroke-width="2"/><circle cx="250" cy="196" r="24" fill="#221c1e"/><path d="M250 196V178" stroke="${knob}" stroke-width="6" stroke-linecap="round"/><path d="M225 214l-4 3M219 196h-5M225 178l-4-3M250 167v-5M275 178l4-3M281 196h5M275 214l4 3" stroke="#5b6a73" stroke-width="3" stroke-linecap="round"/></g>
            <path d="M26 246h448l12 30a9 9 0 0 1-9 12H23a9 9 0 0 1-9-12z" fill="#221c1e"/><path d="M34 251h432" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>
            <rect x="423" y="98" width="12" height="122" rx="6" fill="#121a1e"/><path d="M437 102v114" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
            <g class="wk-lever"><rect x="394" y="96" width="70" height="30" rx="15" fill="${mix(knob, '#1a0000', 0.4)}"/><rect x="394" y="93" width="70" height="28" rx="14" fill="${knob}"/><path d="M408 101h40" stroke="#fff" stroke-opacity=".65" stroke-width="5" stroke-linecap="round"/></g>
          </svg>
          ${Object.entries(push).map(([from, to]) => `<label class="wk-push wk-from-${from}" for="wk-toast-${to}" title="Push the lever"></label>`).join('')}
          <div class="wk-clock" aria-hidden="true"><svg viewBox="0 0 160 160"><defs><linearGradient id="wk-rim" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset=".45" stop-color="#8c9ba4"/><stop offset=".6" stop-color="#eef3f4"/><stop offset="1" stop-color="#596870"/></linearGradient></defs><circle cx="80" cy="80" r="80" fill="url(#wk-rim)"/><circle cx="80" cy="80" r="68" fill="#fffaf0"/><path d="${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; const [r1, r2] = i % 3 ? [54, 61] : [48, 61]; return `M${(80 + Math.sin(a) * r1).toFixed(1)} ${(80 - Math.cos(a) * r1).toFixed(1)}L${(80 + Math.sin(a) * r2).toFixed(1)} ${(80 - Math.cos(a) * r2).toFixed(1)}`; }).join('')}" stroke="#221c1e" stroke-width="5" stroke-linecap="round"/><path class="wk-hour" d="M80 86V46" stroke="#221c1e" stroke-width="9" stroke-linecap="round"/><path class="wk-minute" d="M80 90V28" stroke="${knob}" stroke-width="6" stroke-linecap="round"/><circle cx="80" cy="80" r="8" fill="#221c1e"/></svg><b class="wk-ding">Ding!</b></div>
        </fieldset>
      </div>
    </section>`;
  },
});
