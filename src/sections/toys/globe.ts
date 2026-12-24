import { light } from '../../lib/color.ts';
import { actions, add, hiddenInputs, mix, nameOf, nav, navCss, shapeOf } from '../kit.ts';
import type { Palette } from '../kit.ts';
import { pairCss, placed } from './parts.ts';

// A snow globe with four worlds in it. Shake it, and what settles is never what you had before.

const r = Math.round;
const STAR = 'M0-10L2.9-3.5 10-3.1 4.6 1.6 6.2 8.5 0 4.7-6.2 8.5-4.6 1.6-10-3.1-2.9-3.5z';
const spread = (i: number, step: number, size: number) => ((i * step) % size) / size;

/** A lit slab of land, a darker one in front of it, and whatever stands on them. */
const WORLDS = [
  {
    sky: ['#070d2c', '#1a3583', '#6f93e6'], bits: ['#ffd766', '#fff3c4'],
    back: `<path fill="#ffffff" d="${Array.from({ length: 26 }, (_, i) => { const [x, y, s] = [110 + r(spread(i, 37, 26) * 540), 60 + r(spread(i, 59, 26) * 330), 1.4 + (i % 4) * 0.8]; return `M${x - s} ${y}a${s} ${s} 0 1 0 ${s * 2} 0 ${s} ${s} 0 1 0-${s * 2} 0z`; }).join('')}"/>`,
    front: '<path fill="url(#wk-moon)" d="M60 548C160 482 270 458 390 466S620 494 710 566V660H60z"/><path fill="#7f8bbd" d="M190 520a44 13 0 1 0 88 0 44 13 0 1 0-88 0zM468 500a29 8 0 1 0 58 0 29 8 0 1 0-58 0zM520 552a50 15 0 1 0 100 0 50 15 0 1 0-100 0zM318 566a62 17 0 1 0 124 0 62 17 0 1 0-124 0z"/><path fill="none" stroke="#f4f6ff" stroke-width="4" stroke-linecap="round" d="M194 528q38 14 80 0M472 505q24 8 50 0M526 560q44 15 88 0M324 575q56 17 112 0"/>',
  },
  {
    sky: ['#06303c', '#168a86', '#ffd98a'], bits: ['#fff0b8', '#ff9a5a'],
    back: '<path fill="#e79a52" d="M60 520C180 440 300 486 420 458S640 440 710 490V660H60z"/><path fill="#c06a2e" d="M150 482l58-66 62 58zM500 452l44-52 52 44z"/><path fill="#f3b877" d="M150 482l58-66 14 62zM500 452l44-52 10 48z"/>',
    front: '<path fill="url(#wk-dune)" d="M60 556C190 494 330 552 470 512S640 508 710 540V660H60z"/><path fill="none" stroke="#ffd9a0" stroke-opacity=".7" stroke-width="4" stroke-linecap="round" d="M130 572c60-24 110-18 160-4M410 560c60-6 110-32 190-24"/>',
  },
  {
    sky: ['#2c4fae', '#ff8f7a', '#ffe3b3'], bits: ['#ffffff', '#f2f8ff'],
    back: `<path fill="#cfe0f2" d="M60 512C170 440 290 470 390 482S600 420 710 500V660H60z"/><path fill="#1c5a4c" d="${[[150, 500, 1.2], [196, 492, 0.9], [566, 474, 1.3], [612, 476, 1], [522, 480, 0.8]].map(([x, y, s]) => `M${x - 20 * s} ${y}l${20 * s}-${34 * s} ${20 * s} ${34 * s}zM${x - 17 * s} ${r(y - 18 * s)}l${17 * s}-${30 * s} ${17 * s} ${30 * s}z`).join('')}"/>`,
    front: '<path fill="url(#wk-snow)" d="M60 560C200 482 320 506 420 512S620 500 710 556V660H60z"/>',
  },
  {
    sky: ['#1668c4', '#58b8f2', '#e2f7ff'], bits: ['#ffe27a', '#ff7a55'],
    back: '<path fill="#ffffff" fill-opacity=".8" d="M130 210a22 22 0 0 1 42-10 28 28 0 0 1 48 14 16 16 0 0 1 2 32h-92a18 18 0 0 1 0-36zM540 150a18 18 0 0 1 34-8 22 22 0 0 1 38 12 13 13 0 0 1 2 26h-74a15 15 0 0 1 0-30z"/>',
    front: `<g fill="url(#wk-puff)">${[[180, 566, 74], [270, 548, 66], [500, 550, 70], [590, 570, 78], [380, 560, 84], [330, 592, 70], [450, 594, 72]].map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="${s}"/>`).join('')}</g>`,
  },
];
const BITS = Array.from({ length: 52 }, (_, i) => {
  const x = r((spread(i, 31, 52) - 0.5) * 430);
  const y = r(Math.min(Math.sqrt(262 ** 2 - x * x), 172 + spread(i, 17, 52) * 80));
  const turn = i * 2.4;
  const far = 110 + spread(i, 23, 52) * 130;
  return `<use href="#wk-${i % 3 ? 'dot' : 'star'}" class="wk-bit wk-c${i % 2}" style="--x:${x}px;--y:${y}px;--u:${r(Math.cos(turn) * far)}px;--v:${r(Math.sin(turn) * far)}px;--s:${(0.55 + spread(i, 11, 52) * 0.75).toFixed(2)};--t:${(5.5 + spread(i, 29, 52) * 3.5).toFixed(1)}s"/>`;
}).join('');
/** Lacquer in the button's colour, unless that is too pale to hold up a brass plate. */
const lacquer = (p: Palette) => [p.accent, p.ink].find((c) => light(c) < 0.66 && c !== p.bg) ?? mix(p.bg, '#000000', 0.55);

add({
  id: 'hero-orbit', kind: 'Heroes', name: 'Snow globe to shake', tags: 'portfolio personal space freelance snow globe stars shake designer', height: 832, fonts: ['familjen'], body: 'familjen', toy: true,
  palette: { bg: '#ff5a3c', ink: '#1f0a20', accent: '#1f0a20', soft: '#ffd9a0' }, style: 'candy', cast: ['stargazer', 'planet', 'globe', 'rocket'],
  css: ({ p, dark }) => `${navCss}${pairCss(p)}${hiddenInputs()}
    position: relative; overflow: hidden; min-height: 52rem; background: radial-gradient(38rem 34rem at 72% 42%, ${mix(p.bg, '#ffffff', dark ? 0.16 : 0.3)}, transparent), linear-gradient(${p.bg} 82%, ${mix(p.bg, '#000000', 0.1)} 82.2%, ${mix(p.bg, '#000000', 0.03)}); color: ${p.ink};
    .wk-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.02fr); align-items: center; gap: 1rem; padding: 0 clamp(1.25rem, 6vw, 5.5rem); }
    .wk-copy { display: grid; gap: 1.75rem; padding-bottom: 5rem; }
    h1 { font-size: clamp(3rem, 6.1vw, 5.75rem); font-weight: 700; line-height: 0.95; letter-spacing: -0.045em; }
    .wk-copy p { max-width: 40ch; font-size: 1.25rem; line-height: 1.5; }

    .wk-stage { position: relative; container-type: inline-size; }
    .wk-stage svg { display: block; width: 100%; height: auto; overflow: visible; }
    .wk-stage label { position: absolute; inset: 0 8%; display: none; border-radius: 50% 50% 10% 10%; cursor: grab; -webkit-tap-highlight-color: transparent; }
    .wk-stage label:active { cursor: grabbing; }
    .wk-in:focus-visible ~ .wk-split .wk-stage label { outline: 3px dashed ${p.ink}; outline-offset: 0.5rem; }
    .wk-ball { transform-origin: 380px 800px; transition: rotate 500ms cubic-bezier(0.34, 1.6, 0.5, 1); }
    @media (hover: hover) { .wk-stage:hover .wk-ball { rotate: 2.5deg; } }
    .wk-floor { transform-origin: 380px 812px; }
    .wk-world, .wk-name { visibility: hidden; transition: visibility 0s 480ms; }
    .wk-name { font: 600 30px 'Familjen Grotesk', sans-serif; letter-spacing: 0.01em; text-anchor: middle; fill: #4a2c05; }
    .wk-fog { opacity: 0; } .wk-gust { transform-origin: 380px 330px; }
    .wk-bit { transform: translate(var(--x), var(--y)) scale(var(--s)); }
    .wk-c0 { fill: var(--one); } .wk-c1 { fill: var(--two); }
    ${[0, 1, 2, 3, 4].map((i) => {
      const world = i % 4;
      const ab = i % 2 ? 'a' : 'b';
      const act = i ? ` .wk-ball { animation: wk-rattle-${ab} 950ms cubic-bezier(0.4, 0, 0.5, 1); } .wk-floor { animation: wk-lift-${ab} 950ms; } .wk-bit { animation: wk-swirl-${ab} var(--t) linear; } .wk-fog { animation: wk-fog-${ab} 2.3s; } .wk-gust { animation: wk-gust-${ab} 2.3s cubic-bezier(0.2, 0.5, 0.4, 1); }` : ' .wk-bit { animation: wk-settle calc(var(--t) * 0.7) linear; }';
      return `&:has(#wk-shake-${i}:checked) { --one: ${WORLDS[world].bits[0]}; --two: ${WORLDS[world].bits[1]}; .wk-w${world}, .wk-n${i} { visibility: visible; } label[for="wk-shake-${i === 4 ? 1 : i + 1}"] { display: block; }${act} }`;
    }).join('\n    ')}
    @media (max-width: 56rem) { min-height: 0; .wk-split { grid-template-columns: minmax(0, 1fr); } .wk-copy { padding: 1.5rem 0 0.5rem; } .wk-stage { width: min(34rem, 108%); margin: 0 auto 1.5rem; justify-self: center; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition-duration: 1ms !important; transition-delay: 0s !important; } }`,
  after: `${['a', 'b'].map((k) => `@keyframes wk-rattle-${k} { 0%, 100% { transform: none; } 12% { transform: translate(-30px, -44px) rotate(-10deg); } 28% { transform: translate(34px, -60px) rotate(10deg); } 44% { transform: translate(-32px, -58px) rotate(-9deg); } 60% { transform: translate(26px, -46px) rotate(7deg); } 76% { transform: translate(-6px, -12px) rotate(-1.5deg); } 88% { transform: scale(1.015, 0.985); } }
@keyframes wk-lift-${k} { 0%, 100% { transform: none; opacity: 1; } 20%, 60% { transform: scale(0.84, 0.7); opacity: 0.55; } }
@keyframes wk-swirl-${k} { 0% { transform: translate(var(--x), var(--y)) scale(var(--s)); animation-timing-function: ease-out; } 6% { transform: translate(var(--u), var(--v)) scale(var(--s)) rotate(90deg); } 12% { transform: translate(calc(var(--v) * -0.9), var(--u)) scale(var(--s)) rotate(180deg); } 18% { transform: translate(calc(var(--u) * -0.95), calc(var(--v) * -0.95)) scale(var(--s)) rotate(290deg); } 25% { transform: translate(var(--v), calc(var(--u) * -0.9)) scale(var(--s)) rotate(400deg); animation-timing-function: ease-out; } 40% { transform: translate(calc(var(--u) * 0.9), calc(var(--v) * 0.8 - 40px)) scale(var(--s)) rotate(500deg); } 62% { transform: translate(calc(var(--u) * 0.6 + var(--x) * 0.4 + 16px), calc(var(--v) * 0.5 + var(--y) * 0.3)) scale(var(--s)) rotate(590deg); } 82% { transform: translate(calc(var(--u) * 0.25 + var(--x) * 0.75 - 14px), calc(var(--v) * 0.22 + var(--y) * 0.68)) scale(var(--s)) rotate(660deg); } 100% { transform: translate(var(--x), var(--y)) scale(var(--s)) rotate(720deg); } }
@keyframes wk-fog-${k} { 0% { opacity: 0; } 14%, 40% { opacity: 1; } 100% { opacity: 0; } }
@keyframes wk-gust-${k} { to { transform: rotate(600deg); } }`).join('\n')}
@keyframes wk-settle { 0% { transform: translate(var(--u), calc(var(--v) * 0.9 - 20px)) scale(var(--s)) rotate(-200deg); } 35% { transform: translate(calc(var(--u) * 0.7 + var(--x) * 0.3 + 16px), calc(var(--v) * 0.6 + var(--y) * 0.33)) scale(var(--s)) rotate(-120deg); } 70% { transform: translate(calc(var(--u) * 0.3 + var(--x) * 0.7 - 14px), calc(var(--v) * 0.28 + var(--y) * 0.7)) scale(var(--s)) rotate(-60deg); } 100% { transform: translate(var(--x), var(--y)) scale(var(--s)); } }`,
  html: ({ p, art, cast, style }) => {
    const base = lacquer(p);
    const figure = (i: number) => {
      const s = shapeOf(cast[i], style);
      const tall = s < 0.9; // Tall ones stand on the ground. The rest float on a wire.
      const h = tall ? 382 : Math.min(300, 392 / s);
      const y = tall ? 516 - h : 292 - h / 2;
      return `${tall ? '' : `<path fill="none" stroke="#e8edf2" stroke-opacity=".75" stroke-width="5" d="M380 ${r(y + h * 0.7)}V560"/>`}${placed(art(i), 380 - (h * s) / 2, y, h * s, h)}`;
    };
    const names = ['Please shake', ...[1, 2, 3, 0].map((i) => nameOf(cast[i]))];
    const fade = (id: string, stops: string[], box = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="wk-${id}" ${box}>${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    return `
    <section class="wk-hero-orbit">
      ${nav('Ada Quill', ['Work', 'Notes', 'About'], 'Email me')}
      ${names.map((name, i) => `<input class="wk-in" type="radio" name="wk-shake" id="wk-shake-${i}"${i ? '' : ' checked'} aria-label="${name}">`).join('')}
      <div class="wk-split">
        <div class="wk-copy">
          <h1>I design things that feel like discoveries.</h1>
          <p>Independent product designer. I help small teams turn odd, brilliant ideas into software people get on the first try.</p>
          ${actions('Start a conversation', 'See my work')}
        </div>
        <div class="wk-stage">
          <svg viewBox="0 0 760 870" aria-hidden="true">
            <defs>
              ${WORLDS.map((w, i) => fade(`sky-${i}`, w.sky)).join('')}
              ${fade('moon', ['#eef1ff', '#a6b1dc', '#7682b8'])}${fade('dune', ['#ffbe74', '#c9682a'])}${fade('snow', ['#ffffff', '#c3d8ee'])}
              <radialGradient id="wk-puff" cx=".4" cy=".25" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eaf3fb"/><stop offset="1" stop-color="#a9c6de"/></radialGradient>
              <radialGradient id="wk-inner"><stop offset=".72" stop-color="#ffffff" stop-opacity="0"/><stop offset=".93" stop-color="#cfe6ff" stop-opacity=".22"/><stop offset="1" stop-color="#ffffff" stop-opacity=".62"/></radialGradient>
              <radialGradient id="wk-mist"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="${mix(p.soft, '#ffffff', 0.55)}"/><stop offset="1" stop-color="${mix(p.soft, '#ffffff', 0.25)}"/></radialGradient>
              <radialGradient id="wk-under"><stop offset="0" stop-color="#12030f" stop-opacity=".6"/><stop offset=".55" stop-color="#12030f" stop-opacity=".28"/><stop offset="1" stop-color="#12030f" stop-opacity="0"/></radialGradient>
              <radialGradient id="wk-warm"><stop offset="0" stop-color="#fff6dc" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9b8" stop-opacity="0"/></radialGradient>
              <linearGradient id="wk-pane" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset="1" stop-color="#ffffff" stop-opacity=".25"/></linearGradient>
              <linearGradient id="wk-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="#ffffff" stop-opacity=".8"/></linearGradient>
              ${fade('lacquer', [mix(base, '#000000', 0.55), mix(base, '#ffffff', 0.1), mix(base, '#ffffff', 0.5), base, mix(base, '#000000', 0.3), mix(base, '#ffffff', 0.16), mix(base, '#000000', 0.6)], 'x1="0" y1="0" x2="1" y2="0"')}
              ${fade('brass', ['#8a5a12', '#ffe08a', '#fff6cf', '#d9961f', '#ffe9a6', '#7a4c0c'], 'x1="0" y1="0" x2="1" y2="0"')}
              <clipPath id="wk-dome"><circle cx="380" cy="330" r="290"/></clipPath>
              <path id="wk-star" d="${STAR}"/><circle id="wk-dot" r="6"/>
              <path id="wk-arc" d="M262 729Q380 755 498 729"/>
            </defs>
            <ellipse class="wk-floor" fill="url(#wk-under)" cx="380" cy="812" rx="372" ry="50"/>
            <ellipse fill="url(#wk-warm)" cx="640" cy="806" rx="150" ry="22"/>
            <g class="wk-ball">
              <g clip-path="url(#wk-dome)">
                ${WORLDS.map((w, i) => `<g class="wk-world wk-w${i}"><path fill="url(#wk-sky-${i})" d="M80 30H680V640H80z"/>${w.back}${figure(i)}${w.front}</g>`).join('\n                ')}
                <g transform="translate(380 330)">${BITS}</g>
                <g class="wk-fog"><circle fill="url(#wk-mist)" cx="380" cy="330" r="292"/><g class="wk-gust" fill="none" stroke="#ffffff" stroke-width="22" stroke-linecap="round" stroke-opacity=".9"><path d="M190 260a206 206 0 0 1 200-140M560 420a206 206 0 0 1-230 116M270 400a130 130 0 0 1 60-190M480 250a130 130 0 0 1-30 190"/></g></g>
                <circle fill="url(#wk-inner)" cx="380" cy="330" r="290"/>
              </g>
              <path fill="url(#wk-pane)" d="M150 262A240 240 0 0 1 208 163L241 191A197 197 0 0 0 193 272zM220 151A240 240 0 0 1 306 102L319 143A197 197 0 0 0 250 182z"/>
              <path fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width="11" stroke-linecap="round" d="M604 452A256 256 0 0 1 536 533"/><circle fill="#ffffff" fill-opacity=".5" cx="617" cy="420" r="6"/>
              <circle fill="none" stroke="url(#wk-rim)" stroke-width="9" cx="380" cy="330" r="291"/>
              <path fill="url(#wk-lacquer)" d="M184 580Q380 636 576 580C588 664 648 690 666 756L640 790Q380 850 120 790L94 756C112 690 172 664 184 580z"/>
              <path fill="url(#wk-lacquer)" d="M84 752Q380 836 676 752V784Q380 872 84 784z"/><path fill="none" stroke="#ffffff" stroke-opacity=".4" stroke-width="3" d="M86 755Q380 838 674 755"/>
              <path fill="url(#wk-brass)" d="M176 553Q380 611 584 553C590 562 590 576 584 586Q380 646 176 586C170 576 170 562 176 553z"/><path fill="none" stroke="#ffffff" stroke-opacity=".6" stroke-width="3" d="M177 558Q380 617 583 558"/>
              <path fill="#2c0d02" fill-opacity=".45" d="M246 690Q380 718 514 690V758Q380 788 246 758z"/><path fill="url(#wk-brass)" d="M246 686Q380 714 514 686V754Q380 784 246 754z"/><path fill="none" stroke="#6d4308" stroke-opacity=".7" stroke-width="2.5" d="M254 695Q380 721 506 695V748Q380 775 254 748z"/>
              ${names.map((name, i) => `<text class="wk-name wk-n${i}"${name.length > 12 ? ' textLength="216" lengthAdjust="spacingAndGlyphs"' : ''}><textPath href="#wk-arc" startOffset="50%">${name}</textPath></text>`).join('')}
            </g>
          </svg>
          ${[1, 2, 3, 4].map((i) => `<label for="wk-shake-${i}"></label>`).join('')}
        </div>
      </div>
    </section>`;
  },
});
