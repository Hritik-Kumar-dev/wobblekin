import { add, btnCss, isWide, mix, on, shapeOf } from '../kit.ts';
import { spring, vivid } from './parts.ts';

// A seat by the window. Write a real address on the boarding pass and the whole row takes off.

const [GAP, W, H, TOP] = [320, 250, 370, 34];
const ROW = TOP + H + 30;
const SEATS = [-3, -2, -1, 0, 1, 2, 3];
const mid = (k: number) => 1200 + k * GAP;
const puff = (x: number, y: number, s: number) => `M${x} ${y}a${26 * s} ${26 * s} 0 0 1 ${10 * s}-${50 * s} ${40 * s} ${40 * s} 0 0 1 ${74 * s}-${14 * s} ${32 * s} ${32 * s} 0 0 1 ${54 * s} ${20 * s} ${24 * s} ${24 * s} 0 0 1 ${2 * s} ${44 * s}z`;
const bank = (seed: number, y: number, size: number) => Array.from({ length: 11 }, (_, i) => { const r = size * (0.7 + ((i * seed) % 7) / 10); return `M${i * 240 - r} ${y}a${r} ${r * 0.72} 0 0 1 ${r * 2} 0z`; }).join('');
const bars = Array.from({ length: 26 }, (_, i) => `M${i * 6 + ((i * 5) % 3)} 0v46`);

add({
  id: 'cta-horizon', kind: 'Calls to action', name: 'Window seat', tags: 'coming soon waitlist newsletter email wide launch plane aeroplane window ticket boarding pass', height: 906, fonts: ['jost'], body: 'jost', toy: true,
  palette: { bg: '#e8ecea', ink: '#2a1a14', accent: '#e4492b', soft: '#ffffff' }, style: 'flat', cast: ['hero-launch'],
  css: ({ p, cast, style, dark }) => {
    const u = (n: number) => `calc(var(--u) * ${n})`;
    const wide = isWide(cast[0]);
    const s = shapeOf(cast[0], style);
    const up = '&:has([type="email"]:valid)';
    const bright = vivid(p.accent) > 0.3 ? p.accent : '#e4492b';
    const [one, two, three] = [bright, mix(bright, '#ffc93a', 0.52), '#ffc93a'];
    return `${btnCss('10px')}
    --u: clamp(0.8px, 100vw / 1440, 1.3px); background: linear-gradient(${mix(p.bg, dark ? '#ffffff' : '#000000', 0.07)}, ${p.bg} 30%); font-weight: 500;
    .wk-bin { position: relative; height: ${u(66)}; background: linear-gradient(${mix(p.bg, '#ffffff', dark ? 0.12 : 0.75)}, ${mix(p.bg, '#000000', dark ? 0.2 : 0.04)} 74%, ${mix(p.bg, '#000000', dark ? 0.4 : 0.2)}); box-shadow: 0 ${u(12)} ${u(18)} rgb(20 20 30 / 0.16); }
    .wk-bin::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, transparent 0 ${u(478)}, rgb(20 20 30 / 0.24) ${u(478)} ${u(480)}); background-position: 50% 0; }
    .wk-sign { position: absolute; left: 50%; bottom: ${u(-13)}; display: flex; gap: ${u(12)}; padding: ${u(8)} ${u(18)}; border-radius: ${u(12)}; background: #1d1b22; translate: -50% 0; } .wk-sign svg { width: ${u(26)}; height: ${u(26)}; color: #ffb52e; transition: color 200ms 3400ms, opacity 200ms 3400ms; }
    ${up} .wk-sign svg { color: #ffffff; opacity: 0.22; }
    h2 { padding: ${u(40)} 1.25rem 0; font: 600 clamp(2.9rem, 6vw, 6.2rem)/1 'Jost', sans-serif; letter-spacing: -0.045em; text-align: center; }

    .wk-row { position: relative; left: 50%; width: ${u(2400)}; height: ${u(ROW)}; margin-left: ${u(-1200)}; }
    .wk-out { position: absolute; inset: ${u(TOP - 8)} 0 ${u(ROW - TOP - H - 8)}; overflow: hidden; background: linear-gradient(#3f9be6, #a8dcf8 62%, #fdeccb); }
    .wk-out::before { content: ''; position: absolute; inset: 0; background: linear-gradient(#1c4fae, #5fb0ee 60%, #ffd9b0); opacity: 0; transition: opacity 2400ms 900ms; } ${up} .wk-out::before { opacity: 1; }
    .wk-ground, .wk-haze, .wk-bank, .wk-wing { position: absolute; left: 0; width: 100%; }
    .wk-ground { inset: 0; transform-origin: 50% 100%; transition: transform 2600ms cubic-bezier(0.2, 0.7, 0.3, 1); } ${up} .wk-ground { transform: translateY(150%) rotate(-7deg) scale(0.8); transition: transform 3000ms 500ms cubic-bezier(0.6, 0, 0.7, 0.6); }
    .wk-land { position: absolute; inset: auto 0 0; height: 100%; }
    .wk-star { position: absolute; ${wide ? `left: ${u(1200 - 430)}; bottom: ${u(-26)}; width: ${u(860)};` : `left: ${u(1200 - Math.min(210, 268 * s) / 2)}; bottom: ${u(46)}; width: ${u(Math.min(210, 268 * s))}; transform-origin: 50% 100%;`} }
    .wk-haze { inset: 0; } .wk-haze path { fill: #ffffff; } .wk-haze svg { position: absolute; inset: 0; width: 100%; height: 100%; animation: wk-drift 60s linear infinite; }
    .wk-bank { bottom: 0; height: 74%; transform: translateY(110%); transition: transform 1600ms cubic-bezier(0.5, 0, 0.9, 0.6); } ${up} .wk-bank { transform: none; transition: transform 2600ms 1900ms cubic-bezier(0.2, 0.7, 0.3, 1); }
    .wk-bank svg { position: absolute; inset: 0 auto 0 0; width: 200%; height: 100%; } ${up} .wk-bank svg { animation: wk-pass 26s linear infinite; } ${up} .wk-bank svg + svg { animation-duration: 15s; }
    .wk-rush { position: absolute; inset: 0; opacity: 0; } ${up} .wk-rush { animation: wk-rush 1900ms 1300ms linear both; }
    .wk-wing { inset: 0; transform-origin: 74% 100%; transition: transform 1800ms cubic-bezier(0.3, 0, 0.3, 1); } ${up} .wk-wing { transform: rotate(-3deg) translateY(${u(-10)}); transition: transform 2600ms 400ms cubic-bezier(0.3, 0, 0.3, 1); }
    .wk-wing > svg { position: absolute; inset: 0; width: 100%; height: 100%; } ${up} .wk-wing .wk-star { animation: wk-hold 420ms 700ms ease-in-out 8 alternate; }

    .wk-blind { position: absolute; top: ${u(TOP)}; left: calc(${u(1200 - W / 2)} + var(--k) * ${u(GAP)}); width: ${u(W)}; height: ${u(H)}; overflow: hidden; border-radius: ${u(112)}; }
    .wk-blind input { position: absolute; opacity: 0; }
    .wk-blind span { position: absolute; inset: 0; background: linear-gradient(90deg, rgb(20 20 40 / 0.16), transparent 20% 80%, rgb(20 20 40 / 0.16)), repeating-linear-gradient(${mix(p.bg, '#ffffff', dark ? 0.16 : 0.8)} 0 ${u(13)}, ${mix(p.bg, '#000000', 0.12)} ${u(14)} ${u(15)}); transform: translateY(-91%); transition: transform 460ms cubic-bezier(0.3, 1.2, 0.5, 1); cursor: pointer; box-shadow: 0 ${u(6)} ${u(12)} rgb(10 20 60 / 0.35); }
    .wk-blind span::after { content: ''; position: absolute; left: 50%; bottom: ${u(12)}; width: ${u(76)}; height: ${u(15)}; border-radius: 99px; background: linear-gradient(${mix(p.bg, '#000000', 0.34)}, ${mix(p.bg, '#ffffff', 0.5)}); translate: -50% 0; }
    @media (hover: hover) { .wk-blind:hover span { transform: translateY(-80%); } .wk-blind:hover :checked + span { transform: translateY(-10%); } }
    .wk-blind :checked + span { transform: none; } .wk-blind :focus-visible + span { box-shadow: inset 0 0 0 5px var(--accent); }
    .wk-wall { position: absolute; inset: 0; pointer-events: none; }
    ${up} .wk-shake { animation: wk-rumble 110ms 300ms linear 16 alternate; }

    .wk-low { position: relative; padding: ${u(26)} 1.25rem ${u(58)}; }
    .wk-low::before { content: ''; position: absolute; inset: ${u(74)} 0 auto; height: ${u(96)}; background: linear-gradient(${one} 0 32%, transparent 32% 36%, ${two} 36% 66%, transparent 66% 70%, ${three} 70%); }
    .wk-chair { position: absolute; bottom: ${u(-44)}; width: ${u(290)}; } .wk-chair:nth-of-type(1) { left: calc(50% - ${u(690)}); } .wk-chair:nth-of-type(2) { right: calc(50% - ${u(690)}); }
    form { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1fr) 15.5rem; width: min(100%, 53rem); margin: 0 auto; color: #2a1a14; filter: drop-shadow(0 0.4rem 0.3rem rgb(40 20 10 / 0.2)) drop-shadow(0 1.4rem 1.6rem rgb(40 20 10 / 0.28)); }
    .wk-half { position: relative; display: grid; gap: 0.9rem; padding: 0 1.6rem 1.4rem; background: #fffdf8; border-radius: 1rem 0 0 1rem; -webkit-mask: radial-gradient(circle 0.7rem at 100% 0, transparent 97%, #000) 0 0 / 100% 51% no-repeat, radial-gradient(circle 0.7rem at 100% 100%, transparent 97%, #000) 0 100% / 100% 51% no-repeat; mask: radial-gradient(circle 0.7rem at 100% 0, transparent 97%, #000) 0 0 / 100% 51% no-repeat, radial-gradient(circle 0.7rem at 100% 100%, transparent 97%, #000) 0 100% / 100% 51% no-repeat; }
    .wk-half b.wk-strip { display: flex; align-items: center; justify-content: space-between; margin: 0 -1.6rem; padding: 0.55rem 1.6rem; background: ${one}; color: ${on(one)}; font-size: 1.15rem; font-weight: 600; } .wk-strip svg { width: 1.7rem; transition: translate 1400ms cubic-bezier(0.6, 0, 0.9, 0.6), rotate 500ms; } ${up} .wk-half .wk-strip svg { translate: 16rem -7rem; rotate: -18deg; }
    .wk-half p { max-width: 62ch; font-size: 1.12rem; line-height: 1.4; }
    .wk-line { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 1.6rem; align-items: end; } .wk-line label, .wk-line div { display: grid; font-size: 0.95rem; line-height: 1.3; } .wk-line strong { font-size: 1.7rem; font-weight: 600; line-height: 1.25; }
    input[type="email"] { width: 100%; min-width: 0; height: 2.9rem; padding: 0; border: 0; border-bottom: 2px solid #2a1a14; border-radius: 0; background: transparent; color: #2a1a14; font: 600 1.35rem/1 'Jost', sans-serif; } input[type="email"]::placeholder { color: #85776f; font-weight: 400; } input[type="email"]:focus { outline: 0; border-color: ${one}; box-shadow: 0 2px 0 ${one}; }
    .wk-stub { justify-content: stretch; align-content: space-between; padding: 1.2rem 1.4rem 1.4rem; border-radius: 0 1rem 1rem 0; border-left: 3px dotted #cfc4b8; transform-origin: 0 0; transition: transform 700ms ${spring(4, 1.8, 22)}; -webkit-mask: radial-gradient(circle 0.7rem at 0 0, transparent 97%, #000) 0 0 / 100% 51% no-repeat, radial-gradient(circle 0.7rem at 0 100%, transparent 97%, #000) 0 100% / 100% 51% no-repeat; mask: radial-gradient(circle 0.7rem at 0 0, transparent 97%, #000) 0 0 / 100% 51% no-repeat, radial-gradient(circle 0.7rem at 0 100%, transparent 97%, #000) 0 100% / 100% 51% no-repeat; }
    ${up} .wk-stub { transform: translateX(0.6rem) rotate(4.5deg); }
    .wk-btn { min-height: 3.4rem; padding: 0 1rem; background: ${one}; border-color: ${one}; color: ${on(one)}; } @media (hover: hover) { .wk-btn:hover { background: ${mix(one, '#000000', 0.12)}; } }
    @media (max-width: 64rem) { .wk-chair { display: none; } }
    @media (max-width: 44rem) { form { grid-template-columns: minmax(0, 1fr); } .wk-half { border-radius: 1rem 1rem 0 0; -webkit-mask: none; mask: none; } .wk-stub { grid-template-columns: auto minmax(0, 1fr); align-items: center; border-radius: 0 0 1rem 1rem; border: 0; border-top: 3px dotted #cfc4b8; } .wk-stub > svg { width: 5.5rem; } ${up} .wk-stub { transform: translateY(0.5rem) rotate(2deg); } .wk-line { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0.8rem 1.1rem; } .wk-line label { grid-column: 1 / -1; } }
    @media (prefers-reduced-motion: reduce) { *, *::before { animation: none !important; } .wk-ground, .wk-bank, .wk-wing, .wk-out::before { transition-duration: 1ms !important; transition-delay: 0s !important; } }`;
  },
  after: `@keyframes wk-drift { to { transform: translateX(-20%); } }
@keyframes wk-pass { to { transform: translateX(-50%); } }
@keyframes wk-rush { 0% { opacity: 0; transform: translateX(30%); } 25%, 75% { opacity: 1; } 100% { opacity: 0; transform: translateX(-60%); } }
@keyframes wk-hold { from { transform: skewX(-3deg); } to { transform: skewX(-9deg); } }
@keyframes wk-rumble { from { translate: 0 -1.4px; } to { translate: 1px 1.6px; } }`,
  html: ({ art, p, cast, dark }) => {
    const wide = isWide(cast[0]);
    const rect = (k: number, grow: number, extra: string) => `<rect x="${mid(k) - W / 2 - grow}" y="${TOP - grow}" width="${W + grow * 2}" height="${H + grow * 2}" rx="${112 + grow}" ${extra}/>`;
    const [rim, dim] = [mix(p.bg, '#ffffff', dark ? 0.2 : 0.8), mix(p.bg, '#000000', dark ? 0.35 : 0.2)];
    const chair = `<svg class="wk-chair" viewBox="0 0 290 250" aria-hidden="true"><path d="M24 250C10 130 22 34 60 18 100 4 190 4 230 18c38 16 50 112 36 232z" fill="${mix(p.accent, '#5a2410', 0.42)}"/><path d="M40 250C28 140 38 48 70 34c36-12 114-12 150 0 32 14 42 106 30 216z" fill="${mix(p.accent, '#ffb03a', 0.3)}"/><path d="M62 30c44-16 122-16 166 0l8 84q-91 18-182 0z" fill="#fffdf8"/><path d="M54 114q91 18 182 0" fill="none" stroke="#d9cfc2" stroke-width="3" stroke-dasharray="6 5"/></svg>`;
    return `
    <section class="wk-cta-horizon">
      <div class="wk-shake">
        <div class="wk-bin"><div class="wk-sign" aria-hidden="true"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"><path d="M3 17l7-3M23 17l-7-3"/><rect x="9" y="11" width="8" height="7" rx="1.500"/><circle cx="13" cy="5" r="2.500"/></svg><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"><rect x="8" y="3" width="10" height="20" rx="2.500"/><path d="M4 4l18 18"/></svg></div></div>
        <h2>We take off in March</h2>
        <div class="wk-row">
          <div class="wk-out">
            <div class="wk-haze"><svg viewBox="0 0 2400 348" preserveAspectRatio="none" aria-hidden="true"><path d="${[[180, 120, 0.9], [640, 90, 0.7], [1010, 130, 1], [1420, 84, 0.8], [1770, 128, 1.1], [2180, 100, 0.8]].map(([x, y, k]) => puff(x, y, k)).join('')}" fill-opacity=".85"/></svg></div>
            <div class="wk-ground">
              <svg class="wk-land" viewBox="0 0 2400 348" preserveAspectRatio="none" aria-hidden="true"><path d="M0 270Q300 214 640 262T1300 250 1900 262 2400 240V348H0z" fill="#8fd08a"/><path d="M0 306Q500 282 1100 304T2400 292V348H0z" fill="#6dbb74"/>${wide ? '' : '<path d="M0 326h2400v22H0z" fill="#5b6470"/><path d="M0 336h2400" stroke="#fff" stroke-width="4" stroke-dasharray="60 44"/><path d="M880 262v-92h22v92zM868 176l8-34h30l8 34z" fill="#fffdf8"/><path d="M872 170l6-22h26l6 22z" fill="#3f7fb5"/>'}</svg>
              ${wide ? `<div class="wk-star">${art(0)}</div>` : ''}
            </div>
            <div class="wk-bank" aria-hidden="true"><svg viewBox="0 0 4800 258" preserveAspectRatio="none"><path d="${bank(5, 258, 150)}" fill="#cfe6fa"/><path d="${bank(5, 258, 150)}" transform="translate(2400 0)" fill="#cfe6fa"/></svg><svg viewBox="0 0 4800 258" preserveAspectRatio="none"><path d="${bank(3, 278, 124)}" fill="#ffffff"/><path d="${bank(3, 278, 124)}" transform="translate(2400 0)" fill="#ffffff"/></svg></div>
            ${wide ? '' : `<div class="wk-wing"><svg viewBox="0 0 2400 348" preserveAspectRatio="none" aria-hidden="true"><path d="M760 330L1700 268l120-96 26 3-66 110L1560 348H720z" fill="#f2f5f7"/><path d="M760 330L1700 268l80 17-220 63H720z" fill="#c4ced6"/><path d="M1700 268l120-96 26 3-66 110z" fill="${vivid(p.accent) > 0.3 ? p.accent : '#e4492b'}"/><path d="M900 336l560-32M1240 346l-12-26M1420 330l-10-22" stroke="#93a1ac" stroke-width="3"/></svg><div class="wk-star">${art(0)}</div></div>`}
            <svg class="wk-rush" viewBox="0 0 2400 348" preserveAspectRatio="none" aria-hidden="true"><g fill="#ffffff" fill-opacity=".9">${[[100, 60, 520], [500, 190, 640], [980, 110, 560], [1300, 260, 700], [1760, 40, 520], [1980, 180, 460], [240, 300, 480]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="13"/>`).join('')}</g></svg>
          </div>
          ${SEATS.slice(1, 6).map((k) => `<label class="wk-blind" style="--k:${k}"><input type="checkbox" aria-label="Pull the blind of window ${k + 3}"><span></span></label>`).join('\n          ')}
          <svg class="wk-wall" viewBox="0 0 2400 ${ROW}" aria-hidden="true"><defs><mask id="wk-holes"><path d="M0 0h2400v${ROW}H0z" fill="#fff"/>${SEATS.map((k) => rect(k, 0, 'fill="#000"')).join('')}</mask><linearGradient id="wk-bezel" x2="0" y2="1"><stop stop-color="${dim}"/><stop offset=".5" stop-color="${mix(rim, dim, 0.4)}"/><stop offset="1" stop-color="${rim}"/></linearGradient></defs>
            <g mask="url(#wk-holes)"><path d="M0 0h2400v${ROW}H0z" fill="${p.bg}"/>${SEATS.map((k) => rect(k, 25, `fill="${rim}"`) + rect(k, 18, 'fill="url(#wk-bezel)"')).join('')}</g>${SEATS.map((k) => rect(k, 1, `fill="none" stroke="#141a2c" stroke-opacity=".45" stroke-width="5"`)).join('')}<path d="${SEATS.map((k) => `M${mid(k) + GAP / 2} 0v${ROW}`).join('')}" stroke="${dim}" stroke-width="2.500"/><path d="${SEATS.map((k) => `M${mid(k) + GAP / 2 + 3} 0v${ROW}`).join('')}" stroke="${rim}" stroke-width="2"/></svg>
        </div>
      </div>
      <div class="wk-low">
        ${chair}${chair}
        <form action="#">
          <div class="wk-half">
            <b class="wk-strip">Boarding pass<svg viewBox="0 0 34 30" fill="currentColor" aria-hidden="true"><path d="M2 13l7 3h7L9 2h5l11 14h6a3 3 0 0 1 0 6H13L4 20z"/></svg></b>
            <p>Leave your email and you will hear from us once, on launch day.</p>
            <div class="wk-line"><label>Passenger<input type="email" name="email" placeholder="you@example.com" autocomplete="email" required></label><div>Leaves<strong>March</strong></div><div>Seat<strong>14A</strong></div></div>
          </div>
          <div class="wk-half wk-stub"><svg viewBox="0 0 160 46" preserveAspectRatio="none" stroke="#2a1a14" aria-hidden="true">${[1.5, 3, 4.5].map((w, k) => `<path d="${bars.filter((_, i) => (i * 7) % 3 === k).join('')}" stroke-width="${w}"/>`).join('')}</svg><button class="wk-btn">Keep me posted</button></div>
        </form>
      </div>
    </section>`;
  },
});
