import { rng } from '../../lib/geometry.ts';
import { add } from '../kit.ts';
import { CITIES, LAND } from './globe.ts';
import { base, grain, inked, mix, on } from './parts.ts';

/* ── A control room: a radar, a pen on moving paper, lamps and switches. The red button breaks something ── */

const n = (v: number) => +v.toFixed(1);
const image = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const screw = (turn: number) => image(`<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22'><radialGradient id='a' cx='.36' cy='.28' r='.8'><stop stop-color='#fbfcfb'/><stop offset='.55' stop-color='#b3bab7'/><stop offset='1' stop-color='#68706d'/></radialGradient><circle cx='11' cy='12.2' r='9.6' fill='#000' fill-opacity='.32'/><circle cx='11' cy='11' r='9' fill='url(#a)'/><g transform='rotate(${turn} 11 11)'><path d='M3.4 11h15.2' stroke='#2c3330' stroke-width='2.4'/><path d='M3.4 12.7h15.2' stroke='#fff' stroke-opacity='.6' stroke-width='.8'/></g></svg>`);

/* The recorder. One point a second, 40 pixels apart. The pen's keyframes are the same numbers as the line it draws. */
const LAP = 32;
const STEP = 40;
const random = rng('response');
const CALM = Array.from({ length: LAP }, (_, i) => 88 + 13 * Math.sin((i / LAP) * Math.PI * 6) + 9 * Math.sin((i / LAP) * Math.PI * 14 + 1) + random() * 11);
const BROKEN = CALM.map((v, i) => [v, v, 128, 262, 304, 291, 300, 286, 296, 289, 273, 176, 104][i] ?? v);
const y = (ms: number) => n(194 - ms * 0.56);
const trace = (line: number[]) => `M${Array.from({ length: LAP * 2 + 1 }, (_, i) => `${(i - LAP) * STEP} ${y(line[i % LAP])}`).join('L')}`;
const pen = (name: string, line: number[]) => `@keyframes ${name} { ${Array.from({ length: LAP + 1 }, (_, i) => `${n((i / LAP) * 1000) / 10}% { translate: 0 ${y(line[i % LAP])}px; }`).join(' ')} }`;

/* The radar. A city lights up as the beam goes over it, so its delay is its bearing. */
const TURN = 7;
const PLACES: [name: string, at: readonly [number, number], side?: number][] = [['London', CITIES.london, 1], ['New York', CITIES.newyork, 1], ['São Paulo', CITIES.saopaulo, 1], ['Lagos', CITIES.lagos], ['Reykjavik', CITIES.reykjavik], ['Bogotá', CITIES.bogota, 1], ['Denver', CITIES.denver, 1]];
const bearing = ([x, up]: readonly [number, number]) => ((Math.atan2(x - 300, 300 - up) / Math.PI / 2 + 1) % 1).toFixed(3);
const RING = `${Array.from({ length: 72 }, (_, i) => `M${n(251 * Math.sin((i * Math.PI) / 36))} ${n(-251 * Math.cos((i * Math.PI) / 36))}L${n((i % 6 ? 258 : 264) * Math.sin((i * Math.PI) / 36))} ${n(-(i % 6 ? 258 : 264) * Math.cos((i * Math.PI) / 36))}`).join('')}`;

const PEOPLE: [name: string, role: string, then: string][] = [['Dina Varga', 'On call, database', 'No answer'], ['Tomás Oyelaran', 'Backup, database', 'No answer'], ['Ines Lindqvist', 'Lead, platform', 'On it']];
const RULES: [name: string, isOn: boolean][] = [['Hold until 08:00', true], ['Group repeats', true], ['Mute in deploys', false]];
const plate = (title: string, about: string) => `<header class="wk-plate"><h3>${title}</h3><p>${about}</p></header>`;

add({
  id: 'features-control', kind: 'Features', fine: true, name: 'Control room with an alarm button', tags: 'monitoring dashboard radar chart recorder switch toggle on call alert incident developer instruments', height: 1010, body: 'geist', fonts: [],
  palette: { bg: '#8fc3aa', ink: '#0d2119', accent: '#e63b27', soft: '#1c211f' },
  css: ({ p, dark }) => {
    const glow = '#86ffc0';
    const broken = '&:has(#wk-alarm:checked)';
    return `${base(p)}
    overflow: hidden; padding: 5.75rem var(--side) 5.5rem; background: linear-gradient(172deg, rgb(255 255 255 / ${dark ? 0.09 : 0.3}), transparent 34%, rgb(0 0 0 / 0.1)), var(--bg);
    &::before { content: ''; position: absolute; inset: 0; ${grain(0.55)} }
    &::after { content: ''; position: absolute; inset: 1.35rem; pointer-events: none; background: ${screw(24)} 0 0, ${screw(-38)} 100% 0, ${screw(71)} 0 100%, ${screw(8)} 100% 100%; background-repeat: no-repeat; }
    > * { position: relative; }
    .wk-head { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2rem 4rem; align-items: center; padding-bottom: 3.5rem; margin-bottom: 3.25rem; }
    .wk-head::after { content: ''; position: absolute; left: -50rem; right: -50rem; bottom: -1.6rem; height: 3.2rem; background: linear-gradient(rgb(0 0 0 / 0.42) 50%, rgb(255 255 255 / 0.5) 0) 0 50% / 100% 3px no-repeat; pointer-events: none; }
    h2 { max-width: 12ch; font-size: clamp(2.6rem, 5.4vw, 4.875rem); }
    .wk-head p { max-width: 34rem; margin-top: 1.4rem; font-size: 1.1875rem; line-height: 1.45; text-wrap: pretty; }
    .wk-seen:focus-visible { outline: none; }
    .wk-stop { display: grid; justify-items: center; gap: 0.9rem; cursor: pointer; user-select: none; }
    .wk-stop i { position: relative; width: 11.5rem; height: 11.5rem; border-radius: 50%; background: repeating-conic-gradient(from 8deg, #1a1c1b 0 15deg, #f7c62f 0 30deg); box-shadow: 0 1px 0 rgb(255 255 255 / 0.5), 0 0.3rem 0.6rem rgb(0 0 0 / 0.35); }
    .wk-stop i::before { content: ''; position: absolute; inset: 0.95rem; border-radius: 50%; background: radial-gradient(circle, #0d0f0e 62%, #4a504d 66%, #b9c0bd 69%, #6f7673); }
    .wk-stop i::after { content: ''; position: absolute; inset: 1.7rem; border-radius: 50%; background: radial-gradient(46% 32% at 38% 20%, rgb(255 255 255 / 0.75), transparent 75%), radial-gradient(circle at 46% 34%, ${mix(p.accent, '#ffffff', 0.18)}, ${p.accent} 46%, ${mix(p.accent, '#1a0000', 0.45)} 92%); box-shadow: inset 0 -0.3rem 0.5rem rgb(0 0 0 / 0.3), 0 0.55rem 0 -0.1rem ${mix(p.accent, '#1a0000', 0.62)}, 0 1.2rem 1.1rem rgb(0 0 0 / 0.55); translate: 0 -0.35rem; transition: translate 130ms, box-shadow 130ms; }
    @media (hover: hover) { .wk-stop:hover i::after { translate: 0 -0.25rem; } }
    .wk-stop:active i::after, ${broken} .wk-stop i::after { translate: 0 0.2rem; box-shadow: inset 0 -0.2rem 0.5rem rgb(0 0 0 / 0.35), 0 0.05rem 0 ${mix(p.accent, '#1a0000', 0.62)}, 0 0.2rem 0.4rem rgb(0 0 0 / 0.6); }
    .wk-stop b { display: grid; font-size: 1.0625rem; font-weight: 600; letter-spacing: -0.02em; } .wk-stop b span { grid-area: 1 / 1; text-align: center; } .wk-stop b span + span { visibility: hidden; }
    ${broken} .wk-stop b span { visibility: hidden; } ${broken} .wk-stop b span + span { visibility: visible; }
    #wk-alarm:focus-visible ~ .wk-head .wk-stop i { outline: 3px solid var(--ink); outline-offset: 4px; }
    .wk-desk { display: grid; grid-template-columns: 30.5rem minmax(0, 1fr); gap: 2.4rem 3.25rem; align-items: start; }
    .wk-plate { position: relative; display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 0.75rem; padding: 0.55rem 1.9rem 0.6rem; border-radius: 4px; background: radial-gradient(circle 0.22rem at 0.95rem 50%, #e2e6e4 60%, #6b726f 92%, transparent), radial-gradient(circle 0.22rem at calc(100% - 0.95rem) 50%, #e2e6e4 60%, #6b726f 92%, transparent), linear-gradient(rgb(255 255 255 / 0.1), transparent 60%), var(--soft); color: ${on(p.soft)}; box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.22), 0 1px 0 rgb(255 255 255 / 0.35), 0 2px 3px rgb(0 0 0 / 0.4); line-height: 1.35; }
    .wk-plate h3 { font-size: 1rem; font-weight: 600; } .wk-plate p { font-size: 0.875rem; opacity: 0.8; }

    .wk-radar { display: grid; gap: 1.5rem; }
    .wk-scope { container-type: inline-size; position: relative; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, #050706 58%, #232826 66%, #0e1110 69.5%, #39403d 70.2%, #131615); box-shadow: 0 0 0 0.35rem #cfd5d2, 0 0 0 0.42rem #5b6360, inset 0 2px 1px rgb(255 255 255 / 0.3), 0 1.1rem 1.4rem 0.2rem rgb(0 0 0 / 0.36); }
    .wk-scope > * { position: absolute; }
    .wk-marks { inset: 0; } .wk-marks text { fill: #e8ecea; font: 500 17px Geist, system-ui, sans-serif; text-anchor: middle; letter-spacing: 0.02em; }
    .wk-screen { inset: 10%; overflow: hidden; border-radius: 50%; background: radial-gradient(circle, #0f3a2a, #07211a 58%, #030d0a); box-shadow: inset 0 0.5rem 2rem #000; }
    .wk-screen > * { position: absolute; inset: 0; }
    .wk-sweep { border-radius: 50%; background: conic-gradient(transparent 58%, ${glow}12 76%, ${glow}8c); animation: wk-sweep ${TURN}s linear infinite; }
    .wk-blip { opacity: 0.4; animation: wk-blip ${TURN}s calc((var(--a) - 1) * ${TURN}s) linear infinite; } .wk-screen text { fill: ${glow}; font: 500 17px Geist, system-ui, sans-serif; paint-order: stroke; stroke: #06201a; stroke-width: 5px; stroke-linejoin: round; }
    .wk-fault { opacity: 0; } .wk-fault circle + circle { transform-box: fill-box; transform-origin: center; }
    .wk-screen::after { content: ''; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(48% 30% at 36% 15%, rgb(255 255 255 / 0.3), transparent 72%), radial-gradient(60% 26% at 60% 97%, ${glow}26, transparent); }

    .wk-side { display: grid; gap: 2.4rem; } .wk-side article { display: grid; gap: 0.9rem; min-width: 0; }
    .wk-pair { display: grid; grid-template-columns: minmax(0, 1fr) 17.5rem; gap: 2.25rem; align-items: start; }
    .wk-window { position: relative; overflow: hidden; height: 12.5rem; border: 0.7rem solid #141716; border-right-width: 4.1rem; border-radius: 0.8rem; background: #fbf8ea; box-shadow: 0 1px 0 rgb(255 255 255 / 0.6), inset 0 0 1rem rgb(0 0 0 / 0.4), 0 0.6rem 1rem -0.1rem rgb(0 0 0 / 0.4); background-clip: padding-box; background-color: #fbf8ea; }
    .wk-window { overflow: visible; box-sizing: content-box; height: 200px; }
    .wk-roll { position: absolute; inset: 0; overflow: hidden; }
    .wk-roll > i { position: absolute; inset: 0 -${STEP}px 0 0; background: linear-gradient(90deg, rgb(20 110 78 / 0.34) 1px, transparent 0) 0 0 / ${STEP}px 100%, linear-gradient(90deg, rgb(20 110 78 / 0.13) 1px, transparent 0) 0 0 / 8px 100%, linear-gradient(rgb(20 110 78 / 0.34) 1px, transparent 0) 0 26px / 100% 56px, linear-gradient(rgb(20 110 78 / 0.13) 1px, transparent 0) 0 3.6px / 100% 11.2px; animation: wk-paper 1s linear infinite; }
    .wk-ink { position: absolute; inset: 0 3.6rem 0 0; overflow: hidden; } .wk-ink svg { position: absolute; left: 100%; top: 0; width: 1px; height: 200px; max-width: none; overflow: visible; animation: wk-feed ${LAP}s linear infinite; }
    .wk-ink path { stroke: ${inked(p.accent)}; } .wk-ink .wk-bad { display: none; }
    ${broken} .wk-ink .wk-ok { display: none; } ${broken} .wk-ink .wk-bad { display: block; animation-name: wk-feed-again; }
    .wk-pen { position: absolute; right: 3.6rem; top: 0; width: 0; height: 0; animation: wk-pen ${LAP}s linear infinite; translate: 0 ${y(CALM[0])}px; } ${broken} .wk-pen { animation-name: wk-pen-bad; }
    .wk-pen svg { position: absolute; left: -2px; top: -15px; width: 92px; max-width: none; filter: drop-shadow(0 4px 2px rgb(0 0 0 / 0.35)); }
    .wk-rule { position: absolute; left: 100%; top: 0; width: 3.4rem; height: 200px; max-width: none; } .wk-rule text { fill: #f1f3f2; font: 500 12px Geist, system-ui, sans-serif; }

    .wk-lamps { display: grid; gap: 0.4rem; padding: 0.55rem; border-radius: 0.7rem; background: #131615; box-shadow: inset 0 2px 4px #000, 0 1px 0 rgb(255 255 255 / 0.55), 0 0.5rem 0.8rem -0.1rem rgb(0 0 0 / 0.38); }
    .wk-lamps li { position: relative; overflow: hidden; display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 1rem; height: 3.3rem; padding: 0 1.1rem; border-radius: 0.3rem; background: linear-gradient(#cdbd92, #b3a274); color: #221a08; font-size: 1rem; font-weight: 600; letter-spacing: -0.015em; box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.5), inset 0 0 0.9rem rgb(60 40 0 / 0.45); }
    .wk-lamps li::before, .wk-lamps li::after { content: ''; position: absolute; inset: 0; opacity: 0; background: radial-gradient(70% 160% at 50% 50%, #fff6cf, #ffc02e 55%, #ff9d0a); box-shadow: inset 0 0 0.8rem rgb(255 255 255 / 0.5); }
    .wk-lamps li::after { background: radial-gradient(70% 160% at 50% 50%, #f1fff4, #7ff0a4 55%, #35cf74); }
    .wk-lamps b, .wk-lamps span { position: relative; z-index: 1; font-weight: inherit; } .wk-lamps span { display: grid; justify-items: end; font-size: 0.875rem; font-weight: 500; } .wk-lamps span i { grid-area: 1 / 1; font-style: normal; } .wk-lamps span i + i { opacity: 0; }
    ${broken} .wk-lamps li { --from: calc(3.2s + var(--i) * 2.6s); &::before { animation: wk-ring ${LAP}s var(--from) linear infinite; } &:last-child::after, i:nth-child(3) { animation: wk-then ${LAP}s var(--from) linear infinite; } i:nth-child(1) { animation: wk-idle ${LAP}s var(--from) linear infinite; } i:nth-child(2) { animation: wk-now ${LAP}s var(--from) linear infinite; } }
    ${broken} .wk-fault { animation: wk-fault ${LAP}s linear infinite; } ${broken} .wk-fault circle + circle { animation: wk-ping 1.3s ease-out infinite; }

    .wk-rules { display: grid; grid-template-columns: repeat(3, 1fr); padding: 0.7rem 0 0; }
    .wk-rules label { position: relative; display: grid; justify-items: center; gap: 0.2rem; text-align: center; font-size: 0.875rem; font-weight: 550; line-height: 1.25; letter-spacing: -0.01em; cursor: pointer; }
    .wk-rules input { position: absolute; opacity: 0; }
    .wk-rules i { position: relative; width: 3.5rem; height: 7rem; background: radial-gradient(circle at 50% 50%, #101312 0.72rem, #8d9592 0.76rem, #eef1f0 1.02rem, #9aa29f 1.3rem, #59615e 1.42rem, transparent 1.46rem), radial-gradient(circle at 50% 51.5%, rgb(0 0 0 / 0.4) 1.4rem, transparent 1.75rem); }
    .wk-rules i::after { content: ''; position: absolute; left: 50%; bottom: 50%; width: 1.3rem; height: 3.1rem; margin-left: -0.65rem; border-radius: 0.65rem 0.65rem 0.3rem 0.3rem / 0.75rem 0.75rem 0.3rem 0.3rem; clip-path: polygon(0 0, 100% 0, 100% 30%, 78% 100%, 22% 100%, 0 30%); background: linear-gradient(rgb(255 255 255 / 0.7), transparent 24%), linear-gradient(90deg, #69716e, #fafbfb 32%, #a3aba8 58%, #4b524f); transform-origin: 50% 100%; scale: 1 -1; transition: scale 150ms cubic-bezier(0.5, 0, 0.2, 1.3); }
    .wk-rules :checked + i::after { scale: 1 1; }
    .wk-rules :focus-visible + i { outline: 2px solid currentColor; outline-offset: 2px; border-radius: 6px; }
    @media (max-width: 72rem) { .wk-desk { grid-template-columns: minmax(0, 1fr); } .wk-radar { width: 100%; max-width: 34rem; margin-inline: auto; } }
    @media (max-width: 48rem) { padding: 4rem var(--side) 4.5rem; &::after { inset: 0.7rem; } .wk-head { grid-template-columns: minmax(0, 1fr); } .wk-stop { justify-self: start; } .wk-pair { grid-template-columns: minmax(0, 1fr); } .wk-rules { max-width: 22rem; } .wk-plate p { display: none; } .wk-marks text { font-size: 20px; } .wk-screen text { font-size: 24px; } }`;
  },
  after: `@keyframes wk-sweep { to { rotate: 1turn; } }
@keyframes wk-blip { 0% { opacity: 1; } 55%, 100% { opacity: 0.4; } }
@keyframes wk-paper { to { transform: translateX(-${STEP}px); } }
@keyframes wk-feed { to { transform: translateX(-${LAP * STEP}px); } }
@keyframes wk-feed-again { to { transform: translateX(-${LAP * STEP}px); } }
${pen('wk-pen', CALM)}
${pen('wk-pen-bad', BROKEN)}
@keyframes wk-fault { 0%, 6.2% { opacity: 0; } 6.3%, 34% { opacity: 1; } 34.5%, 100% { opacity: 0; } }
@keyframes wk-ping { from { transform: scale(0.5); opacity: 1; } to { transform: scale(3); opacity: 0; } }
@keyframes wk-ring { 0% { opacity: 1; } 1.6% { opacity: 0.3; } 3.1% { opacity: 1; } 4.7% { opacity: 0.3; } 6.2% { opacity: 1; } 7.8% { opacity: 0.3; } 8.1%, 100% { opacity: 0; } }
@keyframes wk-idle { 0%, 78% { opacity: 0; } 78.1%, 100% { opacity: 1; } }
@keyframes wk-now { 0%, 8.1% { opacity: 1; } 8.2%, 100% { opacity: 0; } }
@keyframes wk-then { 0%, 8.1% { opacity: 0; } 8.2%, 78% { opacity: 1; } 78.1%, 100% { opacity: 0; } }`,
  html: () => `
    <section class="wk-features-control">
      <input class="wk-seen" type="checkbox" id="wk-alarm" aria-label="Break something, and see who gets the call">
      <div class="wk-head">
        <div><h2>Know before your customers do</h2><p>Halyard watches every service you run, works out what broke, and wakes the one person who can fix it.</p></div>
        <label class="wk-stop" for="wk-alarm"><i></i><b><span>Break something</span><span>Put it right</span></b></label>
      </div>
      <div class="wk-desk">
        <article class="wk-radar">
          <div class="wk-scope" role="img" aria-label="A radar of the Atlantic, with a light for each city that Halyard checks from">
            <svg class="wk-marks" viewBox="-300 -300 600 600" fill="none" aria-hidden="true"><path stroke="#dfe4e2" stroke-width="2" d="${RING}"/>${Array.from({ length: 12 }, (_, i) => `<text transform="rotate(${i * 30}) translate(0 -271)">${String(i * 30).padStart(3, '0')}</text>`).join('')}</svg>
            <div class="wk-screen">
              <svg viewBox="0 0 600 600" fill="none" stroke-linecap="round" aria-hidden="true"><path stroke="#86ffc0" stroke-width="4.5" stroke-opacity=".42" d="${LAND.near}"/><path stroke="#86ffc0" stroke-width="3.5" stroke-opacity=".24" d="${LAND.rim}"/><path stroke="#86ffc0" stroke-opacity=".3" d="M300 0V600M0 300H600"/>${[100, 200, 298].map((r) => `<circle cx="300" cy="300" r="${r}" stroke="#86ffc0" stroke-opacity=".32" stroke-width="1.500"/>`).join('')}</svg>
              <div class="wk-sweep"></div>
              <svg viewBox="0 0 600 600" aria-hidden="true">${PLACES.map(([name, at, side = -1]) => `<g class="wk-blip" style="--a:${bearing(at)}"><circle cx="${at[0]}" cy="${at[1]}" r="6.500" fill="#d8ffe9"/><text x="${at[0] + side * 13}" y="${at[1] + 6}" text-anchor="${side > 0 ? 'start' : 'end'}">${name}</text></g>`).join('')}<g class="wk-fault" fill="none" stroke="#ff5a45" stroke-width="3"><circle cx="399" cy="167" r="9" fill="#ff5a45"/><circle cx="399" cy="167" r="16"/></g></svg>
            </div>
          </div>
          ${plate('Checked from 24 cities', 'Every 30 seconds')}
        </article>
        <div class="wk-side">
          <article>
            ${plate('Response time, second by second', 'In milliseconds')}
            <div class="wk-window" role="img" aria-label="A pen drawing response time on moving paper">
              <div class="wk-roll"><i></i><div class="wk-ink">${[['wk-ok', CALM], ['wk-bad', BROKEN]].map(([name, line]) => `<svg class="${name}" viewBox="0 0 1 200" fill="none" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><path d="${trace(line as number[])}"/></svg>`).join('')}</div></div>
              <svg class="wk-rule" viewBox="0 0 54 200" aria-hidden="true"><path stroke="#f1f3f2" stroke-width="1.500" d="${Array.from({ length: 16 }, (_, i) => `M12 ${y(i * 20)}h${i % 5 ? 5 : 9}`).join('')}"/>${[0, 100, 200, 300].map((v) => `<text x="26" y="${y(v) + 4}">${v}</text>`).join('')}</svg>
              <div class="wk-pen"><svg viewBox="0 0 92 30" aria-hidden="true"><path fill="#c9cfcc" d="M2 15 56 11v8z"/><path fill="#5d6562" d="M2 15 56 15v4z"/><path fill="var(--accent)" d="M0 15 16 11.500v7z"/><rect x="50" y="3" width="22" height="24" rx="4" fill="#2b302e"/><rect x="50" y="3" width="22" height="9" rx="4" fill="#59605d"/></svg></div>
            </div>
          </article>
          <div class="wk-pair">
            <article>
              ${plate('Wakes one person, not ten', 'No answer, and it tries the next')}
              <ul class="wk-lamps">${PEOPLE.map(([name, role, then], i) => `<li style="--i:${i}"><b>${name}</b><span><i>${role}</i><i>Ringing</i><i>${then}</i></span></li>`).join('')}</ul>
            </article>
            <article>
              ${plate('Quiet when it can wait', 'Small things keep until morning')}
              <div class="wk-rules">${RULES.map(([name, isOn], i) => `<label for="wk-rule-${i + 1}"><input type="checkbox" id="wk-rule-${i + 1}"${isOn ? ' checked' : ''}><i></i>${name}</label>`).join('')}</div>
            </article>
          </div>
        </div>
      </div>
    </section>`.replace(/(\.5)00"/g, '$1"').replaceAll('11.500v7', '11.5v7'),
});
