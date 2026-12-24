import { actions, add, btnCss, hiddenInputs, mix, on, shapeOf } from '../kit.ts';

// A merry-go-round in CSS 3D. The roof is a cone of sixteen boards, the riders are flat figures that
// always turn to face you, and one place is still free.

const SIDES = 16;
const TAN = Math.tan(Math.PI / SIDES);
/** All measures are parts of a ride 1000 wide. */
const u = (n: number) => `calc(var(--u) * ${+n.toFixed(2)})`;
const RIM = 352;
const ROOF = 158;
const ROOM = 345;
const PLACES = 9;
/** The deck has as many corners as the roof, so that the boards around it meet it all the way. */
const DECK = RIM / Math.cos(Math.PI / SIDES);
const corners = Array.from({ length: SIDES }, (_, i) => {
  const a = ((i + 0.5) / SIDES) * Math.PI * 2;
  return `${+(50 + 50 * Math.sin(a)).toFixed(2)}% ${+(50 + 50 * Math.cos(a)).toFixed(2)}%`;
}).join(', ');
/**
 * The floor, the riders and the roof each get a space of their own, one on top of the other. They never
 * cut through each other, so there is less for the browser to sort and nothing for it to get wrong.
 */
const layer = (inside: string) => `<div class="wk-space"><div class="wk-axle"><div class="wk-spin">${inside}</div></div></div>`;
const boards = (kind: string, sides = SIDES) => Array.from({ length: sides }, (_, i) => `<i class="wk-${kind}" style="--i:${i}"></i>`).join('');

add({
  id: 'cta-parade', kind: 'Calls to action', name: 'Merry-go-round', tags: 'sign up banner row characters carousel fair 3d community', height: 860, fonts: ['capra'], toy: true,
  palette: { bg: '#12394a', ink: '#fff4dc', accent: '#ff5a3c', soft: '#ffe7b8' }, style: 'sticker', cast: ['elephant', 'lion', 'frog', 'bear', 'flamingo', 'panda', 'turtle', 'bunny'],
  css: ({ p }) => {
    const gold = 'linear-gradient(90deg, #8a5a12, #ffe08a 35%, #fff6cf 48%, #d9961f 70%, #7a4c0c)';
    const deep = mix(p.accent, '#2a0a12', 0.42);
    return `${btnCss()}${hiddenInputs()}
    display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); align-items: center; min-height: 53.75rem;
    background: radial-gradient(70rem 42rem at 72% 46%, color-mix(in oklab, var(--soft) 26%, transparent), transparent 70%), linear-gradient(transparent 60%, color-mix(in srgb, var(--bg) 78%, #000) 100%), var(--bg);
    .wk-copy { position: relative; z-index: 2; display: grid; justify-items: start; gap: 1.6rem; padding: 4rem 0 4rem clamp(1.25rem, 6vw, 5.5rem); }
    h2 { font: 400 clamp(3.1rem, 5.6vw, 5.6rem)/0.98 Caprasimo, serif; letter-spacing: -0.025em; }
    .wk-copy p { max-width: 30ch; font-size: 1.3rem; }
    .wk-main { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (hover: hover) { .wk-main:hover { background: ${mix(p.accent, '#ffffff', 0.14)}; } }

    .wk-stage { position: relative; align-self: end; margin: 0 -3% 0 -9%; }
    .wk-ride { --u: 0.1cqw; container-type: inline-size; aspect-ratio: 1000 / 810; }
    .wk-space { position: absolute; inset: 0; perspective: ${u(1750)}; perspective-origin: 50% 34%; }
    .wk-spin, .wk-axle { position: absolute; left: 50%; top: ${u(262)}; transform-style: preserve-3d; }
    .wk-axle { transform: rotateX(-9deg); }
    .wk-spin { left: 0; top: 0; animation: wk-turn 30s linear infinite, wk-rush 5s linear infinite; animation-play-state: running, paused; }
    .wk-spin > * { position: absolute; }

    .wk-roof { --w: ${u(2 * RIM * TAN + 5)}; left: calc(var(--w) / -2); top: ${u(-ROOF)}; width: var(--w); height: ${u(Math.hypot(ROOF, RIM))}; transform-origin: 50% 0; transform: rotateY(calc(var(--i) * ${360 / SIDES}deg)) rotateX(${(Math.atan2(RIM, ROOF) * 180) / Math.PI}deg); clip-path: polygon(50% 0, 100% 100%, 0 100%); background: linear-gradient(rgb(0 0 0 / 0.28), transparent 40%, rgb(255 255 255 / 0.16) 82%, rgb(0 0 0 / 0.12)), var(--accent); backface-visibility: hidden; }
    .wk-roof:nth-of-type(even) { background: linear-gradient(rgb(90 40 0 / 0.35), transparent 40%, rgb(255 255 255 / 0.4) 82%, rgb(90 40 0 / 0.12)), var(--soft); }
    .wk-lining { position: absolute; left: ${u(500 - RIM - 34)}; top: ${u(114)}; width: ${u(RIM * 2 + 68)}; height: ${u(214)}; background: ${mix(p.accent, p.soft, 0.5)}; clip-path: polygon(50% 1%, 97% 70%, 93% 84%, 76% 95%, 50% 98%, 24% 95%, 7% 84%, 3% 70%); } /* behind the seams of the roof */
    .wk-frill { --w: ${u(2 * RIM * TAN + 1.5)}; left: calc(var(--w) / -2); top: ${u(-4)}; width: var(--w); height: ${u(74)}; --cloth: var(--soft); transform: rotateY(calc(var(--i) * ${360 / SIDES}deg)) translateZ(${u(RIM)}); backface-visibility: hidden;
      background: linear-gradient(#d9961f 0 ${u(3)}, ${deep} ${u(3)} ${u(31)}, #ffe08a ${u(31)} ${u(35)}, transparent ${u(35)}), radial-gradient(${u(70)} ${u(36)} at 50% ${u(35)}, var(--cloth) 0 92%, #d9961f 93% 99%, transparent); }
    .wk-frill::before, .wk-frill::after { content: ''; position: absolute; inset: 0 0 auto; height: ${u(34)}; background: radial-gradient(circle, #fff3c4 0 ${u(4.5)}, #e8a62f ${u(6.5)}, transparent ${u(7.5)}) 0 0 / 50% 100%; }
    .wk-frill::after { background: radial-gradient(circle, #fffdf0 0 ${u(5)}, #ffd76a ${u(7)}, rgb(255 190 60 / 0.6) ${u(8.5)}, transparent ${u(18)}) 0 0 / 100% 100% no-repeat; translate: -25% 0; animation: wk-chase 1.1s steps(1) infinite; }
    .wk-frill:nth-of-type(even) { --cloth: var(--accent); }
    .wk-mast { --w: ${u(2 * 74 * Math.tan(Math.PI / 8) + 1)}; left: calc(var(--w) / -2); top: 0; width: var(--w); height: ${u(ROOM)}; transform: rotateY(calc(var(--i) * 45deg)) translateZ(${u(74)}); border: solid #c98a22; border-width: 0 ${u(4)}; background: linear-gradient(100deg, transparent 30%, rgb(255 255 255 / 0.5) 44% 52%, transparent 66%) 0 ${u(60)} / 100% ${u(200)} no-repeat, linear-gradient(${deep}, ${mix(p.accent, '#2a0a12', 0.2)} 50%, ${deep}); backface-visibility: hidden; }
    .wk-mast:nth-of-type(even) { background: linear-gradient(100deg, transparent 20%, rgb(255 255 255 / 0.85) 40% 50%, transparent 70%), linear-gradient(#8fa9b8, #dfeaf0 45%, #7e97a6); }
    .wk-deck { left: ${u(-DECK)}; top: ${u(ROOM - DECK)}; width: ${u(DECK * 2)}; height: ${u(DECK * 2)}; clip-path: polygon(${corners}); transform: rotateX(90deg); background: radial-gradient(rgb(40 15 0 / 0.55) 22%, transparent 60%, rgb(255 220 150 / 0.22) 98%), repeating-conic-gradient(#b8763a 0 7.5deg, #a5642c 7.5deg 15deg); }
    .wk-rim { --w: ${u(2 * RIM * TAN + 1.5)}; left: calc(var(--w) / -2); top: ${u(ROOM)}; width: var(--w); height: ${u(40)}; transform: rotateY(calc(var(--i) * ${360 / SIDES}deg)) translateZ(${u(RIM)}); backface-visibility: hidden;
      background: radial-gradient(circle at 50% 52%, #ffe08a 0 ${u(7)}, #a86d14 ${u(8.5)}, transparent ${u(9)}), linear-gradient(#ffe08a 0 ${u(4)}, var(--accent) ${u(4)} ${u(34)}, #a86d14 ${u(34)}); }
    .wk-rim:nth-of-type(even) { background: radial-gradient(circle at 50% 52%, var(--accent) 0 ${u(7)}, #a86d14 ${u(8.5)}, transparent ${u(9)}), linear-gradient(#ffe08a 0 ${u(4)}, var(--soft) ${u(4)} ${u(34)}, #a86d14 ${u(34)}); }

    .wk-place { transform-style: preserve-3d; transform: rotateY(var(--a)) translateZ(${u(266)}); }
    .wk-rider { position: absolute; left: ${u(-85)}; width: ${u(170)}; height: ${u(ROOM)}; transform: rotateY(calc(var(--a) * -1)); animation: wk-face 30s linear infinite, wk-face-rush 5s linear infinite; animation-play-state: running, paused; }
    .wk-rider::before { content: ''; position: absolute; inset: ${u(6)} calc(50% - ${u(5)}) 0; background: repeating-linear-gradient(28deg, rgb(120 70 0 / 0.42) 0 ${u(4)}, transparent ${u(4)} ${u(13)}), ${gold}; border-radius: ${u(5)}; }
    .wk-up { position: absolute; inset: auto 0 ${u(46)}; display: grid; justify-items: center; animation: wk-ride 3.4s ease-in-out infinite alternate; animation-delay: var(--d); }
    .wk-up::after { content: ''; width: ${u(92)}; height: ${u(18)}; margin-top: ${u(-8)}; border-radius: 50%; background: linear-gradient(#fff2bd, #d9961f 55%, #7a4c0c); box-shadow: 0 ${u(5)} 0 #7a4c0c; }
    .wk-up svg { position: relative; z-index: 1; width: ${u(150)}; width: calc(var(--u) * var(--w)); transition: translate 420ms cubic-bezier(0.34, 1.56, 0.64, 1); }
    .wk-you { position: relative; z-index: 1; display: grid; place-items: center; width: ${u(116)}; height: ${u(66)}; margin-bottom: ${u(52)}; border: ${u(5)} solid #ffe08a; border-radius: ${u(14)}; background: var(--accent); color: ${on(p.accent)}; font: 400 ${u(34)}/1 Caprasimo, serif; box-shadow: 0 ${u(6)} 0 #7a4c0c; }
    .wk-top { position: absolute; left: calc(50% - ${u(60)}); top: ${u(4)}; width: ${u(120)}; }

    .wk-ground { position: absolute; left: 6%; right: 6%; bottom: ${u(18)}; height: ${u(120)}; border-radius: 50%; background: radial-gradient(closest-side, rgb(0 0 0 / 0.5), transparent); }
    .wk-stage:has(:checked) :is(.wk-spin, .wk-rider) { animation-play-state: running, running; }
    .wk-stage:has(:checked) .wk-up { animation-duration: 1.1s; }

    .wk-lever { position: absolute; z-index: 3; left: 1%; bottom: 4%; display: flex; justify-content: space-between; align-items: end; width: 10.5rem; height: 6.75rem; padding: 0 1rem 0.7rem; color: ${on(p.soft)}; font-size: 1.05rem; font-weight: 700; cursor: pointer; user-select: none; }
    .wk-lever::before { content: ''; position: absolute; inset: 3.4rem 0 0; border-radius: 0.9rem; background: radial-gradient(3.2rem 0.5rem at 50% 0.75rem, rgb(0 0 0 / 0.75) 0 88%, transparent 92%), linear-gradient(rgb(255 255 255 / 0.5), transparent 45%, rgb(90 40 0 / 0.2)), var(--soft); box-shadow: 0 0.4rem 0 ${mix(p.soft, '#5a2c00', 0.5)}, 0 1.4rem 1.6rem -0.6rem rgb(0 0 0 / 0.6); }
    .wk-lever:has(:focus-visible) { outline: 3px solid var(--ink); outline-offset: 6px; border-radius: 1rem; }
    .wk-lever i { position: absolute; left: calc(50% - 0.4rem); bottom: 2.6rem; width: 0.8rem; height: 3.6rem; border-radius: 0.4rem; background: linear-gradient(90deg, #7d8b93, #f4f8fa 45%, #6d7a82); transform-origin: 50% 100%; rotate: -36deg; transition: rotate 380ms cubic-bezier(0.34, 1.56, 0.64, 1); }
    .wk-lever i::before { content: ''; position: absolute; left: 50%; top: -1.2rem; width: 2.2rem; height: 2.2rem; translate: -50% 0; border-radius: 50%; background: radial-gradient(circle at 34% 28%, #ffffff, ${mix(p.accent, '#ffffff', 0.3)} 16%, var(--accent) 48%, ${deep}); }
    .wk-lever:has(:checked) i { rotate: 36deg; }
    .wk-lever b { position: relative; font-weight: 700; opacity: 0.55; }
    .wk-lever:has(:checked) b:last-of-type, .wk-lever:not(:has(:checked)) b:first-of-type { opacity: 1; }

    @media (hover: hover) { &:has(.wk-main:hover) .wk-you { animation: wk-call 520ms ease-in-out infinite alternate; } }
    &:has(.wk-main:active) .wk-up svg { translate: 0 ${u(-46)}; transition-duration: 120ms; }
    @media (max-width: 64rem) { grid-template-columns: minmax(0, 1fr); min-height: 0; .wk-copy { padding: 4rem 1.25rem 0; } .wk-stage { width: min(100% + 5rem, 46rem); margin: 0 auto; margin-left: 50%; translate: -50% 0; } .wk-lever { left: 50%; translate: -50% 0; } .wk-ride { margin: 1.5rem 0 7.5rem; } .wk-lever { bottom: 1.5rem; } }
    @media (prefers-reduced-motion: reduce) { .wk-spin, .wk-rider, .wk-up, .wk-you, .wk-frill::after { animation: none !important; } .wk-up svg { transition: none; } .wk-lever { display: none; } }`;
  },
  after: `@keyframes wk-turn { to { transform: rotateY(1turn); } }
@keyframes wk-rush { to { rotate: y 1turn; } }
@keyframes wk-face { to { transform: rotateY(calc(var(--a) * -1 - 1turn)); } }
@keyframes wk-face-rush { to { rotate: y -1turn; } }
@keyframes wk-ride { from { translate: 0 0; } to { translate: 0 calc(var(--u) * -62); } }
@keyframes wk-chase { 50% { translate: 25% 0; } }
@keyframes wk-call { to { transform: translateY(-14%) rotate(-5deg) scale(1.12); } }`,
  html: ({ art, cast, style, p }) => {
    const width = (id: string) => Math.round(Math.min(168, 178 * shapeOf(id, style)));
    const place = (i: number, inside: string) => `<div class="wk-place" style="--a:${(i * 360) / PLACES - 14}deg;--d:${-((i * 1.9) % 6.8).toFixed(1)}s"><div class="wk-rider"><div class="wk-up">${inside}</div></div></div>`;
    return `
    <section class="wk-cta-parade">
      <div class="wk-copy">
        <h2>The gang is waiting for you.</h2>
        <p>Eight of them are on already. The last place has your name on it.</p>
        ${actions('Join for free')}
      </div>
      <div class="wk-stage">
        <div class="wk-ride" aria-hidden="true">
          <div class="wk-ground"></div>
          <svg class="wk-top" viewBox="0 0 120 120"><path fill="${p.accent}" d="M61 8c18-10 26 8 48-2-6 10-6 18 0 28-22 8-30-8-48 2z"/><path stroke="#d9961f" stroke-width="5" stroke-linecap="round" d="M60 8v88"/><circle cx="60" cy="98" r="15" fill="#d9961f"/><circle cx="55" cy="92" r="5" fill="#fff6cf"/></svg>
          ${layer(`<i class="wk-deck"></i>${boards('rim')}`)}
          ${layer(`${boards('mast', 8)}
            ${cast.map((who, i) => place(i < 1 ? 0 : i + 1, art(i, { motion: false }).replace('<svg ', `<svg style="--w:${width(who)}" `))).join('\n            ')}
            ${place(1, '<b class="wk-you">You</b>')}`)}
          <div class="wk-lining"></div>
          ${layer(boards('frill') + boards('roof'))}
        </div>
        <label class="wk-lever"><input class="wk-in" type="checkbox"><i></i><span class="wk-seen">Run the ride faster</span><b>Slow</b><b>Fast</b></label>
      </div>
    </section>`;
  },
});
