import { light } from '../../lib/color.ts';
import { add, hiddenInputs, isWide, mix, on, shapeOf } from '../kit.ts';
import type { Palette } from '../kit.ts';
import { placed, spring } from './parts.ts';

// A long picture on folded card. Shut, it is a short dog. Pull it open and there is room for everybody.

const FOLDS = 12;
const PANEL = 106;
const FULL = FOLDS * PANEL;
const SIZES: [label: string, fold: number][] = [['Just me', 74], ['Six of us', 45], ['Everyone we know', 11]];
/** The card is always pale enough to print on. */
const paperFor = (p: Palette) => (light(p.soft) > 0.7 ? p.soft : '#fff7e6');
/** How tall the card is for a picture of this shape. */
const tallFor = (id: string, style: Parameters<typeof shapeOf>[1]) => (isWide(id) ? Math.round(Math.max(340, Math.min(470, (FULL * 0.95) / shapeOf(id, style) + 46))) : 330);

add({
  id: 'band-wide', kind: 'Features', name: 'Concertina card', tags: 'wide full width divider main middle fold accordion paper long dog team seats price 3d', height: 860, fonts: ['familjen'], toy: true,
  palette: { bg: '#ff8d63', ink: '#2c1020', accent: '#2c1020', soft: '#fff7e6' }, style: 'flat', cast: ['section-long-dog'],
  css: ({ p, cast, style }) => {
    const tall = tallFor(cast[0], style);
    const paper = paperFor(p);
    const u = (n: number) => `calc(var(--u) * ${n})`;
    return `${hiddenInputs()}
    --u: clamp(0.27px, 100vw / 1440, 1.2px); position: relative; padding: clamp(3.25rem, 5vw, 5rem) 0 3.5rem; background: radial-gradient(60% 70% at 50% 62%, ${mix(p.bg, '#ffffff', 0.28)}, transparent), ${p.bg}; color: ${p.ink};
    .wk-copy { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); align-items: end; gap: 1.5rem 4rem; padding: 0 clamp(1.25rem, 6vw, 5.5rem); }
    h2 { max-width: 15ch; font: 700 clamp(2.7rem, 5.6vw, 5.3rem)/0.98 'Familjen Grotesk', sans-serif; letter-spacing: -0.045em; }
    .wk-copy p { max-width: 40ch; font-size: 1.2rem; font-weight: 500; }
    .wk-table { --fold: ${SIZES[1][1]}deg; position: relative; height: ${u(tall + 90)}; margin-top: ${u(40)}; perspective: ${u(1500)}; perspective-origin: 50% -10%; transition: --fold 1300ms ${spring(4.2, 1.35, 30)}; }
    ${SIZES.map(([, a], i) => (i === 1 ? '' : `&:has(#wk-size-${i}:checked) .wk-table { --fold: ${a}deg; }`)).filter(Boolean).join('\n    ')}
    @media (hover: hover) { ${SIZES.map(([, a], i) => `&:has(#wk-size-${i}:checked) .wk-table:hover { --fold: ${a - 5}deg; }`).join(' ')} }
    .wk-card { position: absolute; left: 50%; top: 0; width: 0; height: ${u(tall)}; transform-style: preserve-3d; transform: translateZ(${u(-60)}) rotateX(-7deg); }
    .wk-shade { position: absolute; left: 50%; bottom: ${u(46)}; width: ${u(FULL + 60)}; height: ${u(74)}; margin-left: ${u(-(FULL + 60) / 2)}; border-radius: 50%; background: radial-gradient(closest-side, ${mix(p.bg, '#1a0010', 0.72)}, transparent); opacity: 0.6; transform: scaleX(calc(cos(var(--fold)) * 0.96 + 0.05)); }
    .wk-panel { --odd: 0; position: absolute; left: 0; top: 0; width: calc(${u(PANEL)} + 0.6px); height: 100%; overflow: hidden; background: ${paper}; transform-origin: 0 50%; will-change: transform; backface-visibility: visible;
      transform: translate3d(calc((var(--i) - ${FOLDS / 2}) * var(--u) * ${PANEL} * cos(var(--fold))), 0, calc(var(--odd) * var(--u) * ${PANEL} * sin(var(--fold)))) rotateY(calc((2 * var(--odd) - 1) * var(--fold))); }
    .wk-panel:nth-child(even) { --odd: 1; }
    .wk-panel svg { width: 100%; height: 100%; }
    .wk-panel::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #4a1a30, #6b2c40); opacity: calc(sin(var(--fold)) * 0.12 + 0.01); will-change: opacity; }
    .wk-panel:nth-child(even)::after { opacity: calc(sin(var(--fold)) * 0.44 + 0.05); }
    .wk-foot { position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 1rem 2.25rem; padding: ${u(20)} 1.25rem 0; }
    fieldset { display: flex; flex-wrap: wrap; justify-content: center; padding: 0.35rem; border: 0; border-radius: 99px; background: ${mix(p.bg, p.ink, 0.16)}; }
    fieldset label { padding: 0.75rem 1.4rem; border-radius: 99px; font-weight: 700; white-space: nowrap; cursor: pointer; transition: background-color 200ms, color 200ms; }
    @media (hover: hover) { fieldset label:hover { background: ${mix(p.bg, p.ink, 0.28)}; } }
    .wk-in:checked + label { background: ${p.accent}; color: ${on(p.accent)}; }
    .wk-price { display: flex; align-items: center; gap: 0.75rem; font-size: 1.15rem; font-weight: 600; }
    .wk-price b { display: grid; place-items: center; min-width: 6.2rem; padding: 0.55rem 1rem 0.6rem 1.7rem; clip-path: polygon(1.1rem 0, 100% 0, 100% 100%, 1.1rem 100%, 0 50%); background: ${paper}; color: ${on(paper)}; font: 700 1.7rem/1 'Familjen Grotesk', sans-serif; letter-spacing: -0.03em; }
    .wk-says { display: grid; } .wk-says span { grid-area: 1 / 1; visibility: hidden; }
    ${SIZES.map((_, i) => `&:has(#wk-size-${i}:checked) .wk-says span:nth-child(${i + 1})`).join(', ')} { visibility: visible; }
    @media (max-width: 56rem) { .wk-copy { grid-template-columns: minmax(0, 1fr); } fieldset label { padding: 0.75rem 1rem; } .wk-table { --u: clamp(0.27px, 100vw / 1400, 1px); } }
    @media (max-width: 40rem) {
      .wk-table { --u: calc(100vw / 900); --fold: 66deg; } &:has(#wk-size-0:checked) .wk-table { --fold: 79deg; } &:has(#wk-size-2:checked) .wk-table { --fold: 50deg; }
      fieldset label { padding: 0.75rem 0.7rem; font-size: 0.95rem; }
    }
    @media (prefers-reduced-motion: reduce) { .wk-table { transition: none; } }`;
  },
  after: "@property --fold { syntax: '<angle>'; inherits: true; initial-value: 45deg; }",
  html: ({ p, art, cast, style }) => {
    const tall = tallFor(cast[0], style);
    const s = shapeOf(cast[0], style);
    const [wide, paper] = [FULL * 0.95, paperFor(p)];
    const many = FOLDS / 2;
    const size = Math.min(250, (PANEL * 2 - 14) / s);
    const picture = isWide(cast[0])
      ? placed(art(0), (FULL - wide) / 2, tall - 30 - wide / s, wide, wide / s)
      : `${placed(art(0), PANEL - (size * s) / 2, tall - 34 - size, size * s, size).replace('<svg ', '<svg id="wk-doll" ')}${Array.from({ length: many - 1 }, (_, i) => `<use href="#wk-doll" x="${PANEL * 2 * (i + 1)}"/>`).join('')}`;
    return `
    <section class="wk-band-wide">
      <div class="wk-copy">
        <h2>There is room for everyone on this one</h2>
        <p>One plan covers the whole team. Add as many people as you like and the price stays where it is.</p>
      </div>
      <div class="wk-table">
        <div class="wk-shade"></div>
        <div class="wk-card">
          ${Array.from({ length: FOLDS }, (_, i) => `<div class="wk-panel" style="--i:${i}"><svg viewBox="${i * PANEL} 0 ${PANEL} ${tall}" preserveAspectRatio="none" aria-hidden="true">${i ? '' : `<defs><g id="wk-long"><path d="M0 0h${FULL}v${tall}H0z" fill="${mix(paper, p.bg, 0.16)}"/><path d="M0 ${tall - 62}q${FULL / 4}-34 ${FULL / 2} 0t${FULL / 2} 0v62H0z" fill="${mix(paper, p.bg, 0.42)}"/>${picture}</g></defs>`}<use href="#wk-long"/></svg></div>`).join('\n          ')}
        </div>
      </div>
      <div class="wk-foot">
        <fieldset aria-label="How many of you are there?">${SIZES.map(([l], i) => `<input class="wk-in" type="radio" name="wk-size" id="wk-size-${i}"${i === 1 ? ' checked' : ''}><label for="wk-size-${i}">${l}</label>`).join('')}</fieldset>
        <p class="wk-price"><b>$12</b><span class="wk-says"><span>a month.</span><span>a month. Still.</span><span>a month. We counted twice.</span></span></p>
      </div>
    </section>`;
  },
});
