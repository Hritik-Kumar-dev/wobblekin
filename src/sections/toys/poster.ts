import { add, contrast, isWide, mix, nameOf, on } from '../kit.ts';
import type { Palette } from '../kit.ts';
import { grain } from '../fine/parts.ts';
import { vivid } from './parts.ts';

// The page is missing, so somebody has put up a poster. The links are the strips along the bottom: they
// lift in the wind, and come off when you take one.

/** The strips, and how the wind has left each of them. A gap is one that is already gone. */
const STRIPS: ([label: string, lean: number] | 0)[] = [['Home page', 1.5], ['Search', -1], ['Pricing', 2.5], 0, ['Journal', -2], ['Help', 1], ['Contact', -1.5], ['Status', 3]];
/** Hoardings are painted in a real colour. A page too pale or too dark for one lends its accent. */
const board = (p: Palette) => [p.bg, p.accent, p.soft].find((c) => vivid(c) > 0.35 && contrast(c, '#ffffff') > 1.35 && contrast(c, '#000000') > 1.9) ?? mix(p.bg, on(p.bg), 0.22);

add({
  id: 'page-missing', kind: 'Page moments', name: 'Missing poster', tags: '404 error lost missing poster flyer wall tear off strips', height: 900, fonts: ['dela', 'familjen'], toy: true,
  palette: { bg: '#ff7d1f', ink: '#1c1410', accent: '#1c1410', soft: '#ffe36b' }, style: 'flat', cast: ['ghost'],
  css: ({ p, cast }) => {
    const wall = board(p);
    const wide = isWide(cast[0]);
    return `
    box-sizing: border-box; display: grid; place-items: center; min-height: max(56rem, 100vh); padding: 3rem 1.25rem 4rem; background: radial-gradient(90% 70% at 38% 20%, ${mix(wall, '#ffffff', 0.22)}, transparent 70%), linear-gradient(${mix(wall, '#000000', 0.02)}, ${mix(wall, '#000000', 0.26)}); color: #171311; isolation: isolate;
    &::before { content: ''; position: absolute; z-index: -1; inset: 0; background: repeating-linear-gradient(90deg, rgb(0 0 0 / 0.36) 0 3px, rgb(255 255 255 / 0.2) 3px 5px, transparent 5px 22rem), radial-gradient(circle, rgb(0 0 0 / 0.36) 0 3px, rgb(255 255 255 / 0.3) 4px, transparent 5px) 2.4rem 3rem / 22rem 17rem, radial-gradient(circle, rgb(0 0 0 / 0.36) 0 3px, rgb(255 255 255 / 0.3) 4px, transparent 5px) 19.6rem 3rem / 22rem 17rem; }
    &::after { content: ''; position: absolute; z-index: -1; inset: 0; ${grain(0.34)} mix-blend-mode: multiply; pointer-events: none; }
    .wk-flyer { position: absolute; padding: 1.5rem 1.4rem 2.5rem; box-shadow: 0 1px 1px rgb(0 0 0 / 0.3), 0.4rem 0.7rem 1rem rgb(0 0 0 / 0.22); font: 700 1.55rem/1.08 'Familjen Grotesk', sans-serif; letter-spacing: -0.02em; }
    .wk-flyer small { display: block; margin-top: 0.8rem; font: 500 1rem/1.35 'Familjen Grotesk', sans-serif; letter-spacing: 0; }
    .wk-flyer::before, .wk-poster::before, .wk-poster::after { content: ''; position: absolute; width: 1.1rem; height: 0.18rem; border-radius: 2px; background: linear-gradient(#f4f6f7, #7f888d); box-shadow: 0 1px 1px rgb(0 0 0 / 0.5); }
    .wk-flyer::before { left: 50%; top: 0.9rem; rotate: 12deg; }
    .wk-flyer:nth-of-type(1) { left: calc(50% - 43rem); top: 9%; width: 13rem; background: ${p.soft}; color: ${on(p.soft)}; rotate: -5deg; }
    .wk-flyer:nth-of-type(2) { left: calc(50% - 41rem); bottom: 10%; width: 12rem; background: #f5f2ea; rotate: 3deg; }
    .wk-flyer:nth-of-type(3) { left: calc(50% + 25rem); top: 15%; width: 14rem; background: #f5f2ea; rotate: 4deg; }
    .wk-flyer:nth-of-type(4) { left: calc(50% + 28rem); bottom: 13%; width: 12rem; background: ${mix(p.soft, '#ffffff', 0.55)}; color: ${on(mix(p.soft, '#ffffff', 0.55))}; rotate: -4deg; }

    .wk-poster { position: relative; width: min(100%, 35rem); rotate: -1.6deg; filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.35)) drop-shadow(0.9rem 1.6rem 1.4rem rgb(0 0 0 / 0.3)); }
    .wk-poster::before { left: 1.4rem; top: 1rem; z-index: 2; rotate: -38deg; }
    .wk-poster::after { right: 1.5rem; top: 1.1rem; z-index: 2; rotate: 24deg; }
    .wk-sheet { position: relative; padding: 2rem 2rem 1.4rem; background: linear-gradient(90deg, transparent 49.6%, rgb(0 0 0 / 0.07) 49.9%, rgb(255 255 255 / 0.9) 50.2%, transparent 50.7%), linear-gradient(transparent 55.7%, rgb(0 0 0 / 0.08) 55.9%, #ffffff 56.1%, transparent 56.500%), linear-gradient(100deg, #f7f5f0, #fdfcfa 48%, #efece5); text-align: center; }
    h1 { font: 400 clamp(3.9rem, 18.500vw, 7.3rem)/0.9 'Dela Gothic One', sans-serif; letter-spacing: -0.055em; margin: 0.4rem 0 1.4rem -0.3rem; position: relative; z-index: 1; }
    .wk-photo { position: relative; display: grid; place-items: center; height: 19rem; overflow: hidden; background: radial-gradient(#cfccc6, #8d8983); filter: grayscale(1) contrast(1.35); }
    .wk-photo svg { width: auto; height: 17rem; max-width: 92%; ${wide ? 'width: 100%; max-width: none; height: 100%;' : 'align-self: end; margin-bottom: -1.5rem;'} }
    .wk-photo::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgb(0 0 0 / 0.13) 0 1px, transparent 1px 3px), linear-gradient(100deg, transparent 62%, rgb(255 255 255 / 0.22) 63% 65%, transparent 66%); mix-blend-mode: hard-light; }
    .wk-sheet p { margin: 1.3rem auto 0; max-width: 26ch; font: 700 1.6rem/1.16 'Familjen Grotesk', sans-serif; letter-spacing: -0.02em; text-wrap: balance; }
    .wk-sheet p + p { max-width: 38ch; margin-top: 0.7rem; font-weight: 500; font-size: 1.1rem; line-height: 1.4; letter-spacing: 0; }
    .wk-strips { display: grid; grid-template-columns: repeat(${STRIPS.length}, 1fr); height: 9.5rem; perspective: 50rem; }
    .wk-strips > * { transform-origin: 50% 0; }
    .wk-strips a { position: relative; display: grid; place-items: center; border-left: 1px dashed #b9b4aa; background: linear-gradient(#f3f0ea, #fcfbf8 30%, #eeebe4); color: #171311; text-decoration: none; transform: rotateX(calc(var(--lean) * 4)); transition: transform 380ms cubic-bezier(0.3, 1.5, 0.5, 1), box-shadow 200ms; animation: wk-flap 3.6s var(--from) ease-in-out infinite alternate; }
    .wk-strips a:first-child { border-left: 0; }
    .wk-strips a span { writing-mode: vertical-rl; font: 700 1.15rem/1 'Familjen Grotesk', sans-serif; }
    .wk-strips a::after { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent 20%, rgb(0 0 0 / 0.16)); opacity: 0.2; transition: opacity 200ms; }
    .wk-strips i { height: 0.7rem; background: linear-gradient(#f3f0ea, #fcfbf8); clip-path: polygon(0 0, 100% 0, 100% 60%, 84% 100%, 62% 50%, 40% 90%, 18% 40%, 0 80%); }
    @media (hover: hover) { .wk-strips a:hover { z-index: 1; transform: rotateX(-32deg) rotateZ(var(--lean)); animation: none; } .wk-strips a:hover::after { opacity: 0; } .wk-strips a:hover span { text-decoration: underline 2px; text-underline-offset: 3px; } }
    .wk-strips a:focus-visible { z-index: 1; outline: 3px solid #171311; outline-offset: -5px; }
    .wk-strips a:active { transform: translateY(0.8rem) rotateX(-40deg) rotateZ(calc(var(--lean) * 2)); animation: none; transition-duration: 60ms; }
    .wk-strips a:focus:not(:focus-visible, :active) { animation: wk-take 900ms cubic-bezier(0.4, 0, 0.8, 0.6) forwards; }
    @media (max-width: 88rem) { .wk-flyer:nth-of-type(1) { left: calc(50% - 34rem); } .wk-flyer:nth-of-type(2) { left: calc(50% - 32rem); } .wk-flyer:nth-of-type(3) { left: calc(50% + 19.5rem); } .wk-flyer:nth-of-type(4) { left: calc(50% + 21rem); } }
    @media (max-width: 60rem) { .wk-flyer { display: none; } }
    @media (max-width: 34rem) { min-height: 52rem; padding: 2rem 1rem 3rem; .wk-sheet { padding: 1.5rem 1.1rem 1.1rem; } .wk-photo { height: 15.5rem; } .wk-photo svg { height: 14rem; ${wide ? 'height: 100%;' : ''} } .wk-sheet p { font-size: 1.4rem; } .wk-strips a span { font-size: 1.05rem; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition-duration: 1ms !important; } }`;
  },
  after: `@keyframes wk-flap { from { transform: rotateX(calc(var(--lean) * 3)); } to { transform: rotateX(calc(var(--lean) * -5)) rotateZ(calc(var(--lean) * 0.3)); } }
@keyframes wk-take { 0% { transform: translateY(0.8rem) rotateX(-40deg); opacity: 1; } 18% { transform: translate(0.4rem, 0.5rem) rotate(6deg); } 90% { opacity: 1; } 100% { transform: translate(3rem, 34rem) rotate(64deg); opacity: 0; } }`,
  html: ({ art, cast }) => `
    <main class="wk-page-missing">
      <div class="wk-flyer" aria-hidden="true">Drummer wanted. The last one was too good.<small>Ask for Bo, after nine.</small></div>
      <div class="wk-flyer" aria-hidden="true">For sale: one door<small>Slightly open. Buyer collects.</small></div>
      <div class="wk-flyer" aria-hidden="true">Learn the accordion in one weekend<small>Neighbours, please do not call this number.</small></div>
      <div class="wk-flyer" aria-hidden="true">Found: a left glove<small>It waves at people. Please come and get it.</small></div>
      <div class="wk-poster">
        <div class="wk-sheet">
          <h1>Missing</h1>
          <div class="wk-photo">${art(0)}</div>
          <p>One page. Last seen with ${/^[aeiou]/i.test(nameOf(cast[0])) ? 'an' : 'a'} ${nameOf(cast[0]).toLowerCase()}.</p>
          <p>The link may be old, or the page has moved. If you spot it, do not run. Take a strip and carry on from there.</p>
        </div>
        <nav class="wk-strips" aria-label="Where to go instead">
          ${STRIPS.map((s, i) => (s ? `<a href="#" style="--lean:${s[1]}deg;--from:${-i * 0.9}s"><span>${s[0]}</span></a>` : '<i></i>')).join('')}
        </nav>
      </div>
    </main>`,
});
