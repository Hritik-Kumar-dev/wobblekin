import { actions, add, hiddenInputs, isWide, mix, nav, navCss, shapeOf, silhouette } from '../kit.ts';
import { twice } from '../fine/parts.ts';
import { pairCss, spring } from './parts.ts';

// A pop-up book on a cutting mat. Three spreads, three days, and everything on them stands up.

const [WIDE, DEEP] = [820, 480];
const DAYS = [
  { day: 'Monday', left: 'On Monday they', right: 'made a plan.', hex: '#ffc83d', sky: '#ffe9ad' },
  { day: 'Wednesday', left: 'On Wednesday they', right: 'shared the work.', hex: '#58bdf0', sky: '#c4e9fa' },
  { day: 'Friday', left: 'By Friday it', right: 'was done.', hex: '#ff7f6b', sky: '#ffd0c4' },
];
const [red, navy, blue, green, gold, wood] = ['#f4523b', '#20304f', '#2f9bdc', '#2fae74', '#ffc83d', '#f3d3a2'];

/** What is printed on the page, under everything that stands on it. */
const PRINT = [
  `<g stroke="#e9b93a" stroke-width="2" stroke-opacity=".6">${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 68} 0v340"/>`).join('')}${[68, 136, 204, 272].map((y) => `<path d="M0 ${y}h820"/>`).join('')}</g>`,
  '<g fill="none" stroke="#ffffff" stroke-width="5" stroke-dasharray="3 15" stroke-linecap="round"><path d="M-10 300C160 330 130 150 260 190S330 330 430 270 520 90 640 150 700 300 830 220"/><path d="M-10 110C120 40 220 60 300 110S520 330 830 90"/></g>',
  `<g stroke-width="8" stroke-linecap="round">${[gold, red, green, '#ffffff', blue].map((hex, k) => `<path d="${Array.from({ length: 8 }, (_, n) => n * 5 + k).map((n) => `M${(n * 173) % 812} ${(n * 97) % 330}l12 7`).join('')}" stroke="${hex}"/>`).join('')}</g>`,
];
const face = (spread: number, side: 0 | 1) => {
  const d = DAYS[spread];
  return `<div class="wk-face wk-side-${side}"><svg viewBox="${side * 410} 0 410 340" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h820v340H0z" fill="${d.sky}"/>${PRINT[spread]}</svg><p>${side ? d.right : d.left}</p></div>`;
};

/** A piece of printed card with its white edge, hinged to the page along its foot. */
let seq = 0;
const piece = (x: number, y: number, w: number, h: number, wait: number, inner: string) => {
  const id = `wk-card-${seq++}`;
  return `<svg class="wk-piece" style="--x:${x};--y:${y};--w:${w};--d:${wait}ms" viewBox="0 0 ${w} ${h}" aria-hidden="true"><use href="#${id}" stroke="#fffdf6" stroke-width="13" stroke-linejoin="round"/><g id="${id}">${inner}</g></svg>`;
};
const plane = (a: string, b: string, tall: number) => `<path d="M58 72h5v${tall - 72}h-5z" fill="#fffdf6"/><path d="M8 46L114 8 74 88 52 62z" fill="${a}"/><path d="M114 8L52 62l2 30 13-17z" fill="${b}"/>`;
const ray = (i: number, n: number) => {
  const at = (k: number) => [320 - Math.cos((k / n) * Math.PI) * 300, 306 - Math.sin((k / n) * Math.PI) * 296].map((v) => +v.toFixed(1)).join(' ');
  return `<path d="M320 306L${at(i)} ${at(i + 1)}z" fill="${i % 2 ? '#ff8f5a' : gold}"/>`;
};
const scenes = () => {
  seq = 0;
  const notes = [[0, 0, blue, 1], [0, 1, gold, 1], [1, 0, red, 2], [1, 2, green, 1], [2, 1, blue, 1], [3, 0, gold, 1], [3, 1, green, 2], [4, 2, red, 1], [2, 2, gold, 1], [0, 2, green, 1]] as const;
  return [
    piece(410, 78, 580, 268, 0, `<path d="M10 44a14 14 0 0 1 14-14h532a14 14 0 0 1 14 14v218H10z" fill="#ffffff"/><path d="M10 44a14 14 0 0 1 14-14h532a14 14 0 0 1 14 14v36H10z" fill="${red}"/>${[60, 170, 280, 390, 500].map((x) => `<path d="M${x} 12h12v34h-12z" fill="${navy}"/>`).join('')}<path d="M122 92v158M234 92v158M346 92v158M458 92v158" stroke="#dfe3ea" stroke-width="3"/>${notes.map(([c, r, hex, long]) => `<rect x="${20 + c * 112}" y="${96 + r * 50}" width="${long * 112 - 20}" height="38" rx="7" fill="${hex}"/>`).join('')}`)
    + piece(96, 196, 64, 306, 90, `<path d="M12 86L32 8l20 78z" fill="${wood}"/><path d="M25 34L32 8l7 26q-7 6-14 0z" fill="${navy}"/><path d="M12 84q5 9 10 0 5 9 10 0 5 9 10 0 5 9 10 0v172H12z" fill="${gold}"/><path d="M25 90h14v166H25z" fill="#ffe08a"/><path d="M12 256h40v20H12z" fill="#b9c4d0"/><path d="M12 276h40v28H12z" fill="#ff9fb0"/>`)
    + piece(706, 214, 190, 188, 170, `<path fill-rule="evenodd" d="M10 184V14l170 170zM44 152V98l54 54z" fill="${blue}"/><path d="M10 40h12M10 62h18M10 84h12M10 106h18M10 128h12M10 150h18" stroke="#ffffff" stroke-width="4"/>`)
    + piece(190, 304, 96, 88, 240, `<path d="M8 30h64v40a16 16 0 0 1-16 16H24A16 16 0 0 1 8 70z" fill="${red}"/><path d="M72 40h8a10 10 0 0 1 0 24h-8" fill="none" stroke="${red}" stroke-width="8"/><path d="M22 28L18 8h8l5 20zM42 28l6-22 8 2-6 20z" fill="${green}"/>`),
    piece(410, 74, 640, 262, 0, `<circle cx="150" cy="96" r="78" fill="${gold}"/><path d="M14 258a62 62 0 0 1 44-106 92 92 0 0 1 166-30 74 74 0 0 1 126 8 86 86 0 0 1 158 18 60 60 0 0 1 108 40 48 48 0 0 1 10 70z" fill="#ffffff"/><path d="M80 258a52 52 0 0 1 60-62 74 74 0 0 1 128 4 62 62 0 0 1 104 10 60 60 0 0 1 116 48z" fill="#d9f0fb"/>`)
    + piece(112, 214, 124, 330, 110, plane(red, '#b8331f', 330))
    + piece(716, 178, 124, 372, 60, plane(blue, '#1c6ea3', 372))
    + piece(652, 262, 128, 238, 200, `<path d="M22 70a42 42 0 0 1 84 0v150H22z" fill="${red}"/><path d="M12 68h104v16H12z" fill="#c93a2b"/><path d="M40 106h48v10H40z" fill="#4a0f08"/><path d="M50 78h34v32H50z" fill="#ffffff"/><path d="M50 78l17 14 17-14" fill="none" stroke="#b9c4d0" stroke-width="3"/><path d="M38 134h52v38H38z" fill="#ffffff"/><path d="M46 146h36M46 158h24" stroke="${red}" stroke-width="4"/><path d="M12 216h104v18H12z" fill="${navy}"/>`)
    + piece(188, 306, 142, 98, 250, `<rect x="8" y="10" width="126" height="84" rx="8" fill="#ffe08a"/><path d="M10 14l61 46 61-46" fill="none" stroke="#c99a1e" stroke-width="5"/><circle cx="71" cy="56" r="13" fill="${red}"/>`),
    piece(410, 74, 640, 308, 0, `${Array.from({ length: 13 }, (_, i) => ray(i, 13)).join('')}`)
    + piece(120, 226, 176, 226, 120, `<path d="M44 14h88v54a44 44 0 0 1-88 0z" fill="${gold}"/><path d="M44 28H16c0 38 14 52 34 54M132 28h28c0 38-14 52-34 54" fill="none" stroke="#e09f1c" stroke-width="11"/><path d="M80 108h16v44H80z" fill="#e09f1c"/><path d="M56 150h64v20H56z" fill="${gold}"/><path d="M40 170h96v50H40z" fill="${navy}"/><path d="M88 32l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#ffffff"/>`)
    + piece(698, 240, 186, 238, 60, `<path d="M84 150h18v84H84z" fill="${navy}"/><circle cx="93" cy="92" r="82" fill="${green}"/><path d="M52 94l28 28 54-62" fill="none" stroke="#ffffff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`)
    + piece(596, 308, 74, 118, 210, `<path d="M34 50h6v64h-6z" fill="#fffdf6"/><path d="M37 6l9 19 21 3-15 15 4 21-19-10-19 10 4-21L7 28l21-3z" fill="${red}"/>`)
    + piece(214, 310, 74, 98, 260, `<path d="M34 50h6v44h-6z" fill="#fffdf6"/><path d="M37 6l9 19 21 3-15 15 4 21-19-10-19 10 4-21L7 28l21-3z" fill="${blue}"/>`),
  ];
};
const RISE = `0% { --rise: 1; animation-timing-function: ease-in; } 16% { --rise: 0; } 50% { --rise: 0; animation-timing-function: ${spring(5, 1.7, 26)}; } 100% { --rise: 1; }`;

add({
  id: 'hero-simple', kind: 'Heroes', name: 'Pop-up book', tags: 'split simple saas app startup clean pop up book paper 3d pages story tools', height: 780, fonts: ['familjen', 'news'], toy: true,
  palette: { bg: '#1f7a5c', ink: '#ffffff', accent: '#ffd23f', soft: '#fffaf0' }, style: 'flat', cast: ['maker'],
  css: ({ p, cast, style, dark }) => {
    const u = (n: number) => `calc(var(--u) * ${n})`;
    const s = shapeOf(cast[0], style);
    const wide = isWide(cast[0]);
    const w = wide ? Math.min(660, 350 * s) : Math.min(350 * s, 430);
    const line = mix(p.bg, dark || p.ink === '#ffffff' ? '#ffffff' : '#000000', 0.16);
    const on = (i: number) => (i ? `#wk-day-${i}:checked` : '#wk-day-start:checked, #wk-day-0:checked');
    return `${navCss}${pairCss(p, '12px')}${hiddenInputs()}
    --u: clamp(0.5px, 100vw / 1440, 1.2px); background: linear-gradient(60deg, transparent calc(50% - 1px), ${line} 0 calc(50% + 1px), transparent 0), linear-gradient(-45deg, transparent calc(50% - 1px), ${line} 0 calc(50% + 1px), transparent 0), repeating-linear-gradient(90deg, ${line} 0 2px, transparent 2px ${u(120)}), repeating-linear-gradient(${line} 0 2px, transparent 2px ${u(120)}), repeating-linear-gradient(90deg, ${mix(p.bg, line, 0.45)} 0 1px, transparent 1px ${u(24)}), repeating-linear-gradient(${mix(p.bg, line, 0.45)} 0 1px, transparent 1px ${u(24)}), ${p.bg};
    .wk-split { display: grid; grid-template-columns: minmax(0, 1fr) ${u(WIDE + 40)}; align-items: center; gap: ${u(24)}; padding: 0 clamp(1.25rem, 3.6vw, 3.4rem) ${u(56)} clamp(1.25rem, 6vw, 5.5rem); }
    .wk-copy { display: grid; justify-items: start; gap: 1.5rem; }
    h1 { font: 700 clamp(2.9rem, 6.1vw, 6.6rem)/0.94 'Familjen Grotesk', sans-serif; letter-spacing: -0.045em; }
    .wk-copy p { max-width: 32ch; font-size: 1.2rem; }

    .wk-desk { position: relative; width: ${u(WIDE)}; height: ${u(626)}; margin: 0 auto; perspective: ${u(1500)}; perspective-origin: 50% 0; }
    .wk-book { position: absolute; left: 0; bottom: ${u(96)}; width: 100%; height: ${u(DEEP)}; transform-origin: 50% 100%; transform: rotateX(57deg); transform-style: preserve-3d; pointer-events: none; transition: transform 700ms cubic-bezier(0.2, 0.8, 0.2, 1); }
    @media (hover: hover) { .wk-desk:hover .wk-book { transform: rotateX(53deg); } }
    .wk-cover { position: absolute; inset: ${u(-13)} ${u(-14)} ${u(-2)}; border-radius: ${u(10)}; background: linear-gradient(90deg, #c4301f, #e2432f 47%, #8f1f12 50%, #e2432f 53%, #c4301f); box-shadow: 0 ${u(34)} ${u(46)} rgb(0 20 12 / 0.55); transform: translateZ(${u(-3)}); }
    .wk-half, .wk-leaf { position: absolute; top: 0; left: 0; width: 50%; height: 100%; }
    .wk-half + .wk-half, .wk-leaf { left: 50%; }
    .wk-leaf { transform-origin: 0 50%; transform-style: preserve-3d; transition: transform 900ms cubic-bezier(0.5, 0, 0.3, 1); }
    .wk-leaf-0 { transform: translateZ(${u(4)}); transition-delay: 300ms; } .wk-leaf-1 { transform: translateZ(${u(2)}); transition-delay: 180ms; }
    &:has(#wk-day-1:checked, #wk-day-2:checked) .wk-leaf-0 { transform: translateZ(${u(2)}) rotateY(-180deg); transition-delay: 180ms; }
    &:has(#wk-day-2:checked) .wk-leaf-1 { transform: translateZ(${u(4)}) rotateY(-180deg); transition-delay: 300ms; }
    .wk-face { position: absolute; inset: 0; overflow: hidden; background: #fffdf6; backface-visibility: hidden; color: #20232e; }
    .wk-leaf .wk-face:last-child { transform: rotateY(180deg); }
    .wk-face::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgb(60 40 10 / 0.3), rgb(60 40 10 / 0.06) 9%, transparent 20%, rgb(255 255 255 / 0.12) 34%, transparent 60%); }
    .wk-side-0 { border-radius: ${u(6)} 0 0 ${u(6)}; } .wk-side-0::after { scale: -1 1; } .wk-side-1 { border-radius: 0 ${u(6)} ${u(6)} 0; }
    .wk-face svg { position: absolute; top: ${u(18)}; width: calc(100% - ${u(18)}); height: ${u(332)}; } .wk-side-0 svg { right: 0; } .wk-side-1 svg { left: 0; }
    .wk-face p { position: absolute; inset: auto ${u(26)} ${u(26)}; font: 500 ${u(41)}/1 'Newsreader', serif; letter-spacing: -0.02em; white-space: nowrap; transform: scaleY(1.28); transform-origin: 50% 100%; } .wk-side-0 p { text-align: right; }

    .wk-pop, .wk-star { position: absolute; inset: 0; transform-style: preserve-3d; }
    .wk-piece { --rise: 0; position: absolute; left: calc((var(--x) - var(--w) / 2) * var(--u)); bottom: calc((${DEEP} - var(--y)) * var(--u)); width: calc(var(--w) * var(--u)); overflow: visible; opacity: clamp(0, calc(var(--rise) * 14), 1); transform-origin: 50% 100%; transform: translateZ(${u(5)}) rotateX(calc(var(--rise) * -90deg)); filter: drop-shadow(${u(3)} ${u(1)} 0 #cfc3aa); transition: --rise 240ms ease-in; }
    ${DAYS.map((_, i) => `&:has(${on(i)}) .wk-pop-${i} .wk-piece { --rise: 1; transition: --rise 1000ms calc(820ms + var(--d)) ${spring(5, 1.7, 26)}; }`).join('\n    ')}
    .wk-star { --rise: 1; animation: wk-stand 1500ms 300ms both; }
    ${DAYS.map((_, i) => `&:has(#wk-day-${i}:checked) .wk-star { animation: wk-rise-${i} 1900ms both; }`).join('\n    ')}
    .wk-lay, .wk-cut { position: absolute; left: ${u(WIDE / 2 - w / 2)}; bottom: ${u(DEEP - 292)}; width: ${u(w)}; transform-origin: 50% 100%; }
    .wk-star svg { overflow: visible; }
    .wk-lay { transform: translateZ(${u(5)}) skewX(-34deg) scaleY(0.62); opacity: calc(var(--rise) * 0.2); filter: brightness(0) blur(${u(3)}); }
    .wk-cut { transform: translateZ(${u(6)}) rotateX(calc(var(--rise) * -90deg)); opacity: clamp(0, calc(var(--rise) * 14), 1); filter: drop-shadow(${u(4)} ${u(1)} 0 #cfc3aa); }
    .wk-cut > svg + svg { position: absolute; inset: 0; }

    .wk-flip { position: absolute; top: 0; width: 50%; height: 100%; display: none; pointer-events: auto; cursor: pointer; transform: translateZ(${u(7)}); }
    .wk-next { left: 50%; } .wk-prev { left: 0; }
    .wk-flip::after { content: ''; position: absolute; bottom: 0; right: 0; width: ${u(54)}; aspect-ratio: 1; background: linear-gradient(315deg, #d8392b 47%, #cfc3aa 49%, #fffdf6 62%); transition: scale 240ms cubic-bezier(0.34, 1.5, 0.6, 1); scale: 0.6; transform-origin: 100% 100%; }
    .wk-prev::after { right: auto; left: 0; rotate: 90deg; transform-origin: 50% 50%; }
    @media (hover: hover) { .wk-flip:hover::after { scale: 1.25; } }
    &:has(${on(0)}) .wk-from-0, &:has(${on(1)}) .wk-from-1, &:has(${on(2)}) .wk-from-2 { display: block; }

    .wk-edge { position: absolute; left: ${u(-14)}; right: ${u(-14)}; bottom: ${u(66)}; height: ${u(31)}; border-bottom: ${u(8)} solid #b52a1a; border-radius: 0 0 ${u(8)} ${u(8)}; background: linear-gradient(90deg, rgb(70 50 20 / 0.24), transparent 8% 46%, rgb(70 50 20 / 0.34) 50%, transparent 54% 92%, rgb(70 50 20 / 0.24)) ${u(14)} 0 / calc(100% - ${u(28)}) 100% no-repeat, repeating-linear-gradient(#fffdf6 0 2px, #d9cfb8 2px 3px) ${u(14)} 0 / calc(100% - ${u(28)}) 100% no-repeat; box-shadow: 0 ${u(18)} ${u(20)} ${u(-8)} rgb(0 20 12 / 0.55); pointer-events: none; }
    fieldset { position: absolute; left: 50%; top: calc(100% - ${u(74)}); display: flex; gap: ${u(12)}; padding: 0; border: 0; translate: -50% 0; }
    fieldset label { display: grid; place-items: end center; min-width: ${u(150)}; height: 4.1rem; padding: 0 1rem 0.55rem; border-radius: 0 0 10px 10px; background: linear-gradient(rgb(0 0 0 / 0.3), transparent 34%), var(--c); color: #20232e; font-weight: 700; cursor: pointer; transition: translate 260ms cubic-bezier(0.34, 1.5, 0.6, 1); translate: 0 -0.7rem; }
    @media (hover: hover) { fieldset label:hover { translate: 0 -0.25rem; } }
    ${DAYS.map((_, i) => `&:has(${on(i)}) label[for="wk-day-${i}"].wk-tab`).join(', ')} { translate: 0 0; }
    .wk-in:focus-visible + label { outline: 3px solid var(--ink); }
    @media (max-width: 64rem) {
      .wk-split { grid-template-columns: minmax(0, 1fr); padding-top: 1rem; } .wk-desk { --u: calc((100vw - 3.6rem) / 850); height: ${u(620)}; margin-top: ${u(-16)}; margin-bottom: 1rem; } fieldset { gap: 0.4rem; } fieldset label { min-width: 0; }
    }
    @media (prefers-reduced-motion: reduce) { .wk-star { animation: none !important; } .wk-leaf, .wk-piece, .wk-book { transition-duration: 1ms !important; transition-delay: 0s !important; } }`;
  },
  after: `@property --rise { syntax: '<number>'; inherits: true; initial-value: 1; }
@keyframes wk-stand { 0% { --rise: 0; animation-timing-function: ${spring(5, 1.7, 26)}; } 100% { --rise: 1; } }
${DAYS.map((_, i) => `@keyframes wk-rise-${i} { ${RISE} }`).join('\n')}`,
  html: ({ art, cast, style }) => {
    const [cut, lay] = twice(silhouette(cast[0], style, '#fffdf6', 6), 'wk-paper');
    const pops = scenes();
    return `
    <section class="wk-hero-simple">
      ${nav('Tinker', ['Product', 'Pricing', 'Help'], 'Sign in')}
      <div class="wk-split">
        <div class="wk-copy">
          <h1>Good tools for small teams</h1>
          <p>Plan the week, share the work and see what is done, without another meeting.</p>
          ${actions('Start for free', 'Watch the tour')}
        </div>
        <div class="wk-desk">
          <fieldset aria-label="Turn the page">
            <input class="wk-in" type="radio" name="wk-day" id="wk-day-start" aria-label="The first page" checked>
            ${DAYS.map((d, i) => `<input class="wk-in" type="radio" name="wk-day" id="wk-day-${i}"><label class="wk-tab" for="wk-day-${i}" style="--c:${d.hex}">${d.day}</label>`).join('\n            ')}
          </fieldset>
          <div class="wk-book">
            <div class="wk-cover"></div>
            <div class="wk-half">${face(0, 0)}</div><div class="wk-half">${face(2, 1)}</div>
            <div class="wk-leaf wk-leaf-1">${face(1, 1)}${face(2, 0)}</div>
            <div class="wk-leaf wk-leaf-0">${face(0, 1)}${face(1, 0)}</div>
            ${[[0, 1, 'next'], [1, 2, 'next'], [1, 0, 'prev'], [2, 1, 'prev']].map(([from, to, way]) => `<label class="wk-flip wk-${way} wk-from-${from}" for="wk-day-${to}" title="Turn the page"></label>`).join('')}
            ${pops.map((s, i) => `<div class="wk-pop wk-pop-${i}">${s}</div>`).join('\n            ')}
            <div class="wk-star"><div class="wk-lay">${lay}</div><div class="wk-cut">${cut}${art(0)}</div></div>
          </div>
          <div class="wk-edge"></div>
        </div>
      </div>
    </section>`;
  },
});
