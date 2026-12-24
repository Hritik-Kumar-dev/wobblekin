import { add } from '../kit.ts';
import { base, grain, hairs, mark, mix, on } from './parts.ts';

/* ── A letter in an electric typewriter: a metal ball hops up and prints every character of the address as it is typed ── */

/** Four rings of letters round the ball. The first one of the second ring looks at you. */
const RINGS: [tilt: number, letters: string][] = [[39, 'gwertzuiopasdfghjklyxc'], [13, '@vbnm0123456789.-_+ABC'], [-13, 'DEFGHIJKLMNOPQRSTUVWXY'], [-39, 'Z?!&,;:/()%aeinorstlud']];
const TURN = 360 / 22;
const CHROME = '#5b666b, #f7f9f9 16%, #ffffff 26%, #b4bfc3 38%, #4d585e 53%, #232b2f 59%, #7b878d 73%, #dfe5e7 88%, #66727a';

add({
  id: 'cta-typeball', kind: 'Calls to action', fine: true, name: 'Email typed by a type ball', tags: 'email signup newsletter typewriter selectric golf ball type letter paper form tactile', height: 892, body: 'geist', fonts: ['courier'],
  palette: { bg: '#f1f3ef', ink: '#1b1c22', accent: '#ff5535', soft: '#17a9a3' },
  css: ({ p, dark }) => `${base(p)}
    --deep: ${mix(p.soft, '#04121a', 0.5)};
    background: linear-gradient(100deg, rgb(255 255 255 / ${dark ? 0.06 : 0.7}), transparent 45%), var(--bg);
    &::before { content: ''; position: absolute; inset: 0; ${grain(0.14)} }
    form { container-type: inline-size; position: relative; }
    /* One machine, one size of type. A line is 25 characters, or a few more. */
    .wk-press { --in: max(1.25rem, 5.5cqw, (100cqw - 78rem) / 2); --type: min(4.3rem, (100cqw - 2 * var(--in)) / 15.2); --ball: max(3.2 * var(--type), 8.5rem); }
    .wk-sheet { position: relative; padding: calc(var(--type) * 0.8 + 0.6rem) var(--in) calc(var(--ball) * 0.85); font: 400 var(--type) / 1.38 'Courier Prime', 'Courier New', monospace; letter-spacing: 0; -webkit-text-stroke: 0.014em currentColor; }
    .wk-sheet::after { content: ''; position: absolute; inset: auto 0 0; height: 13rem; background: linear-gradient(transparent, rgb(10 16 20 / 0.05) 45%, rgb(10 16 20 / 0.36)); pointer-events: none; }
    h2 { font: inherit; letter-spacing: 0; line-height: inherit; text-wrap: nowrap; } .wk-sheet p, label { display: block; white-space: nowrap; }
    h2, .wk-sheet p, label, .wk-line input { filter: url(#wk-ink); }
    .wk-line { position: relative; z-index: 1; display: inline-flex; max-width: 100%; height: 1.38em; vertical-align: top; }
    .wk-line input { field-sizing: content; min-width: 1ch; max-width: 100%; height: 100%; padding: 0; border: 0; outline: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: 0; caret-color: var(--accent); -webkit-text-stroke: inherit; animation: wk-print 1500ms 700ms steps(15) backwards; } .wk-line input::placeholder { color: inherit; opacity: 0.5; }
    /* This box is exactly as wide as what has been typed, so its width counts the characters. */
    .wk-count { position: absolute; inset: 0; container-type: inline-size; pointer-events: none; }
    .wk-head { --n: tan(atan2(100cqw, 1ch)); --hop: calc(sin(var(--n) * 180deg) * sin(var(--n) * 180deg)); --spin: calc(var(--n) * 147deg); --lean: calc(sin(var(--n) * 2.3rad) * 22deg); position: absolute; top: 100%; left: 0; width: 0; height: 0; translate: calc((var(--n) + 0.05) * 1ch); transition: --n 130ms linear; animation: wk-ride 1500ms 700ms linear backwards; }
    /* From the hint back to the first letter there is no typing, only a run home. */
    @container (max-width: 1.5ch) { .wk-head { --hop: 0; transition: --n 420ms cubic-bezier(0.4, 0, 0.2, 1); } }
    .wk-head > * { position: absolute; }
    .wk-ball { left: calc(var(--ball) / -2); top: calc(var(--ball) * 0.05); width: var(--ball); height: var(--ball); border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 36% 24%, #ffffff, rgb(255 255 255 / 0) 34%), radial-gradient(120% 90% at 50% 8%, #e9eef0, #aeb9be 34%, #5c676d 55%, #2d363b 68%, #7e8a90 86%, #d5dcdf); translate: 0 calc(var(--hop) * var(--ball) * -0.42); scale: calc(1 - var(--hop) * 0.07); box-shadow: 0 0 0 1px rgb(10 16 20 / 0.55); }
    .wk-ball i { --f: calc(var(--r) * 1deg + var(--lean)); }
    .wk-ball b { --t: calc(var(--a) * 1deg + var(--spin)); position: absolute; left: 50%; top: 50%; color: #f3f6f7; font: 400 calc(var(--ball) * 0.148) / 1 'Courier Prime', monospace; font-style: normal; -webkit-text-stroke: 0.045em #f3f6f7; text-shadow: 0 0.05em 0.02em #1c2327, 0 0.09em 0.09em rgb(10 16 20 / 0.7), 0 -0.03em 0 #ffffff; translate: calc(-50% + sin(var(--t)) * cos(var(--f)) * var(--ball) * 0.495) calc(-50% - sin(var(--f)) * var(--ball) * 0.495); scale: calc(cos(var(--t)) * -1) cos(var(--f)); opacity: clamp(0, cos(var(--t)) * 7, 1); }
    ${Array.from({ length: 22 }, (_, k) => `.wk-ball b:nth-child(${k + 1}) { --a: ${+(k * TURN).toFixed(1)}; }`).join(' ')}
    .wk-ball::after { content: ''; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 37% 25%, rgb(255 255 255 / 0.55), transparent 26%), radial-gradient(circle at 44% 38%, transparent 42%, rgb(8 14 18 / 0.34) 60%, rgb(8 14 18 / 0.82) 71%); box-shadow: inset 0 calc(var(--ball) * -0.02) calc(var(--ball) * 0.04) rgb(255 255 255 / 0.35); }
    .wk-shade { left: calc(var(--ball) * -0.42); top: calc(var(--ball) * 0.16); width: var(--ball); height: calc(var(--ball) * 0.95); border-radius: 50%; background: rgb(10 16 20 / 0.42); filter: blur(calc(var(--ball) * 0.07)); translate: 0 calc(var(--hop) * var(--ball) * -0.4); opacity: calc(1 - var(--hop) * 0.2); }
    .wk-ribbon { left: calc(var(--ball) * -1.02); top: calc(var(--ball) * 0.1); width: calc(var(--ball) * 2.04); overflow: visible; translate: 0 calc(var(--hop) * var(--ball) * -0.24); }
    .wk-post { left: calc(var(--ball) * -0.13); top: calc(var(--ball) * 0.8); width: calc(var(--ball) * 0.26); height: calc(var(--ball) * 0.5); background: linear-gradient(90deg, #14191c, #59656b 30%, #aab5ba 42%, #39444a 62%, #0f1416); }
    .wk-cart { left: calc(var(--ball) * -0.62); top: calc(var(--ball) * 1.12); width: calc(var(--ball) * 1.24); height: calc(var(--ball) * 0.5); border-radius: calc(var(--ball) * 0.05); background: ${hairs(500, 160, '.003 .74', 0.13)}, linear-gradient(#7d898f, #465157 10%, #262e32 45%, #14191c); box-shadow: inset 0 1.5px 0 rgb(255 255 255 / 0.6), 0 0.5rem 1rem rgb(0 0 0 / 0.6); }
    .wk-cart::after { content: ''; position: absolute; left: 50%; top: calc(var(--ball) * 0.05); width: 0.9rem; height: calc(var(--ball) * 0.07 + 0.5rem); translate: -50%; background: var(--accent); clip-path: polygon(0 0, 100% 0, 50% 100%); }
    /* The opening the ball rides along: two rails, and a screw that turns with every step. */
    .wk-well { position: relative; height: calc(var(--ball) * 0.4 + 2.4rem); background: linear-gradient(#0a0f12, #1b2327 60%, #0d1214); box-shadow: 0 -2px 0 #dfe5e7, 0 -3px 0 rgb(10 16 20 / 0.6), 0 -0.7rem 1rem -0.2rem rgb(10 16 20 / 0.5), inset 0 1.1rem 1.1rem -0.4rem #000; }
    .wk-well i { position: absolute; left: 0; right: 0; height: 1rem; background: linear-gradient(${CHROME}); box-shadow: 0 0.4rem 0.5rem rgb(0 0 0 / 0.7); } .wk-well i:first-child { top: 22%; }
    .wk-well i:last-child { top: 54%; height: 1.15rem; background: linear-gradient(rgb(0 0 0 / 0.55), transparent 30% 62%, rgb(0 0 0 / 0.72)), repeating-linear-gradient(104deg, #2c363b 0 3px, #dfe6e8 5px 6px, #6d797f 9px); }
    .wk-deck { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; min-height: 9.6rem; margin-top: -1.2rem; padding: 2rem var(--in) 1.4rem; color: ${on(p.soft, '#0c1a1c')}; background: linear-gradient(rgb(255 255 255 / 0.65), rgb(255 255 255 / 0.12) 7%, transparent 22%, transparent 62%, rgb(0 20 26 / 0.34)), radial-gradient(60% 120% at 24% 0%, rgb(255 255 255 / 0.3), transparent 70%), var(--soft); box-shadow: 0 -1px 0 rgb(0 20 26 / 0.45), 0 -0.8rem 1.4rem rgb(0 0 0 / 0.55); }
    .wk-scale { position: absolute; left: var(--in); right: 0; top: 0.55rem; height: 0.55rem; opacity: 0.62; background: repeating-linear-gradient(90deg, currentColor 0 1.5px, transparent 1.5px calc(var(--type) * 3)) 0 0 / 100% 100%, repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px calc(var(--type) * 0.6)) 0 0 / 100% 55% no-repeat; }
    .wk-badge { display: flex; align-items: center; gap: 0.6rem; font-size: 1.375rem; font-weight: 600; letter-spacing: -0.035em; } .wk-badge svg { width: 1.6rem; }
    .wk-key { position: relative; min-width: min(19rem, 58cqw); height: 5.2rem; padding: 0 1.6rem 0.5rem; border: 0; border-radius: 0.9rem; background: linear-gradient(rgb(255 255 255 / 0.3), transparent 40%), ${mix(p.accent, '#2a0500', 0.22)}; color: ${on(p.accent)}; font-size: 1.375rem; font-weight: 600; letter-spacing: -0.03em; cursor: pointer; isolation: isolate; box-shadow: 0 0 0 0.35rem rgb(0 20 26 / 0.62), 0 0 0 calc(0.35rem + 1.5px) rgb(255 255 255 / 0.4), 0 0.5rem 0 0.1rem ${mix(p.accent, '#1a0300', 0.55)}, 0 1rem 1.2rem 0.2rem rgb(0 0 0 / 0.5); transition: translate 110ms, box-shadow 110ms; }
    .wk-key::before { content: ''; position: absolute; z-index: -1; inset: 0.3rem 0.7rem 0.95rem; border-radius: 0.6rem; background: linear-gradient(${mix(p.accent, '#2a0500', 0.12)}, var(--accent) 45%, ${mix(p.accent, '#ffffff', 0.3)}); box-shadow: inset 0 2px 3px rgb(60 6 0 / 0.35), 0 1px 0 rgb(255 255 255 / 0.4); }
    .wk-key:active { translate: 0 0.4rem; box-shadow: 0 0 0 0.35rem rgb(0 20 26 / 0.62), 0 0 0 calc(0.35rem + 1.5px) rgb(255 255 255 / 0.4), 0 0.1rem 0 0.1rem ${mix(p.accent, '#1a0300', 0.55)}, 0 0.3rem 0.5rem 0.1rem rgb(0 0 0 / 0.5); }
    .wk-key:focus-visible { outline-color: currentColor; outline-offset: -0.75rem; }
    @media (max-width: 34rem) { .wk-deck { flex-direction: column-reverse; align-items: stretch; gap: 1.1rem; padding: 2.4rem calc(var(--in) + 0.4rem) 1.5rem; } .wk-key { width: 100%; min-width: 0; } .wk-badge { justify-content: center; font-size: 1.125rem; } }
    /* Sent: the sheet moves up a line and the ball runs home. */
    form:has(input:valid):has(.wk-key:active) { .wk-head { --n: 0; --hop: 0; transition-duration: 620ms; transition-timing-function: cubic-bezier(0.5, 0, 0.2, 1); } h2, .wk-sheet p, label, .wk-line input { translate: 0 -1.38em; transition: translate 160ms 120ms; } }`,
  after: `@property --n { syntax: '<number>'; inherits: true; initial-value: 0; }
@property --type { syntax: '<length>'; inherits: true; initial-value: 69px; }
@property --ball { syntax: '<length>'; inherits: true; initial-value: 220px; }
@keyframes wk-print { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@keyframes wk-ride { from { --n: 0; } }`,
  html: () => `
    <section class="wk-cta-typeball">
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="wk-ink" x="-2%" y="-10%" width="104%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".2" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".022 .06" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 .52" result="a"/><feComposite in="d" in2="a" operator="in"/></filter></svg>
      <form action="#"><div class="wk-press">
        <div class="wk-sheet">
          <h2>Start before Monday does.</h2>
          <p>Ten minutes, and no card.</p>
          <label for="wk-type-mail">Your work email, please:</label>
          <div class="wk-line">
            <input id="wk-type-mail" type="email" name="email" placeholder="you@company.com" autocomplete="email" autocapitalize="off" spellcheck="false" required>
            <div class="wk-count" aria-hidden="true"><div class="wk-head">
              <div class="wk-shade"></div>
              <svg class="wk-ribbon" viewBox="0 0 204 40" fill="none"><path d="M8 8q94-13 188 0v13q-94-13-188 0z" fill="#15171b"/><path d="M8 14.500q94-13 188 0V21q-94-13-188 0z" fill="#8f1d14"/><path d="M8 9.500q94-13 188 0" stroke="#fff" stroke-opacity=".35"/><path d="M4 3.500a3 3 0 0 1 6 0V38H4zM194 3.500a3 3 0 0 1 6 0V38h-6z" fill="#4d585e"/><path d="M5 3.500a2 2 0 0 1 3.600 0V38H5zM195 3.500a2 2 0 0 1 3.600 0V38H195z" fill="#c3cdd1"/><path d="M5.700 4h1.200v34H5.700zM195.700 4h1.200v34h-1.200z" fill="#fff"/></svg>
              <div class="wk-post"></div><div class="wk-cart"></div>
              <div class="wk-ball">${RINGS.map(([r, letters]) => `<i style="--r:${r}">${[...letters].map((c) => `<b>${c === '&' ? '&amp;' : c}</b>`).join('')}</i>`).join('')}</div>
            </div></div>
          </div>
        </div>
        <div>
          <div class="wk-well" aria-hidden="true"><i></i><i></i></div>
          <div class="wk-deck"><div class="wk-scale" aria-hidden="true"></div><span class="wk-badge">${mark('noon')}Meridian</span><button class="wk-key" type="submit">Get started</button></div>
        </div>
      </div></form>
    </section>`,
});
