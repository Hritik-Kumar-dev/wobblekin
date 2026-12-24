import { light } from '../../lib/color.ts';
import { actions, add, hiddenInputs, mix, nameOf, shapeOf } from '../kit.ts';
import { twice } from '../fine/parts.ts';
import { pairCss } from './parts.ts';

// A flat white seen from above, with a picture in the foam. The coffee is a pile of discs that all turn the
// same way round, the middle first and the edge last, and that is all a swirl is.

const RINGS = 14;
const LAG = 62;
const TURN = 2300;
const FOAM = '#f4e2c2';
/** A drawing in milk and cocoa: every colour becomes the brown that is as light as it was. */
const cocoa = (svg: string) => svg.replace(/(fill|stroke|stop-color|flood-color)="(#[0-9a-fA-F]{6})"/g, (_, what, hex) => {
  const l = light(hex);
  return `${what}="${l > 0.5 ? mix('#c4854a', '#fbeed6', (l - 0.5) * 2) : mix('#5a2c12', '#c4854a', l * 2)}"`;
});

add({
  id: 'cta-maker', kind: 'Calls to action', name: 'Coffee to stir', tags: 'developer deploy trial coffee cup latte art cafe spoon stir swirl', height: 760, fonts: ['familjen'], toy: true,
  palette: { bg: '#f7a3b9', ink: '#2b0f14', accent: '#c92a1c', soft: '#ffd9e1' }, style: 'flat', cast: ['rocket', 'cat', 'computer'],
  css: ({ p, cast, dark }) => {
    const shade = (a: number) => `rgb(${dark ? '0 0 0' : '70 14 28'} / ${a})`;
    return `${pairCss(p)}${hiddenInputs()}
    position: relative; box-sizing: border-box; overflow: hidden; min-height: 47.5rem; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr); align-items: center; background: linear-gradient(122deg, ${mix(p.bg, '#ffffff', dark ? 0.06 : 0.2)}, ${p.bg} 46%, ${mix(p.bg, '#000000', 0.1)}); color: ${p.ink}; isolation: isolate;
    .wk-sun { position: absolute; z-index: -1; left: 34%; top: -22%; width: 64rem; height: 74rem; background: linear-gradient(#fff 0 0) 0 0 / 46% 46%, linear-gradient(#fff 0 0) 100% 0 / 46% 46%, linear-gradient(#fff 0 0) 0 100% / 46% 46%, linear-gradient(#fff 0 0) 100% 100% / 46% 46%; background-repeat: no-repeat; transform: skewY(24deg) rotate(9deg); filter: blur(10px); opacity: ${dark ? 0.05 : 0.2}; }
    .wk-copy { position: relative; z-index: 2; display: grid; gap: 1.6rem; justify-items: start; padding: 4rem 0 4rem clamp(1.25rem, 6vw, 5.5rem); }
    h2 { max-width: 10ch; font: 700 clamp(3rem, 6vw, 5.7rem)/0.95 'Familjen Grotesk', sans-serif; letter-spacing: -0.045em; text-wrap: balance; }
    .wk-copy p { max-width: 34ch; font-size: 1.25rem; }

    .wk-table { position: relative; container-type: inline-size; width: min(100%, 47rem); aspect-ratio: 1; justify-self: center; margin: -2rem 0; -webkit-tap-highlight-color: transparent; }
    .wk-table > div { position: absolute; left: 50%; top: 50%; translate: -50% -50%; border-radius: 50%; }
    .wk-saucer { width: 88cqw; height: 88cqw; background: radial-gradient(circle, transparent 35cqw, rgb(92 60 60 / 0.16) 35.6cqw, transparent 37.500cqw), radial-gradient(circle, #e2dad8 25cqw, #f8f4f2 32cqw, #ece4e2 40cqw, #ffffff 42.4cqw, #cfc4c2 44cqw); box-shadow: 0.6cqw 0.8cqw 1cqw ${shade(0.36)}, 3cqw 4cqw 4cqw ${shade(0.3)}, 8cqw 10cqw 9cqw ${shade(0.24)}; }
    .wk-saucer::after { content: ''; position: absolute; inset: 0; border-radius: 50%; background: linear-gradient(135deg, rgb(255 255 255 / 0.75) 14%, transparent 42%, rgb(90 40 50 / 0.2) 88%); }
    .wk-cup { width: 62cqw; height: 62cqw; background: linear-gradient(135deg, #ffffff 20%, #e9e0de 60%, #bdaeac); box-shadow: 1.4cqw 1.8cqw 1.6cqw rgb(70 30 36 / 0.3), 5cqw 6.4cqw 5cqw rgb(70 30 36 / 0.34); }
    .wk-cup::before { content: ''; position: absolute; left: 88%; top: 4%; width: 24%; height: 15%; border-radius: 3.6cqw; background: linear-gradient(150deg, #ffffff, #e4d9d7 60%, #a99a98); box-shadow: inset 0.4cqw 0.5cqw 0.5cqw #ffffff, 2.4cqw 3cqw 2.4cqw rgb(70 30 36 / 0.36); transform: translate(-22%, 60%) rotate(-32deg); transform-origin: 0 50%; z-index: -1; }
    .wk-cup::after { content: ''; position: absolute; inset: 1.5cqw; border-radius: 50%; background: linear-gradient(135deg, #a8989a, #f1eae8 50%, #ffffff); }
    .wk-coffee { width: 54.500cqw; height: 54.500cqw; background: #6d3817; cursor: pointer; }
    .wk-disc { position: absolute; inset: calc(var(--i) * ${(50 / RINGS).toFixed(3)}%); overflow: hidden; border-radius: 50%; transform: rotate(calc(var(--turns, 0) * 1turn)); transition: transform ${TURN}ms calc(var(--late) * ${LAG}ms) cubic-bezier(0.5, 0.02, 0.18, 1), rotate 700ms cubic-bezier(0.3, 0.6, 0.3, 1); }
    .wk-disc svg { position: absolute; left: 50%; top: 50%; width: 54.500cqw; height: 54.500cqw; margin: -27.250cqw 0 0 -27.250cqw; }
    .wk-disc .wk-pic { transition: visibility 0s calc(${Math.round(TURN * 0.36)}ms + var(--late) * ${LAG}ms); visibility: hidden; }
    @media (hover: hover) { .wk-coffee:hover .wk-disc { rotate: calc((${RINGS} - var(--late)) * 2.4deg); } }
    .wk-gloss { width: 54.500cqw; height: 54.500cqw; pointer-events: none; background: radial-gradient(circle, transparent 21cqw, rgb(66 26 8 / 0.42) 26cqw, rgb(40 14 4 / 0.85) 27.250cqw); box-shadow: inset 2cqw 2.4cqw 2.4cqw rgb(40 14 4 / 0.55); }
    .wk-gloss::before { content: ''; position: absolute; left: 12%; top: 15%; width: 34%; height: 30%; background: linear-gradient(#fff 0 0) 0 0 / 46% 46% no-repeat, linear-gradient(#fff 0 0) 100% 0 / 46% 46% no-repeat, linear-gradient(#fff 0 0) 0 100% / 46% 46% no-repeat, linear-gradient(#fff 0 0) 100% 100% / 46% 46% no-repeat; transform: skewY(24deg) rotate(9deg); filter: blur(0.6cqw); opacity: 0.16; border-radius: 1cqw; }

    .wk-spoon { width: 180cqw; height: 180cqw; pointer-events: none; -webkit-mask: radial-gradient(circle, transparent 10cqw, #000 10.4cqw); mask: radial-gradient(circle, transparent 10cqw, #000 10.4cqw); }
    .wk-spoon svg { position: absolute; left: 50%; top: 50%; width: 11.500cqw; height: 60cqw; margin-left: -5.750cqw; overflow: visible; transform-origin: 50% 0; transform: rotate(28deg) translate(-38.500cqw, -13cqw) rotate(5deg); filter: drop-shadow(1.2cqw 1.6cqw 1cqw rgb(60 20 30 / 0.4)); }
    .wk-steam { width: 40cqw; height: 40cqw; pointer-events: none; filter: blur(2.6cqw); }
    .wk-steam i { position: absolute; left: 36%; top: 40%; width: 12%; height: 44%; border-radius: 50%; background: #ffffff; opacity: 0; animation: wk-steam 6s linear infinite; }
    .wk-steam i:nth-child(2) { left: 56%; animation-delay: -2s; }
    .wk-steam i:nth-child(3) { left: 22%; animation-delay: -4s; }
    .wk-next { position: absolute; z-index: 1; inset: 0; border-radius: 50%; cursor: pointer; display: none; }
    ${cast.map((_, i) => `&:has(#wk-cup-${i}:checked) { .wk-coffee { --turns: ${i * 2}; } .wk-disc .wk-pic:nth-child(${i + 2}) { visibility: visible; } .wk-next:nth-of-type(${((i + 1) % cast.length) + 1}) { display: block; } } &:has(#wk-cup-${i}:checked:focus) .wk-spoon svg { animation: wk-stir-${i} ${TURN + 500}ms cubic-bezier(0.45, 0, 0.3, 1); }`).join('\n    ')}
    .wk-coffee:has(:focus-visible) { outline: 3px solid ${p.ink}; outline-offset: 5cqw; }
    @media (max-width: 56rem) {
      min-height: 0; grid-template-columns: minmax(0, 1fr);
      .wk-copy { padding: 4rem clamp(1.25rem, 6vw, 5.5rem) 0; }
      .wk-table { width: min(112%, 44rem); margin: 0 -6% -8%; }
      .wk-sun { left: -10%; top: 20%; }
    }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition-duration: 1ms !important; transition-delay: 0s !important; rotate: none !important; } }`;
  },
  after: `@keyframes wk-steam { 0% { transform: translateY(20%) scaleX(0.7); opacity: 0; } 30% { opacity: 0.42; } 100% { transform: translate(24%, -110%) scaleX(1.9) rotate(16deg); opacity: 0; } }
${[0, 1, 2].map((i) => `@keyframes wk-stir-${i} { 0%, 100% { transform: rotate(28deg) translate(-38.500cqw, -13cqw) rotate(5deg); } 14% { transform: rotate(60deg) translate(0, 4cqw) rotate(0deg); } 84% { transform: rotate(${i === 0 ? -660 : 780}deg) translate(0, 4cqw) rotate(0deg); } }`).join('\n')}`,
  html: ({ art, cast, style }) => {
    const size = (id: string) => { const s = shapeOf(id, style); const w = s > 1 ? 58 : 60 * s; return { w: +w.toFixed(1), h: +(w / s).toFixed(1) }; };
    const pics = cast.map((id, i) => {
      const { w, h } = size(id);
      const [first] = twice(cocoa(art(i)), `wk-foam-${i}`);
      return first.replace(/^<svg/, `<svg x="${+(50 - w / 2).toFixed(1)}" y="${+(50 - h / 2).toFixed(1)}"`).replace(/ width="[^"]*"| height="[^"]*"| style="[^"]*"/g, '').replace(/^<svg/, `<svg width="${w}" height="${h}"`);
    });
    return `
    <section class="wk-cta-maker">
      <i class="wk-sun"></i>
      <div class="wk-copy">
        <h2>Ship it before the coffee goes cold.</h2>
        <p>Connect a repository, pick a branch, and get a link you can send to anyone. No card needed.</p>
        ${actions('Deploy something')}
      </div>
      <div class="wk-table">
        <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
          <g id="wk-milk"><path fill="#8d4d20" d="M50 2c30 0 48 20 48 47S78 98 49 98 2 76 3 48 22 2 50 2z"/><path fill="#c98a4e" d="M52 7c26 1 42 19 41 43S73 94 47 92 6 72 8 46 27 6 52 7z"/><path fill="${FOAM}" d="M53 13c10-2 21 6 28 15s9 21 5 32-13 21-25 25-26 3-35-5-14-20-13-32 8-20 17-26 14-7 23-9z"/><path fill="none" stroke="#dcb684" stroke-width="1.4" stroke-linecap="round" d="M20 38c4-9 12-16 22-19M83 62c-4 9-11 15-21 18M17 58c2 7 6 12 11 16"/></g>
          ${pics.map((svg, i) => `<g id="wk-pic-${i}">${svg}</g>`).join('\n          ')}
          <linearGradient id="wk-steel" x1="0" x2="1"><stop offset="0" stop-color="#7d868c"/><stop offset=".3" stop-color="#f7fafb"/><stop offset=".55" stop-color="#aab4b9"/><stop offset="1" stop-color="#5f686e"/></linearGradient>
        </defs></svg>
        <div class="wk-saucer"></div>
        <div class="wk-cup"></div>
        <div class="wk-coffee">
          ${cast.map((id, i) => `<input class="wk-in" type="radio" name="wk-cup" id="wk-cup-${i}"${i ? '' : ' checked'} aria-label="${nameOf(id)} in the foam">`).join('')}
          ${Array.from({ length: RINGS }, (_, i) => `<div class="wk-disc" style="--i:${i};--late:${RINGS - 1 - i}"><svg viewBox="0 0 100 100" aria-hidden="true">${50 - (i * 50) / RINGS < 36 ? `<path fill="${FOAM}" d="M0 0h100v100H0z"/>` : '<use href="#wk-milk"/>'}${cast.map((_, k) => `<g class="wk-pic"><use href="#wk-pic-${k}"/></g>`).join('')}</svg></div>`).join('')}
          ${cast.map((_, i) => `<label class="wk-next" for="wk-cup-${i}"></label>`).join('')}
        </div>
        <div class="wk-gloss"></div>
        <div class="wk-steam"><i></i><i></i><i></i></div>
        <div class="wk-spoon"><svg viewBox="0 0 90 470" aria-hidden="true"><path fill="url(#wk-steel)" d="M45 6c24 0 36 30 36 62 0 34-14 56-26 62l-3 24 9 290c1 14-6 22-16 22s-17-8-16-22l9-290-3-24C23 124 9 102 9 68 9 36 21 6 45 6z"/><path fill="#5c656b" fill-opacity=".5" d="M45 16c18 0 27 26 27 52 0 28-12 48-27 48S18 96 18 68c0-26 9-52 27-52z"/><path fill="#ffffff" fill-opacity=".75" d="M34 28c-8 10-11 26-9 44 1 10 5 6 5-2 0-16 4-30 10-40 3-6-2-7-6-2zM42 170h4l3 270h-6z"/></svg></div>
      </div>
    </section>`;
  },
});
