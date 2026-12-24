import { add, contrast } from '../kit.ts';
import { base, button, icon, mark, mix, on } from './parts.ts';

/* ── Sign in by clocking in: an oak time clock, morning light on the wall, and the form printed on a time card ── */

const n = (v: number) => +v.toFixed(2);
const image = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
/** Noise pulled long: broad bands under, short pores over. */
const wood = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => n(parseInt(mix(hex, '#200900', 0.72).slice(i, i + 2), 16) / 255));
  const layer = (f: string, octaves: number, seed: number, gain: number, off: number) => image(`<svg xmlns='http://www.w3.org/2000/svg' width='700' height='700'><filter id='w' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='${octaves}' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} ${gain} 0 0 0 ${off}'/></filter><rect width='700' height='700' filter='url(#w)'/></svg>`);
  return `${layer('.6 .02', 2, 12, 2.4, -1.25)}, ${layer('.05 .002', 3, 18, 1.5, -0.56)}`;
};
const BRASS = 'linear-gradient(100deg, #8a6a2c, #f4e2a6 14%, #c39a4a 32%, #f9edc0 47%, #b68c3e 63%, #ecd592 82%, #86662a)';
const at = (turn: number, r: number) => { const a = turn * Math.PI * 2; return `${n(r * Math.sin(a))} ${n(-r * Math.cos(a))}`; };
const TICKS = [0, 1].map((whole) => Array.from({ length: 60 }, (_, i) => (i % 5 === 0) === !!whole ? `M${at(i / 60, 96)}L${at(i / 60, whole ? 87 : 91.5)}` : '').join(''));
/** Two minutes to nine. */
const HOUR = 8 + 58 / 60;
const WEEK: [day: string, time: string, lean: number][] = [['Mon', '08:56', -2], ['Tue', '08:49', 1.5], ['Wed', '08:58', -1], ['Thu', '08:58', 2], ['Fri', '', 0]];

add({
  id: 'signin-clock', kind: 'App screens', fine: true, name: 'Sign-in on a time clock', tags: 'login form account passkey clock punch card wood oak morning light time tactile', height: 860, body: 'geist', fonts: [],
  palette: { bg: '#a5b9c2', ink: '#12222b', accent: '#d63d28', soft: '#c98a4b' },
  css: ({ p, dark }) => {
    const stamp = contrast(p.accent, '#fdf8ea') >= 3 ? p.accent : mix(p.accent, '#14141c', 0.45);
    const shade = mix(p.bg, '#04090c', dark ? 0.8 : 0.7);
    return `${base(p)}${button('var(--accent)', on(p.accent))}
    box-sizing: border-box; isolation: isolate; display: grid; grid-template-columns: minmax(0, 1fr) 30rem; gap: 2rem 4rem; min-height: 53.75rem; padding: 0 calc(var(--side) + 1rem) 0 var(--side); background: radial-gradient(120% 90% at 0% 0%, ${mix(p.bg, '#ffffff', dark ? 0.08 : 0.16)}, transparent 60%), linear-gradient(100deg, transparent 50%, ${mix(p.bg, '#04090c', 0.16)}), var(--bg);
    .wk-light { position: absolute; z-index: -1; left: 4%; top: -16%; width: 47rem; height: 66rem; display: grid; grid-template: repeat(4, 1fr) / repeat(3, 1fr); gap: 1.7rem; transform: skewY(13deg) skewX(-15deg); filter: blur(8px); opacity: ${dark ? 0.13 : 0.72}; pointer-events: none; animation: wk-dawn 2600ms var(--out) backwards; }
    .wk-light b { background: linear-gradient(130deg, #ffe7b0, #fff8e6); }
    .wk-light.wk-over { z-index: 3; opacity: ${dark ? 0.16 : 0.42}; mix-blend-mode: soft-light; }
    .wk-hello { display: grid; grid-template-rows: auto 1fr auto; padding: 2.4rem 0 3rem; }
    .wk-brand { justify-self: start; display: flex; align-items: center; gap: 0.55rem; font-size: 1.0625rem; font-weight: 600; letter-spacing: -0.025em; } .wk-brand svg { width: 1.375rem; }
    .wk-say { align-self: center; } h1 { font-size: clamp(3.5rem, 8.6vw, 7.75rem); line-height: 0.92; } .wk-say p { max-width: 26ch; margin-top: 1.8rem; font-size: 1.3125rem; line-height: 1.4; }
    .wk-hello a { font-weight: 550; } .wk-new a { text-decoration: underline color-mix(in oklab, currentColor 40%, transparent); text-underline-offset: 4px; }
    form { container-type: inline-size; align-self: start; padding-top: 2.6rem; filter: drop-shadow(1.1rem 1.5rem 1.1rem color-mix(in srgb, ${shade} 52%, transparent)); }
    .wk-case { --u: calc(100cqw / 480); position: relative; z-index: 2; height: calc(var(--u) * 312); transition: translate 260ms; }
    .wk-case > * { position: absolute; }
    .wk-wood { inset: 0 calc(var(--u) * 24) calc(var(--u) * 30); border-radius: calc(var(--u) * 216) calc(var(--u) * 216) calc(var(--u) * 6) calc(var(--u) * 6) / calc(var(--u) * 212) calc(var(--u) * 212) calc(var(--u) * 6) calc(var(--u) * 6); background: linear-gradient(transparent 80%, rgb(40 12 0 / 0.5) 87.4%), linear-gradient(100deg, rgb(255 236 200 / 0.34), transparent 34% 62%, rgb(40 12 0 / 0.36)), ${wood(p.soft)}, var(--soft); box-shadow: inset 0 2px 1px rgb(255 238 208 / 0.8), inset 3px 0 2px rgb(255 238 208 / 0.3), inset -4px -3px 5px rgb(40 12 0 / 0.4); }
    .wk-wood::after { content: ''; position: absolute; inset: calc(var(--u) * 11) calc(var(--u) * 11) 0; border-radius: inherit; border-bottom-left-radius: 0; border-bottom-right-radius: 0; box-shadow: inset 2px 3px 2px rgb(40 12 0 / 0.5), inset -1.5px 0 1px rgb(255 238 208 / 0.4), -1px -1px 1px rgb(255 238 208 / 0.45); mask: linear-gradient(#000 70%, transparent); }
    .wk-foot { left: 0; right: 0; bottom: 0; height: calc(var(--u) * 66); border-radius: calc(var(--u) * 8); background: linear-gradient(rgb(255 238 208 / 0.42), transparent 12% 70%, rgb(40 12 0 / 0.4)), ${wood(mix(p.soft, '#5a2400', 0.22))}, ${mix(p.soft, '#5a2400', 0.22)}; background-size: auto, 900px 700px, 900px 700px, auto; box-shadow: inset 0 1.5px 1px rgb(255 238 208 / 0.75); }
    .wk-foot b { position: absolute; left: calc(var(--u) * 26); top: calc(var(--u) * 13); padding: calc(var(--u) * 3) calc(var(--u) * 13); border-radius: 3px; background: ${BRASS}; color: #2e1f06; font-size: calc(var(--u) * 14); font-weight: 600; letter-spacing: -0.01em; line-height: 1.4; text-shadow: 0 1px 0 rgb(255 255 255 / 0.5); box-shadow: 0 1px 2px rgb(40 12 0 / 0.6), inset 0 1px 0 rgb(255 255 255 / 0.7); }
    .wk-lamp { position: absolute; right: calc(var(--u) * 28); top: calc(var(--u) * 14); width: calc(var(--u) * 19); height: calc(var(--u) * 19); border-radius: 50%; background: radial-gradient(circle at 35% 28%, #fff 5%, transparent 24%), radial-gradient(circle at 45% 40%, #c84a33, #5d1207 75%); box-shadow: 0 0 0 calc(var(--u) * 3.5) #cfa757, 0 0 0 calc(var(--u) * 4.5) #7d5c22, 0 2px 5px calc(var(--u) * 4) rgb(40 12 0 / 0.55); transition: box-shadow 900ms; }
    form:has([type=email]:valid):has([type=password]:valid) .wk-lamp { background: radial-gradient(circle at 35% 28%, #fff 5%, transparent 24%), radial-gradient(circle at 45% 40%, #9dffb0, #17a043 75%); box-shadow: 0 0 0 calc(var(--u) * 3.5) #cfa757, 0 0 0 calc(var(--u) * 4.5) #7d5c22, 0 0 calc(var(--u) * 16) calc(var(--u) * 7) rgb(90 255 140 / 0.5); }
    .wk-lip { left: calc(var(--u) * 14); right: calc(var(--u) * 14); bottom: calc(var(--u) * -5); height: calc(var(--u) * 17); border-radius: 3px; background: linear-gradient(rgb(255 255 255 / 0.55), transparent 35%, rgb(60 30 0 / 0.45)), ${BRASS}; box-shadow: 0 1px 1px rgb(40 12 0 / 0.7), 0 calc(var(--u) * 8) calc(var(--u) * 9) rgb(20 10 0 / 0.42); }
    .wk-dial { left: 50%; top: calc(var(--u) * 27); width: calc(var(--u) * 212); height: calc(var(--u) * 212); translate: -50% 0; border-radius: 50%; background: radial-gradient(circle at 42% 34%, #fffef8, #f6efda 72%, #dccfae); box-shadow: inset 0 calc(var(--u) * 5) calc(var(--u) * 9) rgb(60 34 0 / 0.42), 0 0 0 calc(var(--u) * 3) #6e5120, 0 0 0 calc(var(--u) * 11) #d9b666, 0 0 0 calc(var(--u) * 12) #7d5c22, 0 calc(var(--u) * 6) calc(var(--u) * 12) calc(var(--u) * 9) rgb(40 12 0 / 0.55); }
    .wk-dial::before { content: ''; position: absolute; inset: calc(var(--u) * -11); border-radius: 50%; background: conic-gradient(from 40deg, #7d5c22, #fbf0c4 9%, #c79f4e 20%, #8b6829 34%, #f3dfa0 50%, #b48b3f 62%, #6e5120 74%, #ecd38c 90%, #7d5c22); mask: radial-gradient(closest-side, transparent calc(100% - var(--u) * 9), #000 calc(100% - var(--u) * 8.5)); }
    .wk-dial svg { position: absolute; inset: 0; } .wk-dial text { fill: #1b1c20; font: 500 19px Geist, system-ui, sans-serif; text-anchor: middle; letter-spacing: -0.03em; }
    .wk-hands { filter: drop-shadow(1.5px 3px 1.5px rgb(40 20 0 / 0.4)); } .wk-hands g { transform-origin: 0 0; } .wk-h { transform: rotate(${n(HOUR * 30)}deg); animation: wk-round 43200s -${n(HOUR * 3600)}s linear infinite; } .wk-m { transform: rotate(${n((HOUR % 1) * 360)}deg); animation: wk-round 3600s -${n((HOUR % 1) * 3600)}s linear infinite; } .wk-s { transform: rotate(150deg); animation: wk-round 60s -25s steps(60) infinite; }
    .wk-dial::after { content: ''; position: absolute; inset: 0; border-radius: 50%; background: linear-gradient(128deg, rgb(255 255 255 / 0.55) 8%, transparent 36%, transparent 70%, rgb(255 255 255 / 0.2)); }
    /* Whatever is above the brass lip is inside the clock, and out of sight. */
    .wk-slot { margin-top: calc(100cqw / 480 * -4); clip-path: inset(0 -5rem -5rem); }
    .wk-card { box-sizing: border-box; position: relative; width: min(23.75rem, 100% - 1.5rem); margin: 0 auto; top: -3.1rem; margin-bottom: -3.1rem; padding: 4.75rem 1.5rem 1.35rem; border-radius: 0 0 0.6rem 0.6rem; background: linear-gradient(rgb(60 34 0 / 0.3) 3.6rem, transparent 5rem), linear-gradient(100deg, #fffdf5, #f7efda); color: #1d2328; font-size: 0.9375rem; box-shadow: inset 0 -1px 0 rgb(120 90 40 / 0.35); transition: transform 520ms 170ms var(--out); animation: wk-issue 1100ms 250ms var(--out) backwards; }
    form:has(.wk-in:active) .wk-case { translate: 0 3px; transition: translate 60ms 60ms; }
    /* Filled in: the clock takes the card, and letting go feeds it out again with the time on it. Otherwise it is pushed back. */
    @media (prefers-reduced-motion: no-preference) {
      form:not(:has(input:invalid)):has(.wk-in:active) { .wk-card { transform: translateY(-88%); transition: transform 130ms ease-in; animation: none; } .wk-now { opacity: 1; transition: none; } }
      form:has(input:invalid) .wk-card { transition: transform 420ms cubic-bezier(0.2, 1.5, 0.4, 1); }
      form:has(input:invalid):has(.wk-in:active) .wk-card { transform: translateY(-1.6rem); transition: transform 70ms ease-in; }
    }
    form:has(input:invalid):has(.wk-in:active) .wk-lamp { box-shadow: 0 0 0 calc(var(--u) * 3.5) #cfa757, 0 0 0 calc(var(--u) * 4.5) #7d5c22, 0 0 calc(var(--u) * 22) calc(var(--u) * 12) rgb(255 74 38 / 0.85); transition: none; }
    .wk-now { opacity: 0; transition: opacity 0s 99999s; }
    .wk-week { display: grid; grid-template-columns: repeat(5, 1fr); margin: 0 0 1.1rem; padding: 0; list-style: none; box-shadow: 0 0 0 1px rgb(29 35 40 / 0.32); border-radius: 2px; } .wk-week li { display: grid; justify-items: center; gap: 0.1rem; height: 3.4rem; align-content: center; font-size: 0.8125rem; line-height: 1.3; } .wk-week li + li { box-shadow: -1px 0 0 rgb(29 35 40 / 0.32); } .wk-week li:nth-child(4) { background: rgb(29 35 40 / 0.07); }
    .wk-week b { height: 1.25rem; color: ${stamp}; font-size: 1.0625rem; font-weight: 650; letter-spacing: -0.02em; line-height: 1.25rem; font-variant-numeric: tabular-nums; rotate: var(--lean); filter: url(#wk-rub); }
    .wk-card label { display: grid; gap: 0.35rem; margin-bottom: 0.9rem; font-weight: 550; line-height: 1.3; }
    .wk-card input { box-sizing: border-box; width: 100%; height: 2.875rem; padding: 0 0.8rem; border: 0; border-radius: 4px; background: rgb(255 255 255 / 0.75); font-size: 1rem; font-weight: 400; box-shadow: inset 0 0 0 1px rgb(29 35 40 / 0.42), inset 0 2px 3px rgb(29 35 40 / 0.08); transition: box-shadow 160ms; }
    .wk-card input:focus-visible { outline: 0; box-shadow: inset 0 0 0 2px ${stamp}, 0 0 0 4px color-mix(in srgb, ${stamp} 20%, transparent); border-radius: 4px; }
    .wk-card .wk-in { width: 100%; min-height: 3.1rem; margin-top: 0.35rem; border-radius: 6px; font-size: 1.0625rem; box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.35), 0 3px 0 ${mix(p.accent, '#1a0000', 0.4)}, 0 5px 7px rgb(0 0 0 / 0.28); } .wk-card .wk-in:active { transform: translateY(3px); box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.2); }
    .wk-card .wk-in:focus-visible, .wk-more :focus-visible { outline-color: #1d2328; }
    .wk-more { display: flex; justify-content: space-between; align-items: center; margin-top: 1rem; font-size: 0.875rem; font-weight: 500; } .wk-more button { display: flex; align-items: center; gap: 0.4rem; padding: 0.25rem 0; border: 0; background: none; font-weight: inherit; cursor: pointer; } .wk-more svg { width: 1.1rem; } .wk-more > :hover { text-decoration: underline; text-underline-offset: 3px; }
    @media (max-width: 68rem) { grid-template-columns: minmax(0, 1fr) 26rem; gap: 2rem; } @media (max-width: 54rem) { grid-template-columns: minmax(0, 1fr); gap: 0; padding: 0 var(--side) 3rem; .wk-hello { display: contents; } .wk-brand { padding: 1.6rem 0 0; } .wk-say { order: 1; padding: 1.6rem 0 0; } .wk-say p { margin-top: 0.9rem; font-size: 1.125rem; max-width: none; } form { order: 2; box-sizing: border-box; width: 100%; max-width: 27rem; margin: 0 auto; padding-top: 2rem; } .wk-new { order: 3; margin-top: 2rem; text-align: center; } .wk-light { left: -20%; } }`;
  },
  after: '@keyframes wk-round { from { transform: rotate(0); } to { transform: rotate(1turn); } }\n@keyframes wk-issue { from { translate: 0 -88%; } }\n@keyframes wk-dawn { from { opacity: 0; translate: -5rem 2rem; } }',
  html: () => {
    const light = (more = '') => `<div class="wk-light${more}" aria-hidden="true">${'<b></b>'.repeat(12)}</div>`;
    return `
    <section class="wk-signin-clock">
      ${light()}
      <div class="wk-hello">
        <a class="wk-brand" href="#">${mark('summit')}Meridian</a>
        <div class="wk-say"><h1>Good morning</h1><p>Sign in to pick up where you left off.</p></div>
        <p class="wk-new">New here? <a href="#">Ask for a card</a></p>
      </div>
      <form action="#">
        <div class="wk-case" aria-hidden="true">
          <div class="wk-wood"></div>
          <div class="wk-dial">
            <svg viewBox="-106 -106 212 212" fill="none" stroke="#1b1c20"><path stroke-width="1.2" d="${TICKS[0]}"/><path stroke-width="3" d="${TICKS[1]}"/><g stroke="none">${Array.from({ length: 12 }, (_, i) => { const [x, y] = at((i + 1) / 12, 72).split(' ').map(Number); return `<text x="${x}" y="${n(y + 6.7)}">${i + 1}</text>`; }).join('')}</g></svg>
            <svg class="wk-hands" viewBox="-106 -106 212 212"><g class="wk-h"><path fill="#1b1c20" d="M-3.4 14h6.800L2.600-46 0-52-2.600-46z"/></g><g class="wk-m"><path fill="#1b1c20" d="M-2.600 18h5.200L1.800-74 0-82-1.800-74z"/></g><g class="wk-s"><path stroke="#c8321e" stroke-width="1.500" d="M0 24V-84"/><circle r="5" fill="#c8321e"/><circle r="1.500" fill="#f4e2a6"/></g></svg>
          </div>
          <div class="wk-foot"><b>Meridian</b><i class="wk-lamp"></i></div>
          <div class="wk-lip"></div>
        </div>
        <div class="wk-slot"><div class="wk-card">
          <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="wk-rub" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="6"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 5.200" result="n"/><feComposite in="SourceGraphic" in2="n" operator="in"/></filter></svg>
          <ol class="wk-week" aria-label="This week">${WEEK.map(([day, time, lean], i) => `<li>${day}<b style="--lean:${lean}deg"${i === 3 ? ' class="wk-now" aria-hidden="true"' : ''}>${time}</b></li>`).join('')}</ol>
          <label>Work email<input type="email" autocomplete="email" required></label>
          <label>Password<input type="password" autocomplete="current-password" required></label>
          <button class="wk-btn wk-in" type="submit">Clock in</button>
          <div class="wk-more"><button type="button">${icon('key')}Use a passkey</button><a href="#">Forgot password?</a></div>
        </div></div>
      </form>
      ${light(' wk-over')}
    </section>`.replace(/(\.\d)00(?=[^\d])/g, '$1');
  },
});
