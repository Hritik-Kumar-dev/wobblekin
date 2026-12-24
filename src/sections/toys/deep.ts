import { light } from '../../lib/color.ts';
import { add, contrast, mix, nameOf, shapeOf } from '../kit.ts';
import type { Palette } from '../kit.ts';
import { cols, colsCss } from './parts.ts';

// The bottom of the page is the bottom of the sea. A submarine hangs in the dark, and its lamp swings to
// whatever you point at.

type Thing = [x: number, y: number, wide: number];
/** Middle and width of everything in the water, on a chart 1440 wide, or 390 on a phone. */
const DESK = { w: 1440, h: 670, sub: [218, 420, 246] as Thing, reach: 1120, all: [[1130, 158, 280], [748, 152, 172], [908, 362, 128], [1236, 520, 200], [590, 590, 138]] as Thing[] };
const PHONE = { w: 390, h: 610, sub: [84, 246, 130] as Thing, reach: 420, all: [[292, 184, 116], [302, 312, 84], [204, 400, 62], [314, 474, 100], [92, 532, 80]] as Thing[] };
const n = (v: number) => +v.toFixed(2);

const water = (p: Palette) => {
  const sea = [p.soft, p.accent, p.bg, p.ink].find((c) => light(c) < 0.5) ?? '#0b4f8a';
  const top = light(sea) < 0.22 ? mix(sea, '#3f86bd', 0.42) : sea;
  const deep = mix(sea, '#00020c', 0.82);
  return { top, deep, floor: mix(sea, '#00020c', 0.9), words: [p.ink, p.bg, p.soft].find((c) => contrast(c, deep) >= 7) ?? '#ffffff' };
};

add({
  id: 'footer-sea', kind: 'Footers', name: 'Lamp in the deep sea', tags: 'ocean waves fish whale blue water submarine dark lamp', height: 980, fonts: ['capra'], toy: true,
  palette: { bg: '#d9f1ff', ink: '#ffffff', accent: '#ffd23f', soft: '#0b5c97' }, style: 'candy', cast: ['whale', 'angler', 'jellyfish', 'octopus', 'crab'],
  css: ({ p, cast, style }) => {
    const { top, deep, floor, words } = water(p);
    const place = ({ w, h, sub: [sx, sy, sw], reach, all }: typeof DESK) => {
      const tall = sw / 1.39;
      const [lx, ly] = [sx + sw * 0.47, sy + tall * 0.21];
      const at = ([x, y, wide]: Thing) => `left: ${n((x / w) * 100)}%; top: ${n((y / h) * 100)}%; width: ${n((wide / w) * 100)}%;`;
      return `.wk-deep { aspect-ratio: ${w} / ${h}; }
    .wk-sub { ${at([sx, sy, sw])} }
    .wk-beam { left: ${n((lx / w) * 100)}%; top: ${n((ly / h) * 100)}%; width: ${n((reach / w) * 100)}%; }
    ${all.map((t, i) => `.wk-thing:nth-of-type(${i + 1}) { ${at([t[0], t[1], Math.min(t[2], t[2] * 1.15 * shapeOf(cast[i], style))])} --to: ${n((Math.atan2(t[1] - ly, t[0] - lx) * 180) / Math.PI)}deg; }`).join('\n    ')}
    ${['checked', 'hover'].map((state) => all.map((t, i) => `.wk-deep:has(.wk-thing:nth-of-type(${i + 1})${state === 'hover' ? ':hover' : ' :checked'}) { --aim: ${n((Math.atan2(t[1] - ly, t[0] - lx) * 180) / Math.PI)}deg; }`).join('\n    ')).join('\n    ')}`;
    };
    return `${colsCss}
    background: var(--bg); color: ${words}; isolation: isolate;
    .wk-waves { width: max(100%, 62rem); height: 7rem; }
    .wk-deep { position: relative; overflow: hidden; margin-top: -1px; background: radial-gradient(90% 60% at 30% -8%, rgb(255 255 255 / 0.3), transparent), linear-gradient(${top}, ${mix(top, deep, 0.62)} 38%, ${deep} 82%); }
    .wk-rays { position: absolute; inset: 0; background: linear-gradient(104deg, transparent 12%, rgb(255 255 255 / 0.13) 13% 17%, transparent 18% 25%, rgb(255 255 255 / 0.1) 26% 34%, transparent 35% 52%, rgb(255 255 255 / 0.09) 53% 56%, transparent 57% 68%, rgb(255 255 255 / 0.08) 69% 76%, transparent 77%); -webkit-mask: linear-gradient(#000, transparent 62%); mask: linear-gradient(#000, transparent 62%); animation: wk-light 9s ease-in-out infinite alternate; }
    .wk-snow { position: absolute; inset: 0; background: radial-gradient(circle, rgb(255 255 255 / 0.5) 0 1px, transparent 2px) 0 0 / 173px 131px, radial-gradient(circle, rgb(255 255 255 / 0.32) 0 1.5px, transparent 2.5px) 60px 40px / 239px 197px; animation: wk-sink 26s linear infinite; }
    h2 { position: absolute; z-index: 2; left: clamp(1.25rem, 6vw, 5.5rem); top: 7%; max-width: 9.5ch; font: 400 clamp(2.6rem, 5.4vw, 5.4rem)/0.98 Caprasimo, serif; letter-spacing: -0.025em; }

    .wk-beam { position: absolute; z-index: 1; aspect-ratio: 4; transform-origin: 0 50%; translate: 0 -50%; rotate: var(--aim); transition: rotate 760ms cubic-bezier(0.3, 1.32, 0.5, 1); pointer-events: none; }
    .wk-beam i { position: absolute; inset: 0; clip-path: polygon(0 47%, 100% 0, 100% 100%, 0 53%); background: linear-gradient(90deg, rgb(255 246 200 / 0.95), rgb(255 246 200 / 0.5) 36%, rgb(255 246 200 / 0.24) 80%, transparent); animation: wk-hum 4s ease-in-out infinite alternate; }
    .wk-beam::before { content: ''; position: absolute; left: -2%; top: 50%; width: 9%; aspect-ratio: 1; translate: -30% -50%; border-radius: 50%; background: radial-gradient(#fffef2 14%, rgb(255 240 170 / 0.8) 26%, transparent 70%); }
    .wk-sub { position: absolute; z-index: 2; translate: -50% -50%; }
    .wk-sub > div { animation: wk-hover 5s ease-in-out infinite alternate; }
    .wk-sub svg { scale: -1 1; }
    .wk-bubbles i { position: absolute; right: 98%; top: 62%; width: 7%; aspect-ratio: 1; border-radius: 50%; border: 2px solid rgb(255 255 255 / 0.6); animation: wk-rise 4s linear infinite; }
    .wk-bubbles i:nth-child(2) { width: 5%; right: 104%; animation-delay: -1.4s; animation-duration: 4.8s; }
    .wk-bubbles i:nth-child(3) { width: 9%; right: 95%; animation-delay: -2.7s; animation-duration: 5.5s; }

    .wk-thing { position: absolute; z-index: 2; translate: -50% -50%; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .wk-thing::before { content: ''; position: absolute; inset: -14%; }
    .wk-thing input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    .wk-thing svg { position: relative; filter: brightness(0.2) saturate(0.7); transition: filter 260ms; pointer-events: none; }
    .wk-thing span { position: absolute; left: 50%; top: calc(100% + 0.35rem); translate: -50% 0; padding: 0.15rem 0.7rem; border-radius: 999px; background: ${deep}; font-size: 0.95rem; font-weight: 600; white-space: nowrap; opacity: 0; transition: opacity 200ms; pointer-events: none; }
    .wk-deep:not(:has(.wk-thing:hover)) .wk-thing:has(:checked), .wk-thing:hover { svg { filter: none; transition-delay: 220ms; } span { opacity: 1; transition-delay: 320ms; } }
    .wk-thing:has(:focus-visible) { outline: 3px solid ${words}; outline-offset: 0.75rem; border-radius: 1rem; }

    .wk-bed { position: absolute; z-index: 1; inset: auto 0 -1px; width: max(100%, 62rem); height: 27%; }
    .wk-weed { transform-box: fill-box; transform-origin: 50% 100%; animation: wk-sway 5s ease-in-out infinite alternate; }
    .wk-weed:nth-of-type(even) { animation-duration: 7s; animation-direction: alternate-reverse; }
    .wk-low { position: relative; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 2rem; padding: 1rem clamp(1.25rem, 6vw, 5.5rem) 2rem; background: ${floor}; }
    ${place(DESK)}
    @media (max-width: 48rem) {
      h2 { top: 3%; max-width: 10ch; font-size: 12vw; }
      ${place(PHONE).replace(/^ {4}/gm, '      ')}
      .wk-thing span { font-size: 0.875rem; }
    }
    @media (prefers-reduced-motion: reduce) { * , *::before { animation: none !important; transition-duration: 1ms !important; } }`;
  },
  after: `@keyframes wk-light { from { transform: translateX(-2%) skewX(-3deg); } to { transform: translateX(2%) skewX(3deg); } }
@keyframes wk-sink { to { background-position: 0 131px, 60px 237px; } }
@keyframes wk-hum { from { transform: rotate(-1.5deg); } to { transform: rotate(1.5deg); } }
@keyframes wk-hover { from { transform: translateY(-3%) rotate(-1.5deg); } to { transform: translateY(4%) rotate(1.5deg); } }
@keyframes wk-rise { from { transform: none; opacity: 0.9; } to { transform: translate(-90%, -1300%); opacity: 0; } }
@keyframes wk-sway { from { transform: skewX(-7deg); } to { transform: skewX(7deg); } }`,
  html: ({ p, art, cast }) => {
    const { top, floor } = water(p);
    const weed = (x: number, h: number, c: string) => `<path class="wk-weed" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round" d="M${x} 200q-26-${h * 0.25} 0-${h * 0.5}t0-${h * 0.5}"/>`;
    const near = mix(floor, top, 0.26);
    return `
    <footer class="wk-footer-sea">
      <svg class="wk-waves" viewBox="0 0 1440 136" preserveAspectRatio="none" aria-hidden="true"><path fill="${mix(p.bg, top, 0.36)}" d="M0 64c120-44 240-44 360 0s240 44 360 0 240-44 360 0 240 44 360 0v72H0z"/><path fill="${mix(p.bg, top, 0.68)}" d="M0 88c120 36 240 36 360 0s240-36 360 0 240 36 360 0 240-36 360 0v48H0z"/><path fill="${mix(top, '#ffffff', 0.1)}" d="M0 110c120-26 240-26 360 0s240 26 360 0 240-26 360 0 240 26 360 0v26H0z"/></svg>
      <div class="wk-deep">
        <i class="wk-rays"></i><i class="wk-snow"></i>
        <h2>You made it to the bottom.</h2>
        <svg class="wk-bed" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true">${weed(60, 150, near)}${weed(104, 104, near)}${weed(1392, 164, near)}${weed(1346, 118, near)}${weed(772, 96, near)}${weed(812, 66, near)}<path fill="${near}" d="M0 128c60-34 130-20 170 14s120 12 190 4 150-22 230 2 190 10 260-8 130-60 210-30 120 26 200 2 120-22 180 4v84H0z"/><path fill="${floor}" d="M0 164c180-34 330 6 520-6s320-26 500 2 300-14 420 4v36H0z"/></svg>
        <div class="wk-beam"><i></i></div>
        <div class="wk-sub" aria-hidden="true"><div>${art('submarine')}</div><div class="wk-bubbles"><i></i><i></i><i></i></div></div>
        ${cast.map((id, i) => `<label class="wk-thing"><input type="radio" name="wk-lamp"${i === 3 ? ' checked' : ''}>${art(i)}<span>${nameOf(id)}, ${Math.round(DESK.all[i][1] * 1.4)} m</span></label>`).join('\n        ')}
      </div>
      <div class="wk-low">
        <nav class="wk-cols" aria-label="Footer">
          ${cols([['Explore', 'Dive sites', 'Courses', 'Gear'], ['Tideline', 'Our crew', 'Reef fund', 'Contact']])}
        </nav>
        <p class="wk-legal">© Tideline Diving. Leave only bubbles.</p>
      </div>
    </footer>`;
  },
});
