import { actions, add, contrast, eyesOf, hiddenInputs, mix, nav, navCss, shapeOf } from '../kit.ts';
import { pairCss, placed } from './parts.ts';

// A carrot the length of the page, fed in from the corner and eaten one bite at a time. Each bite is louder
// than the last, and then somebody remembers their manners.

const r = Math.round;
/** How much of the carrot has gone at every step. It starts a little way off, and the leaves go down in one. */
const EATEN = [-46, 165, 345, 520, 690, 850, 1720];
const WORDS: [text: string, size: number][] = [['crunch', 58], ['Crunch', 84], ['Crunch!', 116], ['CRUNCH!', 140], ['CRUNCH!!', 156], ['Pardon me.', 54]];
/** Tooth marks, from above the carrot to below it. Two sets, so no two bites look the same. */
const TEETH = ['q44 26 4 54q50 24 6 56q46 26 0 54q48 26-4 52q46 26-2 54q40 20-4 50', 'q36 18 6 40q52 30 0 62q44 22 6 46q50 30-4 60q42 22 0 48q48 26-8 64'];
const BODY = 'M0 0C60-24 200-50 330-68C420-78 470-76 560-94C660-112 730-114 806-114C874-112 908-62 908 0C908 64 870 116 800 116C700 116 640 96 540 94C450 92 420 74 330 70C200 58 60 26 0 0z';
const half = (x: number) => 116 * Math.min(1, (x / 860) ** 0.62);
const RINGS = Array.from({ length: 19 }, (_, i) => {
  const x = 70 + i * 43 + ((i * 17) % 13);
  const h = half(x);
  const from = [-0.94, 0.3, -0.5, 0.62][i % 4];
  const long = h * [0.62, 0.55, 0.4, 0.3][(i * 3) % 4];
  return `M${x} ${r(h * from)}q${r(long * 0.22)} ${r(long * 0.5)} ${r(long * 0.06)} ${r(long)}`;
}).join('');
const GREENS = ['#1d6b34', '#2f8f42', '#4fb04f'];
/** One leafy bit, used all along every stalk. The colours are attributes, because the carrot is drawn twice and rules from outside do not reach a second copy. */
const SPRIG = 'M0 0C8-16 4-30 16-38 8-50 22-62 34-54 40-70 60-62 56-46 74-46 74-26 58-22 62-8 44 0 34-8 24 2 10 4 0 0z';
const STALKS = [[-50, 380, 0], [42, 400, 0], [-26, 500, 1], [20, 520, 1], [-4, 560, 2]].map(([turn, long, tone]) => {
  const bend = turn * 1.1;
  const spine = (t: number): [number, number] => [long * t, bend * t * t];
  const sprigs = Array.from({ length: 11 }, (_, i) => {
    const t = 0.22 + i * 0.074;
    const [x, y] = spine(t);
    const lean = (Math.atan2(2 * bend * t, long) * 180) / Math.PI + (i === 10 ? 40 : i % 2 ? 78 : 6);
    return `<use href="#wk-sprig" transform="translate(${r(x)} ${r(y)})rotate(${r(lean)})scale(${(1.35 - t * 0.5).toFixed(2)})"/>`;
  }).join('');
  return `<g transform="translate(884 0)rotate(${turn})" fill="${GREENS[tone]}"><path fill="none" stroke="${GREENS[tone]}" stroke-width="15" stroke-linecap="round" d="M0 0Q${r(long * 0.5)} 0 ${spine(1).map(r).join(' ')}"/>${sprigs}</g>`;
}).join('');
const RAYS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * 2 * Math.PI + 0.08;
  const at = (t: number) => `${r(Math.cos(t) * 2200)} ${r(Math.sin(t) * 2200)}`;
  return `M0 0L${at(a)}L${at(a + Math.PI / 18)}z`;
}).join('');
const SKIN = ['#ffb765', '#ff9430', '#f47a12', '#c4500a'];

add({
  id: 'hero-splash', kind: 'Heroes', name: 'Carrot to crunch', tags: 'food restaurant bold vegetables carrot bunny eat bite comic', height: 832, fonts: ['rozha'], toy: true,
  palette: { bg: '#ffce3a', ink: '#17361f', accent: '#17361f', soft: '#ffffff' }, style: 'flat', cast: ['bunny'],
  css: ({ p }) => {
    const ray = mix(p.bg, contrast(p.bg, '#ffffff') < 1.25 ? p.accent : '#ffffff', contrast(p.bg, '#ffffff') < 1.25 ? 0.07 : 0.24);
    return `${navCss}${pairCss(p)}${hiddenInputs()}
    position: relative; box-sizing: border-box; overflow: hidden; min-height: 52rem; background: ${p.bg}; color: ${p.ink}; isolation: isolate;
    .wk-copy { position: relative; z-index: 2; display: grid; gap: 1.75rem; justify-items: start; width: min(37rem, 100%); box-sizing: border-box; padding: 2.5rem 0 0 clamp(1.25rem, 6vw, 5.5rem); pointer-events: none; }
    .wk-copy > * { pointer-events: auto; }
    h1 { font: 400 clamp(4.4rem, 9.4vw, 8.75rem)/0.86 'Rozha One', serif; letter-spacing: -0.03em; }
    .wk-copy p { max-width: 32ch; font-size: 1.2rem; }

    .wk-feast { position: absolute; z-index: 1; right: 0; bottom: 0; width: 62.500%; aspect-ratio: 900 / 832; }
    .wk-feast > svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .wk-rays { fill: ${ray}; }
    .wk-feed { transform: translateX(calc(var(--eaten) * -1px)); transition: transform 150ms cubic-bezier(0.3, 1.5, 0.5, 1); }
    .wk-still { transform: translateX(calc(var(--eaten) * 1px)); transition: transform 150ms cubic-bezier(0.3, 1.5, 0.5, 1); }
    .wk-teeth-b, .wk-word { visibility: hidden; }
    .wk-bunny { transform-box: fill-box; transform-origin: 50% 100%; }
    .wk-hand { transition: rotate 300ms cubic-bezier(0.3, 1.5, 0.5, 1); }
    @media (hover: hover) { .wk-feast:hover .wk-hand { rotate: -1.6deg; } }
    .wk-bits path { fill: #ff9430; opacity: 0; }
    .wk-bits path:nth-child(3n) { fill: #ffc98a; }
    .wk-word { font-family: 'Rozha One', serif; letter-spacing: -0.03em; fill: ${p.ink}; stroke: ${p.bg}; stroke-width: 14; paint-order: stroke; stroke-linejoin: round; text-anchor: middle; }
    .wk-place { transform: translate(545px, 250px) rotate(-9deg); }
    .wk-bite { position: absolute; inset: 0 0 0 -4%; display: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .wk-in:focus-visible ~ .wk-feast { outline: 3px dashed ${p.ink}; outline-offset: -1rem; }
    ${EATEN.map((n, i) => {
      const ab = i % 2 ? 'a' : 'b';
      const wet = i ? ` .wk-word:nth-of-type(${i}) { visibility: visible; animation: wk-shout-${ab} 420ms cubic-bezier(0.2, 1.9, 0.4, 1); } .wk-bunny { animation: wk-chomp-${ab} 900ms; } .wk-bits path { animation: wk-fly-${ab} 760ms cubic-bezier(0.15, 0.7, 0.5, 1); } .wk-rays { animation: wk-flash-${ab} 500ms; }` : ' .wk-feed, .wk-still { transition-duration: 800ms; transition-timing-function: cubic-bezier(0.3, 1.2, 0.4, 1); }';
      const teeth = i % 2 ? '' : ' .wk-teeth-a { visibility: hidden; } .wk-teeth-b { visibility: visible; }';
      return `&:has(#wk-bite-${i}:checked) { .wk-feast { --eaten: ${n}; } .wk-bite:nth-of-type(${((i + 1) % EATEN.length) + 1}) { display: block; }${wet}${teeth} }`;
    }).join('\n    ')}
    @media (max-width: 56rem) {
      min-height: 0;
      .wk-copy { width: 100%; padding-right: clamp(1.25rem, 6vw, 5.5rem); }
      h1 { font-size: clamp(4.2rem, 21vw, 9rem); }
      .wk-feast { position: relative; width: 100%; height: max(31rem, 79vw); aspect-ratio: auto; }
      .wk-place { transform: translate(350px, 190px) rotate(-9deg) scale(0.82); }
    }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition-duration: 1ms !important; } }`;
  },
  after: ['a', 'b'].map((k) => `@keyframes wk-shout-${k} { from { transform: scale(0.2) rotate(8deg); } }
@keyframes wk-chomp-${k} { 0% { transform: none; } 12% { transform: translate(30px, 6px) rotate(5deg); } 26% { transform: translate(-6px, 0) scale(1.05, 0.94); } 40% { transform: scale(0.98, 1.03); } 52% { transform: scale(1.03, 0.97); } 64% { transform: scale(0.99, 1.015); } 76% { transform: scale(1.02, 0.98); } 100% { transform: none; } }
@keyframes wk-fly-${k} { 0% { transform: none; opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(var(--x), var(--y)) rotate(var(--t)); opacity: 0; } }
@keyframes wk-flash-${k} { 0% { transform: scale(1); opacity: 0.2; } 100% { opacity: 1; } }`).join('\n'),
  html: ({ art, cast, style }) => {
    const id = cast[0];
    const s = shapeOf(id, style);
    // Whoever is cast gets the same size of face, and the carrot arrives at the corner of their mouth.
    const h = s > 0.8 ? 470 / s : 690;
    const w = h * s;
    const e = eyesOf(id, style);
    const [x, y] = [225 - e.x * w, Math.max(832 - h, 484 - e.y * h)];
    return `
    <section class="wk-hero-splash">
      ${nav('Nibble', ['Menu', 'Delivery', 'Our farms'], 'Basket')}
      ${EATEN.map((_, i) => `<input class="wk-in" type="radio" name="wk-bite" id="wk-bite-${i}"${i ? '' : ' checked'} aria-label="${i ? `Bite ${i}` : 'A new carrot'}">`).join('')}
      <div class="wk-copy">
        <h1>Eat your greens. Loudly.</h1>
        <p>Market vegetables, cooked this morning by people who get carried away with carrots. At your door by seven.</p>
        ${actions('Order dinner', 'Read the menu')}
      </div>
      <div class="wk-feast">
        <svg viewBox="0 0 900 832" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
          <defs>
            <linearGradient id="wk-skin" x1="0" y1="0" x2="0" y2="1">${SKIN.map((c, i) => `<stop offset="${[0, 0.24, 0.62, 1][i]}" stop-color="${c}"/>`).join('')}</linearGradient>
            <path id="wk-sprig" d="${SPRIG}"/>
            <clipPath id="wk-body"><path d="${BODY}"/></clipPath>
            ${TEETH.map((d, i) => `<clipPath id="wk-gone-${i}"><path d="M0-160${d}L-40 170V900H2400V-900H-40V-160z"/></clipPath>`).join('')}
          </defs>
          <g transform="translate(255 560)"><path class="wk-rays" d="${RAYS}"/></g>
          <g class="wk-bunny">${placed(art(0), x, y, w, h)}</g>
          <g transform="translate(262 572)rotate(-17)"><g class="wk-hand">
            ${TEETH.map((d, i) => `<g class="wk-teeth-${'ab'[i]}" clip-path="url(#wk-gone-${i})"><g class="wk-feed">${i ? '<use href="#wk-carrot"/>' : `<g id="wk-carrot">${STALKS}<path fill="url(#wk-skin)" d="${BODY}"/><g clip-path="url(#wk-body)"><path fill="none" stroke="#a83f04" stroke-opacity=".5" stroke-width="6" stroke-linecap="round" d="${RINGS}"/><path fill="none" stroke="#ffd9a0" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" transform="translate(6 1)" d="${RINGS}"/><path fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width="17" stroke-linecap="round" d="M150-28C320-54 420-50 560-68S700-86 806-86"/><path fill="#7a2c02" fill-opacity=".28" d="M860-130q-34 130 0 260h90v-260z"/></g></g>`}<g clip-path="url(#wk-body)"><g class="wk-still"><path fill="none" stroke="#e8862c" stroke-width="66" d="M0-160${d}"/><path fill="none" stroke="#ffd08a" stroke-width="54" d="M0-160${d}"/><path fill="none" stroke="#ffe6b4" stroke-width="30" stroke-dasharray="70 44 60 300" stroke-dashoffset="-96" d="M0-160${d}"/></g></g></g></g>`).join('')}
          </g></g>
          <g class="wk-bits" transform="translate(290 570)">${Array.from({ length: 14 }, (_, i) => { const a = -2.5 + i * 0.36; const far = 150 + ((i * 53) % 120); return `<path style="--x:${r(Math.cos(a) * far)}px;--y:${r(Math.sin(a) * far + 60)}px;--t:${(i * 97) % 360}deg" d="${['M-9-6L8-10L11 6L-5 9z', 'M-6-8L9-4L4 9L-10 5z', 'M-7-3L2-10L9 4L-2 8z'][i % 3]}"/>`; }).join('')}</g>
          <g class="wk-place">${WORDS.map(([t, size]) => `<text class="wk-word" font-size="${size}">${t}</text>`).join('')}</g>
        </svg>
        ${EATEN.map((_, i) => `<label class="wk-bite" for="wk-bite-${i}"></label>`).join('')}
      </div>
    </section>`;
  },
});
