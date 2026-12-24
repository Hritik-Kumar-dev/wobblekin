import { light } from '../../lib/color.ts';
import { rng } from '../../lib/geometry.ts';
import { actions, add, hiddenInputs, isWide, mix, nav, navCss } from '../kit.ts';
import { pairCss } from './parts.ts';

// Four paper lanterns, one for each part of the day. Light one and the whole street changes to that hour.

const HOURS: { at: string; on: string; hex: string; x: number; drop: number }[] = [
  { at: '7 am', on: 'Dog walks, for anybody already awake.', hex: '#ff9d8a', x: 5.2, drop: 236 },
  { at: 'Noon', on: 'Soup in the square. Bring your own bowl.', hex: '#ffcf4a', x: 21.5, drop: 124 },
  { at: '6 pm', on: 'Book swap. Nobody checks that you finished it.', hex: '#ff7b45', x: 78.5, drop: 124 },
  { at: '11 pm', on: 'Loud guitar, until somebody’s mother calls.', hex: '#63b4d8', x: 94.8, drop: 236 },
];
/** A dark set of colours opens the street at night, a light one at noon. */
const late = (bg: string) => light(bg) < 0.4;
const rib = [-34, -22, -11, 0, 11, 22, 34];

add({
  id: 'hero-horizon', kind: 'Heroes', name: 'Street by lantern light', tags: 'wide full width landscape people centered big day night time sky lantern', height: 940, fonts: ['familjen'], toy: true,
  palette: { bg: '#bfe6fa', ink: '#1a1d3a', accent: '#1a1d3a', soft: '#ffffff' }, style: 'flat', cast: ['hero-town'],
  css: ({ p, cast }) => {
    const wide = isWide(cast[0]);
    const u = (n: number) => `calc(var(--u) * ${n})`;
    const dark = late(p.bg);
    const [day, night] = [dark ? '#bfe6fa' : p.bg, dark ? p.bg : '#0c1742'];
    const skies: [top: string, foot: string][] = [['#ffd0c4', '#fff0d2'], [day, mix(day, '#ffffff', 0.5)], ['#ff8f63', '#ffdb95'], [night, mix(night, '#5b7ad6', 0.42)]];
    const suns: [x: string, y: string, size: number, fill: string][] = [
      ['7%', u(560), 150, 'radial-gradient(circle, #fffbe6 40%, #ffe79a)'], ['50%', u(120), 560, 'radial-gradient(circle, #fffbe4 30%, #fff0b0)'], ['80%', u(480), 300, 'radial-gradient(circle, #fff0a8 10%, #ff9a3c 60%, #ff6b35)'], ['69.5%', u(236), 112, 'radial-gradient(circle at 66% 38%, transparent 0 44%, #fff6d6 46%)'],
    ];
    const hour = (i: number) => `&:has(#wk-hour-${i}:checked)`;
    const pool = (x: number, y: number, r: number) => `radial-gradient(circle ${u(r)} at ${x}% ${y}%, transparent 12%, rgb(0 0 0 / 0.5) 58%, #000)`;
    const shade = [pool(5, 46, 330), pool(22, 62, 300), pool(50, 74, 330), pool(78, 62, 300), pool(95, 46, 330), 'linear-gradient(transparent 12%, #000 46%)'].join(', ');
    return `${navCss}${pairCss(p, '12px')}${hiddenInputs()}
    --u: clamp(0.5px, 100vw / 1440, 1.25px); position: relative; display: flex; flex-direction: column; box-sizing: border-box; min-height: ${u(900)}; color: var(--ink); isolation: isolate; transition: color 500ms;
    ${hour(3)} { --ink: #ffffff; --bg: ${night}; --accent: #ffd75e; .wk-main { color: #1a1d3a; } } ${hour(0)}, ${dark ? `${hour(1)}, ` : ''}${hour(2)} { --ink: #1a1d3a; --bg: #ffe2c4; --accent: #1a1d3a; .wk-main { color: #ffffff; } }
    .wk-btn { border-color: currentColor; } .wk-main { border-color: var(--accent); }
    .wk-sky { position: absolute; inset: 0; z-index: -3; opacity: 0; transition: opacity 1100ms; }
    ${skies.map(([a, b], i) => `.wk-sky:nth-of-type(${i + 1}) { background: linear-gradient(${a}, ${b} 72%); }`).join(' ')}
    ${skies.map((_, i) => `${hour(i)} .wk-sky:nth-of-type(${i + 1})`).join(', ')} { opacity: 1; }
    .wk-stars { position: absolute; inset: 0 0 40%; z-index: -2; width: 100%; height: 60%; opacity: 0; transition: opacity 900ms; } ${hour(3)} .wk-stars { opacity: 1; transition-delay: 300ms; }
    .wk-orb { position: absolute; z-index: -2; left: 0; top: 0; width: 100%; height: 0; transition: transform 1500ms linear; }
    .wk-orb i { position: absolute; left: 0; top: 0; width: ${u(300)}; height: ${u(300)}; margin: ${u(-150)}; border-radius: 50%; opacity: 0; transition: opacity 700ms; }
    ${suns.map(([x, y, size, fill], i) => `.wk-orb i:nth-child(${i + 1}) { left: ${x}; top: calc(${y} + ${u(130)}); background: ${fill}; scale: ${+(size / 300).toFixed(2)}; ${i === 3 ? '' : `box-shadow: 0 0 ${u(110)} ${i === 2 ? 'rgb(255 170 80 / 0.7)' : 'rgb(255 236 160 / 0.8)'};`} transform: translateY(${u(i === 1 ? -200 : 260)}); transition: opacity 600ms, transform 1500ms cubic-bezier(0.2, 0.9, 0.3, 1); } ${hour(i)} .wk-orb i:nth-child(${i + 1}) { opacity: 1; transform: none; }`).join('\n    ')}

    .wk-copy { position: relative; z-index: 3; display: grid; justify-items: center; gap: 1.1rem; padding: ${u(10)} 1.25rem 0; text-align: center; }
    h1 { max-width: 16ch; font: 700 clamp(2.9rem, 5.9vw, 6.8rem)/0.95 'Familjen Grotesk', sans-serif; letter-spacing: -0.045em; }
    .wk-lines { display: grid; font-size: 1.3rem; font-weight: 600; } .wk-lines span { grid-area: 1 / 1; visibility: hidden; }
    ${HOURS.map((_, i) => `${hour(i)} .wk-lines span:nth-child(${i + 1})`).join(', ')} { visibility: visible; }
    .wk-actions { justify-content: center; margin-top: 0.25rem; }

    .wk-string { position: absolute; z-index: 4; inset: 0; pointer-events: none; padding: 0; border: 0; }
    .wk-string label { position: absolute; left: calc(var(--x) * 1%); top: 0; width: ${u(132)}; margin-left: ${u(-66)}; padding-top: ${u(1)}; transform-origin: 50% 0; animation: wk-swing var(--t) ease-in-out infinite alternate; -webkit-tap-highlight-color: transparent; }
    .wk-cord { display: block; width: 2px; height: calc(var(--u) * var(--y)); margin: 0 auto; background: currentColor; opacity: 0.6; }
    .wk-lamp { position: relative; display: block; border-radius: 45%; pointer-events: auto; cursor: pointer; transition: scale 300ms cubic-bezier(0.34, 1.6, 0.6, 1); }
    .wk-lamp svg { overflow: visible; filter: brightness(0.86) saturate(0.85); transition: filter 400ms; }
    .wk-lamp b { position: absolute; inset: 20% 0 26%; display: grid; place-items: center; color: #2a1420; font: 700 max(${u(27)}, 1rem)/1 'Familjen Grotesk', sans-serif; letter-spacing: -0.02em; }
    .wk-lamp::before { content: ''; position: absolute; inset: ${u(-90)}; z-index: -1; border-radius: 50%; background: radial-gradient(closest-side, rgb(255 226 140 / 0.85), rgb(255 200 110 / 0.3) 55%, transparent); opacity: 0; transition: opacity 500ms; }
    .wk-heart { opacity: 0; transition: opacity 400ms; }
    @media (hover: hover) { .wk-string label:hover .wk-lamp { scale: 1.06; } }
    .wk-string label:active .wk-lamp { scale: 0.95; transition-duration: 80ms; }
    .wk-in:checked + label { .wk-lamp svg { filter: brightness(1.08) saturate(1.1); } .wk-lamp::before { opacity: 0.75; } .wk-heart { opacity: 1; } }
    ${hour(3)} .wk-string { .wk-lamp svg { filter: brightness(1.05); } .wk-heart { opacity: 0.8; } .wk-lamp::before { opacity: 0.8; } }

    .wk-town { position: relative; z-index: 1; ${wide ? 'width: max(100%, 56rem); left: 50%; margin-top: calc(var(--u) * -112); translate: -50% 0;' : `display: grid; justify-items: center; margin-top: auto; padding-top: 2.5rem;`} }
    .wk-town > svg { ${wide ? '' : 'width: auto; max-width: 100%; height: 26rem; '}transition: filter 1000ms; will-change: filter; }
    ${hour(0)} .wk-town > svg { filter: sepia(0.16) saturate(0.95) brightness(1.03); } ${hour(2)} .wk-town > svg { filter: sepia(0.34) saturate(1.35) brightness(0.9) hue-rotate(-10deg); }
    .wk-dark { position: absolute; inset: -20% 0 0; z-index: 1; background: #0a1238; mix-blend-mode: multiply; opacity: 0; pointer-events: none; transition: opacity 1000ms; -webkit-mask: ${shade}; -webkit-mask-composite: source-in; mask: ${shade}; mask-composite: intersect; }
    ${hour(3)} .wk-dark { opacity: 0.82; }
    @media (max-width: 64rem) {
      min-height: 0; .wk-copy { gap: 1rem; padding-top: 1rem; } .wk-lines { font-size: 1.1rem; }
      .wk-string { position: relative; inset: auto; display: flex; justify-content: center; gap: 0.4rem; margin-top: 1.25rem; } .wk-string label { position: relative; left: auto; width: 5rem; margin: 0; } .wk-cord { height: calc(0.6rem + var(--y) * 0.06px); } .wk-lamp::before { inset: -1.5rem; } .wk-lamp b { font-size: 1.05rem; }
      .wk-town { margin-top: ${wide ? '-1.5rem' : '0'}; }
    }
    @media (prefers-reduced-motion: reduce) { .wk-string label { animation: none; } .wk-orb i, .wk-sky, .wk-dark { transition-duration: 1ms !important; } }`;
  },
  after: '@keyframes wk-swing { from { rotate: -2.6deg; } to { rotate: 2.6deg; } }',
  html: ({ art, p }) => {
    const start = late(p.bg) ? 3 : 1;
    const rand = rng('stars');
    const stars = Array.from({ length: 70 }, () => `<circle cx="${Math.round(rand() * 1440)}" cy="${Math.round(rand() * 540)}" r="${(0.8 + rand() * 1.7).toFixed(1)}"/>`).join('');
    return `
    <section class="wk-hero-horizon">
      ${HOURS.map(() => '<div class="wk-sky"></div>').join('')}
      <svg class="wk-stars" viewBox="0 0 1440 540" preserveAspectRatio="xMidYMid slice" fill="#ffffff" aria-hidden="true">${stars}</svg>
      <div class="wk-orb" aria-hidden="true">${'<i></i>'.repeat(4)}</div>
      ${nav('Commonplace', ['Groups', 'Events', 'About'], 'Sign in')}
      <div class="wk-copy">
        <h1>Meet the people next door</h1>
        <p class="wk-lines" aria-live="polite">${HOURS.map((h) => `<span>${h.on}</span>`).join('')}</p>
        ${actions('Find your group', 'See what is on')}
      </div>
      <fieldset class="wk-string" aria-label="What time is it?">
        ${HOURS.map((h, i) => `<input class="wk-in" type="radio" name="wk-hour" id="wk-hour-${i}"${i === start ? ' checked' : ''}><label for="wk-hour-${i}" style="--x:${h.x};--y:${h.drop};--t:${[3.1, 2.6, 2.9, 3.4][i]}s"><span class="wk-cord"></span><span class="wk-lamp"><svg viewBox="0 0 132 150" aria-hidden="true"><path d="M46 8h40v10H46z" fill="#3a2430"/><ellipse cx="66" cy="66" rx="62" ry="52" fill="${h.hex}"/><ellipse class="wk-heart" cx="66" cy="70" rx="50" ry="42" fill="url(#wk-flame)"/><g fill="none" stroke="${mix(h.hex, '#5a1a10', 0.3)}" stroke-width="1.800" stroke-opacity=".6">${rib.map((y) => { const w = +(62 * Math.sqrt(1 - (y / 52) ** 2)).toFixed(1); return `<path d="M${66 - w} ${66 + y}q${w} ${9 + Math.abs(y) / 8} ${w * 2} 0"/>`; }).join('')}</g><path d="M22 42q14-22 38-25" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="7" stroke-linecap="round"/><path d="M46 114h40v9H46z" fill="#3a2430"/><path d="M60 123v24M66 123v27M72 123v24" stroke="${mix(h.hex, '#5a1a10', 0.35)}" stroke-width="3" stroke-linecap="round"/>${i ? '' : '<defs><radialGradient id="wk-flame"><stop stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffe89a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient></defs>'}</svg><b>${h.at}</b></span></label>`).join('\n        ')}
      </fieldset>
      <div class="wk-town">${art(0)}<div class="wk-dark"></div></div>
    </section>`;
  },
});
