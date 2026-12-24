import { add, mix, shapeOf } from '../kit.ts';
import { cols, colsCss } from './parts.ts';

// A name in fat letters, each on its own bedsprings. Push one down, let go, and whoever is on it finds out.

const WORD = [...'makers'];
/** Who sits on which letter. */
const SEATS = [0, 1, 3, 5];
/** Up into the air, down again, and three smaller bounces: how far past "at rest" each one goes, as an easing. */
const leap = (high: number) => {
  const hops = [[0.5, high], [0.24, high * 0.34], [0.15, high * 0.12], [0.11, high * 0.03]];
  const steps: number[] = [0];
  for (const [long, up] of hops) for (let i = 1; i <= Math.round(long * 32); i++) { const t = i / Math.round(long * 32); steps.push(1 + up * 4 * t * (1 - t)); }
  return `linear(${steps.map((v) => +v.toFixed(2)).join(', ')})`;
};
const wobble = `linear(${Array.from({ length: 30 }, (_, i) => { const t = i / 29; return i === 29 ? 1 : +(1 - Math.exp(-4.6 * t) * Math.cos(t * 5 * 2 * Math.PI)).toFixed(3); }).join(', ')})`;
const COIL = Array.from({ length: 5 }, (_, i) => `M8 ${14 + i * 22}C8 ${4 + i * 22} 92 ${4 + i * 22} 92 ${14 + i * 22}S8 ${26 + i * 22} 8 ${36 + i * 22}`).join('');

add({
  id: 'footer-sit', kind: 'Footers', name: 'Letters on springs', tags: 'big logo type characters sitting bold bounce trampoline press', height: 769, fonts: ['bagel'], toy: true,
  palette: { bg: '#ffb4c8', ink: '#2a1030', accent: '#f0442e', soft: '#ffffff' }, style: 'flat', cast: ['cat', 'robot', 'penguin', 'ghost'],
  css: ({ p, cast, style }) => {
    const face = p.accent;
    const deep = mix(face, '#1a0510', 0.42);
    return `${colsCss}
    --q: calc(100vw / 1440); position: relative; display: flex; flex-direction: column; box-sizing: border-box; overflow: hidden; min-height: max(47.5rem, 52.8vw); padding-top: 4rem; background: ${p.bg}; color: ${p.ink};
    .wk-top { position: relative; z-index: 3; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2.5rem; padding: 0 clamp(1.25rem, 6vw, 5.5rem); }
    .wk-top p { max-width: 21ch; font-size: clamp(1.6rem, 2.4vw, 2.1rem); font-weight: 600; line-height: 1.2; letter-spacing: -0.02em; }

    .wk-bed { position: relative; display: grid; grid-template-columns: 1.36fr 1.02fr 1.06fr 1fr 0.86fr 0.96fr; align-items: end; margin-top: auto; padding: calc(var(--q) * 120) calc(var(--q) * 46) calc(var(--q) * 34); }
    .wk-bed::before { content: ''; position: absolute; inset: auto 0 0; height: calc(var(--q) * 62); background: linear-gradient(${mix(p.bg, '#3a1020', 0.34)}, ${mix(p.bg, '#3a1020', 0.5)}); box-shadow: inset 0 calc(var(--q) * 5) 0 ${mix(p.bg, '#ffffff', 0.35)}; }
    button { position: relative; display: block; height: calc(var(--q) * 400); padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation; outline-offset: 0.5rem; }
    .wk-coil { position: absolute; left: 50%; bottom: 0; width: calc(var(--q) * var(--w) * 0.5); height: calc(var(--q) * 122); margin-left: calc(var(--q) * var(--w) * -0.25); transform-origin: 50% 100%; transition: transform 1300ms ${wobble}; }
    .wk-letter { position: absolute; left: 50%; bottom: calc(var(--q) * 150); color: ${mix(face, '#ffffff', 0.1)}; font: 400 calc(var(--q) * 372)/0.62 'Bagel Fat One', sans-serif; text-shadow: ${Array.from({ length: 10 }, (_, i) => `0 calc(var(--q) * ${(i + 1) * 2.4}) 0 ${mix(face, deep, 0.35 + i * 0.06)}`).join(', ')}; transform: translateX(-50%); transform-origin: 50% 100%; transition: transform 1300ms ${wobble}; user-select: none; -webkit-user-select: none; }
    .wk-letter::after { content: attr(data-l); position: absolute; inset: -0.3em 0 0; padding-top: 0.3em; background: linear-gradient(170deg, rgb(255 255 255 / 0.62) 14%, rgb(255 255 255 / 0) 44%); -webkit-background-clip: text; background-clip: text; color: transparent; text-shadow: none; }
    .wk-who { position: absolute; z-index: 2; left: 50%; bottom: calc(var(--q) * var(--up)); width: calc(var(--q) * var(--wide)); transform: translateX(-50%); transform-origin: 50% 100%; transition: transform 1700ms ${leap(5.4)}; pointer-events: none; }
    .wk-who > span { display: block; rotate: 0deg; transition: rotate 860ms cubic-bezier(0.3, 0.2, 0.5, 1); }
    .wk-who svg { display: block; width: 100%; height: auto; }
    ${SEATS.map((seat, i) => { const s = shapeOf(cast[i], style); const w = Math.round(Math.min(176, 190 * s)); return `button:nth-child(${seat + 1}) { --wide: ${w}; }`; }).join(' ')}
    @media (hover: hover) { button:hover .wk-letter { transform: translateX(-50%) translateY(calc(var(--q) * 7)); transition-duration: 500ms; } button:hover .wk-coil { transform: scaleY(0.94); transition-duration: 500ms; } button:hover .wk-who { transform: translateX(-50%) translateY(calc(var(--q) * 7)); transition-duration: 700ms; } }
    button:active .wk-coil { transform: scaleY(0.34); transition: transform 110ms ease-out; }
    button:active .wk-letter { transform: translateX(-50%) translateY(calc(var(--q) * 72)) scale(1.05, 0.88); transition: transform 110ms ease-out; }
    button:active .wk-who { transform: translateX(-50%) translateY(calc(var(--q) * 96)) scale(1.08, 0.88); transition: transform 110ms ease-out; }
    button:active .wk-who > span { rotate: -360deg; transition: none; }
    @media (max-width: 48rem) { min-height: 0; .wk-bed { --q: calc(100vw / 1000); margin-top: 1.5rem; padding-inline: calc(var(--q) * 8); } .wk-letter { font-size: calc(var(--q) * 268); } button { height: calc(var(--q) * 290); } .wk-who { width: calc(var(--q) * var(--wide) * 0.86); bottom: calc(var(--q) * var(--up) * 0.86); } }
    @media (prefers-reduced-motion: reduce) { * { transition-duration: 1ms !important; } .wk-who > span { transition: none !important; } button:active .wk-who > span { rotate: 0deg; } }`;
  },
  html: ({ art }) => `
    <footer class="wk-footer-sit">
      <div class="wk-top">
        <p>Tools for people who would rather be making things.</p>
        <nav class="wk-cols" aria-label="Footer">
          ${cols([['Product', 'Boards', 'Timelines', 'Pricing'], ['Learn', 'Guides', 'Templates', 'Status'], ['Company', 'Jobs', 'Contact', 'Legal']])}
        </nav>
      </div>
      <div class="wk-bed">
        ${WORD.map((l, i) => `<button type="button" aria-label="Push down the letter ${l}" style="--w:${[330, 214, 236, 220, 170, 206][i]};--up:${[292, 294, 360, 296, 292, 300][i]}"><svg class="wk-coil" viewBox="0 0 100 130" preserveAspectRatio="none" fill="none" stroke-linecap="round" aria-hidden="true"><path stroke="#5d666c" stroke-width="13" vector-effect="non-scaling-stroke" d="${COIL}"/><path stroke="#e9eef0" stroke-width="5" vector-effect="non-scaling-stroke" d="${COIL}"/></svg><span class="wk-letter" data-l="${l}" aria-hidden="true">${l}</span>${SEATS.includes(i) ? `<span class="wk-who" aria-hidden="true"><span>${art(SEATS.indexOf(i))}</span></span>` : ''}</button>`).join('\n        ')}
      </div>
    </footer>`,
});
