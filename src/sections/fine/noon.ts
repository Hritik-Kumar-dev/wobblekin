import { add, contrast } from '../kit.ts';
import { base, image, mark, mix } from './parts.ts';
import { light } from '../../lib/color.ts';

/* ── A stone floor with a line of brass across it, as in the old churches that told noon by a spot of sun. The spot is the dot on the i, until a link wants it ── */

/** Grains of another colour in the stone. */
const grains = (hex: string, seed: number, size: number, cut: number) => {
  const [r, g, b] = [1, 3, 5].map((i) => +(parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(2));
  return image(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='${size}' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 14 0 0 ${-14 * cut}'/></filter><rect width='480' height='480' filter='url(#g)'/></svg>`);
};
/** Veins in marble: thin dark lines where the noise crosses its middle. */
const veins = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => +(parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(2));
  return image(`<svg xmlns='http://www.w3.org/2000/svg' width='1500' height='560'><filter id='v' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='turbulence' baseFrequency='.004 .011' numOctaves='5' seed='31' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} -7 0 0 0 .8'/></filter><rect width='1500' height='560' filter='url(#v)'/></svg>`);
};
const BRASS = '#8a6424, #f3d68c 22%, #c8973f 42%, #ffe9b0 55%, #a87a2e 74%, #6e4c18';
const END: [title: string, links: string[]][] = [
  ['Product', ['Timeline', 'Reports', 'Guest access', 'Pricing']], ['Company', ['About', 'Careers', 'Press']], ['Help', ['Guides', 'Service status', 'Contact']],
];

add({
  id: 'footer-noon', kind: 'Footers', fine: true, name: 'Name dotted by the sun', tags: 'wordmark big type stone marble terrazzo floor brass inlay sunlight hover links light', height: 840, body: 'geist', fonts: [],
  palette: { bg: '#4a1b25', ink: '#fbeedd', accent: '#ffc766', soft: '#eadccb' },
  css: ({ p, dark }) => {
    const floor = dark ? p.bg : mix(p.bg, '#2a1408', 0.12);
    // sunlight is never dark, and the name is always in another stone than the floor
    const sun = light(p.accent) > 0.6 ? p.accent : '#ffc766', stone = contrast(p.soft, floor) >= 3 ? p.soft : p.ink;
    return `${base(p)}
    --glow: ${sun}; --em: clamp(4.4rem, 23.1vw, 20.8rem); --dot: calc(50% - 0.0415 * var(--em)); --high: calc(100% - 0.895 * var(--em) - 3.6rem); --sun: calc(0.35 * var(--em));
    display: grid; grid-template-rows: auto 1fr auto; min-height: 52.5rem; isolation: isolate;
    background: linear-gradient(rgb(255 255 255 / 0.05), transparent 30%, rgb(0 0 0 / 0.34)), ${grains(mix(floor, '#ffc9b4', dark ? 0.3 : 0.5), 23, 0.3, 0.7)}, ${grains(mix(floor, '#ffd9c4', dark ? 0.13 : 0.35), 4, 0.17, 0.61)}, ${grains(mix(floor, '#0a0204', dark ? 0.26 : 0.12), 9, 0.2, 0.6)}, repeating-conic-gradient(rgb(0 0 0 / 0.1) 0 25%, rgb(255 255 255 / 0.025) 0 50%) var(--dot) 0 / 44rem 36rem, ${floor};
    /* Joints between the slabs. */
    &::before { content: ''; position: absolute; z-index: -1; inset: 0; background: linear-gradient(90deg, rgb(0 0 0 / 0.5) 0 1.5px, rgb(255 255 255 / 0.1) 1.5px 2.5px, transparent 2.5px) calc(var(--dot) + 11rem) 0 / 22rem 100%, linear-gradient(rgb(0 0 0 / 0.5) 0 1.5px, rgb(255 255 255 / 0.1) 1.5px 2.5px, transparent 2.5px) 0 0 / 100% 18rem; }
    .wk-brass { position: absolute; z-index: -1; left: var(--dot); top: 0; bottom: 0; width: 5px; margin-left: -2.5px; background: linear-gradient(90deg, ${BRASS}); box-shadow: 0 0 0 1px rgb(0 0 0 / 0.55), 1.5px 0 0 1px rgb(255 255 255 / 0.12); }
    .wk-brass::before { content: ''; position: absolute; left: -7px; right: -7px; top: 0; bottom: calc(1.05 * var(--em) + 3.6rem); background: repeating-linear-gradient(#d9ab55 0 2px, transparent 2px 1.5rem); }
    .wk-ends { position: relative; z-index: 2; display: grid; grid-template-columns: minmax(0, 1fr) repeat(3, auto); gap: 2.5rem clamp(2.5rem, 6vw, 6rem); padding: 4.6rem var(--side) 0; font-size: 1rem; }
    .wk-ends > p { display: grid; align-content: start; justify-items: start; gap: 1rem; max-width: 21ch; font-size: 1.375rem; font-weight: 500; line-height: 1.28; letter-spacing: -0.03em; } .wk-ends > p svg { width: 2rem; }
    .wk-ends nav { display: grid; align-content: start; justify-items: start; gap: 0.15rem; } .wk-ends b { margin-bottom: 0.35rem; font-weight: 600; letter-spacing: -0.02em; }
    .wk-ends nav a { margin-left: -0.95rem; padding: 0.42rem 0.95rem; border-radius: 99rem; line-height: 1.3; transition: color 260ms; } .wk-ends nav a:focus-visible { outline-offset: 0; }
    /* Letters of pale marble let into the floor, with a strip of brass round each. */
    .wk-name { position: relative; grid-row: 3; height: calc(0.985 * var(--em)); margin-bottom: 3.6rem; font-size: var(--em); font-weight: 600; letter-spacing: -0.055em; line-height: 1; text-align: center; white-space: nowrap; }
    .wk-name span { position: absolute; left: 50%; top: 0; translate: -50%; color: transparent; }
    .wk-name .wk-edge { -webkit-text-stroke: max(4px, 0.021em) #bf9142; color: #bf9142; filter: drop-shadow(0 1px 0 rgb(255 255 255 / 0.2)) drop-shadow(0 -1.5px 1px rgb(0 0 0 / 0.75)); }
    .wk-name .wk-stone { -webkit-background-clip: text; background-clip: text; background-image: linear-gradient(178deg, rgb(255 255 255 / 0.3), transparent 30%, rgb(40 10 0 / 0.26)), ${veins(mix(stone, light(stone) > 0.5 ? '#6b4a40' : '#ffe2b0', 0.6))}, linear-gradient(${stone}, ${stone}); }
    .wk-name em { font-style: normal; background: linear-gradient(#fff3cc, #d9a94f 34%, #a97a30); -webkit-background-clip: text; background-clip: text; }
    .wk-ring, .wk-sun { position: absolute; left: var(--dot); top: var(--high); width: var(--sun); height: var(--sun); translate: -50% -50%; border-radius: 50%; }
    .wk-ring { background: ${mix(floor, '#000000', 0.3)}; box-shadow: 0 0 0 max(2px, 0.009 * var(--em)) #c8973f, 0 -1.5px 1px max(2px, 0.009 * var(--em)) rgb(0 0 0 / 0.7), inset 0 2px 5px rgb(0 0 0 / 0.6); }
    .wk-sun { z-index: 1; pointer-events: none; background: ${grains('#e9b877', 23, 0.3, 0.7)}, radial-gradient(closest-side, #fffaf0 40%, #fff0cf 74%, ${mix(sun, '#fff3d6', 0.35)}); box-shadow: 0 0 calc(0.05 * var(--em)) color-mix(in srgb, var(--glow) 90%, transparent), 0 0 calc(0.24 * var(--em)) color-mix(in srgb, var(--glow) 45%, transparent); transition: left 900ms var(--walk), top 900ms var(--walk), width 700ms var(--walk), height 700ms var(--walk); --walk: cubic-bezier(0.6, 0, 0.15, 1); animation: wk-dawn 2400ms 300ms cubic-bezier(0.3, 0, 0.1, 1) backwards, wk-cloud 19s 9s ease-in-out infinite; }
    /* The ray through the dust, from the window high up on the right. */
    .wk-sun::before { content: ''; position: absolute; left: 6%; right: 6%; bottom: 50%; height: 70rem; transform-origin: 50% 100%; transform: skewX(-31deg); background: linear-gradient(0deg, color-mix(in srgb, var(--glow) 24%, transparent), color-mix(in srgb, var(--glow) 9%, transparent) 38%, transparent 85%); filter: blur(9px); mix-blend-mode: screen; mask: linear-gradient(90deg, transparent, #000 22% 78%, transparent); }
    @supports (left: anchor(--wk-lit center)) {
      .wk-ends nav a:hover, .wk-ends nav a:focus-visible { anchor-name: --wk-lit; color: #2b0d12; transition-delay: 260ms; }
      .wk-sun { left: anchor(--wk-lit center, var(--dot)); top: anchor(--wk-lit center, var(--high)); width: anchor-size(--wk-lit width, var(--sun)); height: anchor-size(--wk-lit height, var(--sun)); }
    }
    @supports not (left: anchor(--wk-lit center)) { .wk-ends nav a:hover { text-decoration: underline; text-underline-offset: 4px; } }
    .wk-last { position: absolute; z-index: 2; inset: auto var(--side) 1.4rem; display: flex; justify-content: space-between; gap: 1rem; font-size: 0.9375rem; }
    @media (max-width: 60rem) { min-height: 0; .wk-ends { grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 2.2rem 1rem; padding: 3.5rem var(--side) 7rem; } .wk-ends > p { grid-column: 1 / -1; } .wk-brass { top: auto; height: calc(1.7 * var(--em) + 3.6rem); } }`;
  },
  after: `@keyframes wk-dawn { from { opacity: 0; translate: 16rem -30rem; } 30% { opacity: 1; } }
@keyframes wk-cloud { 0%, 12%, 100% { opacity: 1; } 5%, 8% { opacity: 0.66; } }`,
  html: () => `
    <footer class="wk-footer-noon">
      <div class="wk-brass"></div>
      <div class="wk-ends">
        <p>${mark('noon')}Plans that keep up with the people making them.</p>
        ${END.map(([title, links]) => `<nav aria-label="${title}"><b>${title}</b>${links.map((l) => `<a href="#">${l}</a>`).join('')}</nav>`).join('')}
      </div>
      <div class="wk-name" role="img" aria-label="Meridian"><span class="wk-edge" aria-hidden="true">mer\u0131dian</span><span class="wk-stone" aria-hidden="true">mer\u0131dian</span><span aria-hidden="true">mer<em>\u0131</em>dian</span></div>
      <div class="wk-ring"></div>
      <div class="wk-sun"></div>
      <div class="wk-last"><span>© 2026 Meridian</span><span>Made in Trondheim</span></div>
    </footer>`,
});
