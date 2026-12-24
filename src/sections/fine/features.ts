import { rng } from '../../lib/geometry.ts';
import { add } from '../kit.ts';
import { CITIES, LAND } from './globe.ts';
import { base, button, icon, mark, on } from './parts.ts';
import type { IconName } from './parts.ts';

/* ── A dark grid where every tile is a working piece of the product ── */

const random = rng('latency');
const HOURS = 24;
const LOAD = Array.from({ length: HOURS }, (_, i) => Math.round(96 + 34 * Math.sin(i / 3.2) + 22 * Math.sin(i / 1.3 + 1) + random() * 22 + (i === 15 ? 118 : i === 14 || i === 16 ? 46 : 0)));
const px = (i: number) => (i / (HOURS - 1)) * 600;
const py = (v: number) => 210 - v * 0.62;
/** A line through every hour that never swings past its points. */
const curve = LOAD.map((v, i) => (i ? `C${(px(i) - 13).toFixed(1)} ${py(LOAD[i - 1]).toFixed(1)} ${(px(i - 1) + 13).toFixed(1)} ${py(v).toFixed(1)} ${px(i).toFixed(1)} ${py(v).toFixed(1)}` : `M0 ${py(v).toFixed(1)}`)).join('');
const arc = (a: readonly number[], b: readonly number[]) => {
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const lift = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.42;
  const away = Math.hypot(mx - 300, my - 300) || 1;
  return `M${a.join(' ')}Q${Math.round(mx + ((mx - 300) / away) * lift)} ${Math.round(my + ((my - 300) / away) * lift - lift * 0.35)} ${b.join(' ')}`;
};
const ROUTES = [arc(CITIES.london, CITIES.newyork), arc(CITIES.newyork, CITIES.saopaulo), arc(CITIES.london, CITIES.lagos), arc(CITIES.newyork, CITIES.bogota)];
const toggle = (id: string, name: string, about: string, isOn: boolean) => `<label for="${id}"><b>${name}</b><small>${about}</small><input id="${id}" type="checkbox"${isOn ? ' checked' : ''}><i></i></label>`;

add({
  id: 'features-live', kind: 'Features', fine: true, name: 'Dark grid of live panels', tags: 'bento saas developer dashboard chart globe toggles command dark monitoring', height: 1090, body: 'geist', fonts: [],
  palette: { bg: '#2b1626', ink: '#fbeef0', accent: '#ff8a5c', soft: '#3a2033' },
  css: ({ p }) => `${base(p)}
    padding: 6.5rem var(--side);
    .wk-head { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); align-items: end; gap: 1.5rem 3rem; margin-bottom: 3.25rem; }
    h2 { max-width: 13ch; font-size: clamp(2.5rem, 4.9vw, 4.25rem); }
    .wk-head p { max-width: 40ch; justify-self: end; color: var(--quiet); font-size: 1.125rem; }
    .wk-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 0.75rem; }
    .wk-tile { position: relative; overflow: hidden; display: flex; flex-direction: column; height: 24rem; grid-column: span 4; border-radius: 20px; background: linear-gradient(color-mix(in oklab, var(--ink) 3.5%, var(--soft)), var(--soft)); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 7%, transparent), inset 0 1px 0 color-mix(in oklab, var(--ink) 9%, transparent); }
    .wk-w7 { grid-column: span 7; } .wk-w5 { grid-column: span 5; }
    .wk-tile > header { padding: 1.5rem 1.6rem 0; }
    .wk-tile header p { max-width: 38ch; margin-top: 0.25rem; color: var(--quiet); font-size: 0.9375rem; }
    .wk-chart { position: relative; flex: 1; margin-top: 1rem; }
    .wk-chart > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .wk-line { animation: wk-draw 1800ms var(--out) backwards; }
    .wk-area { animation: wk-fade 1400ms 500ms backwards; }
    .wk-hours { position: absolute; inset: 0; display: flex; }
    .wk-hours span { position: relative; flex: 1; }
    .wk-hours span::before { content: ''; position: absolute; inset: 0 auto 0 50%; width: 1px; background: linear-gradient(transparent, color-mix(in oklab, var(--ink) 28%, transparent) 20%); opacity: 0; }
    .wk-hours span::after { content: ''; position: absolute; left: 50%; top: var(--y); width: 0.7rem; height: 0.7rem; translate: -50% -50%; border-radius: 50%; border: 2px solid var(--soft); background: var(--accent); opacity: 0; }
    .wk-hours b { position: absolute; z-index: 1; left: 50%; top: calc(var(--y) - 0.9rem); translate: -50% -100%; padding: 0.3rem 0.6rem; border-radius: 8px; background: var(--ink); color: var(--bg); font-size: 0.8125rem; font-weight: 550; white-space: nowrap; font-variant-numeric: tabular-nums; opacity: 0; }
    .wk-hours:not(:hover) .wk-peak::before, .wk-hours:not(:hover) .wk-peak::after, .wk-hours:not(:hover) .wk-peak b, .wk-hours span:hover::before, .wk-hours span:hover::after, .wk-hours span:hover b { opacity: 1; }
    .wk-hours span:nth-child(-n+2) b { translate: -20% -100%; } .wk-hours span:nth-last-child(-n+2) b { translate: -80% -100%; }
    .wk-globe { position: absolute; left: 50%; bottom: -14rem; width: 31rem; translate: -50% 0; mask-image: linear-gradient(#000 42%, transparent 62%); overflow: visible; }
    .wk-globe .wk-hop { stroke-dasharray: 0.35 1; stroke-dashoffset: 0.35; animation: wk-hop 4s calc(var(--i) * 1s) cubic-bezier(0.5, 0, 0.4, 1) infinite; }
    .wk-globe circle.wk-ping { transform-box: fill-box; transform-origin: center; animation: wk-ping 4s calc(var(--i) * 1s) ease-out infinite; }
    .wk-calls { display: grid; gap: 0.5rem; margin: auto 1.25rem 1.25rem; }
    .wk-calls li { display: grid; grid-template-columns: 2.25rem 1fr auto; align-items: center; gap: 0 0.75rem; padding: 0.7rem 0.85rem 0.7rem 0.7rem; border-radius: 14px; background: color-mix(in oklab, var(--ink) 6%, transparent); font-size: 0.875rem; }
    .wk-calls li > i { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 50%; background: color-mix(in oklab, var(--ink) 12%, transparent); font-size: 0.75rem; font-style: normal; font-weight: 600; letter-spacing: 0; }
    .wk-calls b { font-weight: 550; } .wk-calls small { display: block; color: var(--quiet); font-size: 0.8125rem; }
    .wk-calls em { font-style: normal; font-size: 0.8125rem; color: var(--quiet); }
    .wk-calls li:last-child { background: color-mix(in oklab, var(--accent) 16%, transparent); }
    .wk-calls li:last-child > i { background: var(--accent); color: ${on(p.accent)}; } .wk-calls li:last-child em { display: flex; align-items: center; gap: 0.25rem; color: inherit; }
    .wk-calls svg { width: 0.95rem; }
    .wk-calls li { animation: wk-turn 6s calc(var(--i) * 0.9s) var(--out) infinite; }
    .wk-rules { margin: auto 1.6rem 1.1rem; }
    .wk-rules label { display: grid; grid-template-columns: 1fr auto; align-items: center; column-gap: 1rem; padding: 0.85rem 0; border-top: 1px solid var(--line); font-size: 0.9375rem; cursor: pointer; }
    .wk-rules b { font-weight: 550; } .wk-rules small { grid-row: 2; color: var(--quiet); font-size: 0.8125rem; }
    .wk-rules input { position: absolute; opacity: 0; }
    .wk-rules label > i { grid-area: 1 / 2 / span 2; width: 2.6rem; height: 1.55rem; padding: 0.175rem; border-radius: 99px; background: color-mix(in oklab, var(--ink) 18%, transparent); transition: background-color 220ms; }
    .wk-rules label > i::before { content: ''; display: block; width: 1.2rem; height: 1.2rem; border-radius: 99px; background: #fff; box-shadow: 0 1px 3px rgb(0 0 0 / 0.35); transition: transform 320ms var(--out), width 200ms; }
    .wk-rules :checked + i { background: var(--accent); } .wk-rules :checked + i::before { transform: translateX(1.05rem); }
    .wk-rules label:active > i::before { width: 1.4rem; }
    .wk-rules :focus-visible + i { outline: 2px solid var(--ink); outline-offset: 3px; }
    .wk-command { margin: auto 1.25rem 0; padding: 0.4rem; border-radius: 16px 16px 0 0; background: color-mix(in oklab, var(--ink) 7%, var(--soft)); box-shadow: 0 0 0 1px color-mix(in oklab, var(--ink) 11%, transparent), 0 -20px 50px -10px rgb(0 0 0 / 0.5); font-size: 0.875rem; }
    .wk-command p { display: flex; align-items: center; gap: 0.65rem; height: 2.65rem; padding: 0 0.75rem; border-radius: 10px; }
    .wk-command svg { width: 1.05rem; flex: none; opacity: 0.7; }
    .wk-command p:first-child { border-radius: 10px 10px 0 0; border-bottom: 1px solid var(--line); margin-bottom: 0.4rem; }
    .wk-command p:first-child span { overflow: hidden; width: 6.4ch; white-space: nowrap; border-right: 1.5px solid var(--accent); animation: wk-type 6s steps(9) infinite; }
    .wk-command p:nth-child(2) { background: color-mix(in oklab, var(--ink) 10%, transparent); }
    .wk-command p:nth-child(n+3) { color: var(--quiet); }
    .wk-command kbd { margin-left: auto; font: inherit; font-size: 0.75rem; color: var(--quiet); }
    @media (max-width: 64rem) { .wk-tile { grid-column: span 6; } .wk-w7 { grid-column: 1 / -1; } }
    @media (max-width: 48rem) { padding-block: 4rem; .wk-head { grid-template-columns: minmax(0, 1fr); } .wk-head p { justify-self: start; } .wk-tile { grid-column: 1 / -1; height: 22rem; } }`,
  after: `@keyframes wk-draw { from { clip-path: inset(-10% 100% -10% 0); } to { clip-path: inset(-10% 0); } }
@keyframes wk-fade { from { opacity: 0; } }
@keyframes wk-hop { 60%, 100% { stroke-dashoffset: -1; } }
@keyframes wk-ping { 0%, 40% { transform: scale(0.4); opacity: 0; } 48% { opacity: 0.9; } 90%, 100% { transform: scale(3.4); opacity: 0; } }
@keyframes wk-turn { 0%, 4% { opacity: 0.35; } 12%, 88% { opacity: 1; } 100% { opacity: 0.35; } }
@keyframes wk-type { 0%, 8% { width: 0; } 32%, 100% { width: 6.4ch; } }`,
  html: () => `
    <section class="wk-features-live">
      <div class="wk-head"><h2>Know before your customers do</h2><p>Halyard watches every service you run, works out what broke, and wakes the one person who can fix it.</p></div>
      <div class="wk-grid">
        <article class="wk-tile wk-w7">
          <header><h3>Response time, hour by hour</h3><p>Point at any hour to see it up close.</p></header>
          <div class="wk-chart" role="img" aria-label="Response time over 24 hours, with a peak of ${LOAD[15]} milliseconds at 15:00">
            <svg viewBox="0 0 600 220" preserveAspectRatio="none" aria-hidden="true"><linearGradient id="wk-live-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".38"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient><path class="wk-area" fill="url(#wk-live-fill)" d="${curve}V220H0z"/><path class="wk-line" fill="none" stroke="var(--accent)" stroke-width="2" vector-effect="non-scaling-stroke" d="${curve}"/></svg>
            <div class="wk-hours" aria-hidden="true">${LOAD.map((v, i) => `<span${i === 15 ? ' class="wk-peak"' : ''} style="--y:${((py(v) / 220) * 100).toFixed(1)}%"><b>${v} ms at ${String(i).padStart(2, '0')}:00</b></span>`).join('')}</div>
          </div>
        </article>
        <article class="wk-tile wk-w5">
          <header><h3>Checked from 24 cities</h3><p>Every 30 seconds, on real networks.</p></header>
          <svg class="wk-globe" viewBox="-20 -20 640 640" fill="none" stroke-linecap="round" aria-hidden="true">
            <radialGradient id="wk-live-globe" cx=".5" cy=".18" r=".85"><stop stop-color="var(--ink)" stop-opacity=".13"/><stop offset="1" stop-color="var(--ink)" stop-opacity=".02"/></radialGradient>
            <circle cx="300" cy="300" r="300" fill="url(#wk-live-globe)" stroke="var(--ink)" stroke-opacity=".16"/>
            <path stroke="var(--ink)" stroke-width="5" stroke-opacity=".62" d="${LAND.near}"/><path stroke="var(--ink)" stroke-width="4" stroke-opacity=".34" d="${LAND.rim}"/>
            ${ROUTES.map((d, i) => `<path stroke="var(--accent)" stroke-width="1.5" stroke-opacity=".3" d="${d}"/><path class="wk-hop" style="--i:${i}" pathLength="1" stroke="var(--accent)" stroke-width="3" d="${d}"/>`).join('')}
            ${[CITIES.newyork, CITIES.saopaulo, CITIES.lagos, CITIES.bogota, CITIES.london].map(([x, y], i) => `<circle class="wk-ping" style="--i:${i % 4}" cx="${x}" cy="${y}" r="7" stroke="var(--accent)" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="var(--accent)"/>`).join('')}
          </svg>
        </article>
        <article class="wk-tile">
          <header><h3>Wakes one person, not ten</h3><p>If they do not answer in two minutes, it moves on.</p></header>
          <ul class="wk-calls">${[['DV', 'Dina Varga', 'On call, database', 'No answer'], ['TO', 'Tomás Oyelaran', 'Backup, database', 'No answer'], ['IL', 'Ines Lindqvist', 'Lead, platform', `${icon('check')}On it`]].map(([who, name, role, state], i) => `<li style="--i:${i}"><i>${who}</i><span><b>${name}</b><small>${role}</small></span><em>${state}</em></li>`).join('')}</ul>
        </article>
        <article class="wk-tile">
          <header><h3>Quiet when it can wait</h3><p>Small things are held until morning.</p></header>
          <div class="wk-rules">${toggle('wk-live-1', 'Hold until 08:00', 'Anything below severe', true)}${toggle('wk-live-2', 'Group repeats', 'One alert per cause', true)}${toggle('wk-live-3', 'Mute during deploys', 'Up to 15 minutes', false)}</div>
        </article>
        <article class="wk-tile">
          <header><h3>Fix it from the keyboard</h3><p>Roll back, scale up or go quiet.</p></header>
          <div class="wk-command" aria-hidden="true"><p>${icon('search')}<span>roll back</span></p><p>${icon('time')}Roll back checkout<kbd>Enter</kbd></p><p>${icon('data')}Add a read replica</p><p>${icon('bell')}Silence for one hour</p></div>
        </article>
      </div>
    </section>`,
});

/* ── Three views of one product, picked from the list beside them ── */

/** The same small drawing many times: written out once, then pointed at. */
const twice = (svg: string, id: string) => {
  const [, open, inside] = svg.match(/^(<svg[^>]*>)([\s\S]*)<\/svg>$/)!;
  return [`${open}<g id="${id}">${inside}</g></svg>`, `${open}<use href="#${id}"/></svg>`];
};
const wave = Array.from({ length: 72 }, (_, i) => { const h = 4 + Math.abs(Math.sin(i * 0.7) * Math.sin(i * 0.19)) * 26 + random() * 6; return `M${i * 8 + 3} ${(20 - h / 2).toFixed(1)}v${h.toFixed(1)}`; }).join('');
const VIEWS: [title: string, about: string][] = [
  ['Every word, with the sound', 'Upload a recording and read it a minute later. Click any line to hear it said.'],
  ['The same thing, said nine ways', 'Highlights that mean the same gather into themes, with the people behind each one.'],
  ['A report that shows its work', 'Every claim links to the moment it came from, so nobody has to take your word for it.'],
];
add({
  id: 'features-views', kind: 'Features', fine: true, name: 'Feature list with switching views', tags: 'tabs product tour research transcript report split light app window', height: 860, body: 'geist', fonts: [], cast: ['reader', 'greeter'], style: 'flat',
  palette: { bg: '#ffffff', ink: '#15171a', accent: '#2456e6', soft: '#e6ecf7' },
  css: ({ p }) => `${base(p)}
    padding: 6.5rem var(--side);
    h2 { max-width: 15ch; margin-bottom: 3.5rem; font-size: clamp(2.5rem, 4.9vw, 4.25rem); }
    .wk-tour { display: grid; grid-template-columns: minmax(0, 22rem) minmax(0, 1fr); gap: 1.5rem clamp(2rem, 5vw, 4.5rem); align-items: start; }
    .wk-tour > input { position: absolute; opacity: 0; pointer-events: none; }
    .wk-list { display: grid; }
    .wk-list label { display: grid; padding: 1.35rem 0; border-top: 1px solid var(--line); cursor: pointer; }
    .wk-list label:last-child { border-bottom: 1px solid var(--line); }
    .wk-list b { font-size: 1.1875rem; font-weight: 550; letter-spacing: -0.02em; color: var(--quiet); transition: color 200ms; }
    .wk-list span { display: grid; grid-template-rows: 0fr; color: var(--quiet); transition: grid-template-rows 420ms var(--out), opacity 300ms; opacity: 0; }
    .wk-list small { overflow: hidden; font-size: 1rem; }
    .wk-list small::before { content: ''; display: block; height: 0.5rem; }
    @media (hover: hover) { .wk-list label:hover b { color: var(--ink); } }
    ${[1, 2, 3].map((i) => `#wk-view-${i}:checked ~ .wk-list label:nth-child(${i}) b`).join(', ')} { color: var(--ink); }
    ${[1, 2, 3].map((i) => `#wk-view-${i}:checked ~ .wk-list label:nth-child(${i}) span`).join(', ')} { grid-template-rows: 1fr; opacity: 1; }
    ${[1, 2, 3].map((i) => `#wk-view-${i}:focus-visible ~ .wk-list label:nth-child(${i})`).join(', ')} { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 6px; }
    .wk-desk { display: grid; padding: clamp(1rem, 4vw, 3rem) 0 0 clamp(1rem, 4vw, 3rem); overflow: hidden; height: 35rem; border-radius: 24px; background: var(--soft); }
    .wk-pane { grid-area: 1 / 1; display: flex; flex-direction: column; gap: 1.1rem; min-width: 30rem; padding: 1.6rem 1.8rem; border-radius: 16px 0 0 0; background: #fff; color: #15171a; font-size: 0.9375rem; box-shadow: 0 0 0 1px rgb(16 24 40 / 0.07), 0 24px 60px -20px rgb(16 24 40 / 0.3); opacity: 0; visibility: hidden; transform: translateY(1.25rem); transition: opacity 260ms, transform 520ms var(--out), visibility 0s 260ms; }
    ${[1, 2, 3].map((i) => `#wk-view-${i}:checked ~ .wk-desk .wk-pane:nth-child(${i})`).join(', ')} { opacity: 1; visibility: visible; transform: none; transition-delay: 60ms, 60ms, 0s; }
    .wk-pane > h3 { font-size: 1.25rem; font-weight: 550; letter-spacing: -0.025em; }
    .wk-pane > h3 small { margin-left: 0.5rem; font-size: 0.875rem; font-weight: 400; letter-spacing: 0; color: #646b75; }
    .wk-play { display: flex; align-items: center; gap: 0.9rem; padding: 0.65rem 0.9rem 0.65rem 0.65rem; border-radius: 14px; background: #f4f5f7; font-size: 0.8125rem; color: #59606a; font-variant-numeric: tabular-nums; }
    .wk-play > i { display: grid; place-items: center; flex: none; width: 2.25rem; height: 2.25rem; border-radius: 50%; background: var(--accent); color: ${on(p.accent)}; }
    .wk-play > i::before { content: ''; border: solid transparent; border-width: 0.36rem 0 0.36rem 0.58rem; border-left-color: currentColor; translate: 1px 0; }
    .wk-play svg { flex: 1; min-width: 0; height: 2.5rem; }
    .wk-said { display: grid; grid-template-columns: 2.5rem 1fr; gap: 0 0.9rem; line-height: 1.55; }
    .wk-said > i { overflow: hidden; width: 2.5rem; height: 2.5rem; border-radius: 50%; background: var(--soft); }
    .wk-said > i svg { width: 130%; margin: 6% 0 0 -15%; }
    .wk-said b { display: block; font-size: 0.875rem; font-weight: 550; } .wk-said b small { margin-left: 0.4rem; font-size: 0.8125rem; font-weight: 400; color: #646b75; }
    .wk-said mark { padding: 0.08em 0.15em; border-radius: 4px; background: color-mix(in oklab, var(--accent) 16%, #fff); color: inherit; box-decoration-break: clone; }
    .wk-theme { display: grid; grid-template-columns: 1fr auto; gap: 0.5rem 1rem; padding-bottom: 1.05rem; border-bottom: 1px solid #eceef1; }
    .wk-theme b { font-weight: 550; } .wk-theme em { font-style: normal; color: #646b75; font-size: 0.875rem; }
    .wk-theme i { grid-column: 1 / -1; height: 0.5rem; border-radius: 9px; background: linear-gradient(var(--accent), var(--accent)) 0 / var(--w) 100% no-repeat #eceef1; }
    .wk-theme p { grid-column: 1 / -1; color: #59606a; font-size: 0.875rem; }
    .wk-doc { font-size: 1rem; line-height: 1.6; } .wk-doc a { padding: 0 0.3em; border-radius: 5px; background: color-mix(in oklab, var(--accent) 13%, #fff); color: color-mix(in oklab, var(--accent) 80%, #000); font-size: 0.875em; font-weight: 550; }
    .wk-cols { display: grid; grid-template-columns: repeat(7, 1fr); align-items: end; gap: 0.6rem; height: 9.5rem; margin-top: auto; }
    .wk-cols i { display: grid; align-content: end; height: var(--h); border-radius: 7px; background: #e4e7ec; } .wk-cols i.wk-hot { background: var(--accent); }
    @media (max-width: 64rem) { .wk-tour { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 48rem) { padding-block: 4rem; h2 { margin-bottom: 2rem; } .wk-desk { height: 28rem; padding: 1rem 0 0 1rem; } .wk-pane { padding: 1.2rem; } }`,
  html: ({ art }) => {
    const [[marta, martaAgain], [you, youAgain]] = [0, 1].map((i) => twice(art(i, { motion: false }).trim(), `wk-face-${i}`));
    return `
    <section class="wk-features-views">
      <h2>From forty interviews to one clear answer</h2>
      <div class="wk-tour">
        ${[1, 2, 3].map((i) => `<input type="radio" name="wk-view" id="wk-view-${i}" aria-label="${VIEWS[i - 1][0]}"${i === 1 ? ' checked' : ''}>`).join('')}
        <div class="wk-list">${VIEWS.map(([title, about], i) => `<label for="wk-view-${i + 1}"><b>${title}</b><span><small>${about}</small></span></label>`).join('')}</div>
        <div class="wk-desk">
          <div class="wk-pane">
            <h3>Clinic visit, nurse lead <small>42 min</small></h3>
            <div class="wk-play"><i></i><svg viewBox="0 0 580 40" preserveAspectRatio="none" fill="none" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path stroke="#c4cad3" d="${wave}"/><path stroke="var(--accent)" stroke-dasharray="none" d="${wave.split('M').slice(0, 26).join('M')}"/></svg>14:08</div>
            <div class="wk-said"><i>${marta}</i><p><b>Marta <small>13:51</small></b>We print the list at seven. <mark>By nine it is wrong,</mark> so somebody walks the corridor with a pen.</p></div>
            <div class="wk-said"><i>${you}</i><p><b>You <small>14:02</small></b>What happens to the printed one after that?</p></div>
            <div class="wk-said"><i>${martaAgain}</i><p><b>Marta <small>14:08</small></b>It stays on the wall. <mark>New people read the wall first.</mark> That is how we missed the Thursday order.</p></div>
            <div class="wk-said"><i>${youAgain}</i><p><b>You <small>14:31</small></b>If you could change one thing before the next round?</p></div>
            <div class="wk-said"><i>${martaAgain}</i><p><b>Marta <small>14:36</small></b>Put it where the lift is. <mark>Everybody stands there.</mark></p></div>
          </div>
          <div class="wk-pane">
            <h3>Themes <small>40 interviews, 612 highlights</small></h3>
            ${[['The printed list goes stale', 31, 'By nine it is wrong. Marta, nurse lead'], ['Handover happens in the corridor', 24, 'If I miss her at the lift, I miss it. Joel, porter'], ['Nobody owns the stock count', 17, 'We all thought it was the other ward. Anneke, pharmacy']].map(([name, count, said]) => `<div class="wk-theme" style="--w:${Math.round((Number(count) / 40) * 100)}%"><b>${name}</b><em>${count} people</em><i></i><p>${said}</p></div>`).join('')}
          </div>
          <div class="wk-pane">
            <h3>What to build first</h3>
            <p class="wk-doc">Replace the printed list. 31 of 40 people told us it is out of date before the first round ends <a href="#">14:08</a> and new staff trust it over the system <a href="#">22:40</a>. A screen by the lift would reach every handover we watched <a href="#">09:15</a>.</p>
            <div class="wk-cols" role="img" aria-label="Mentions by hour, highest at nine in the morning">${[34, 58, 100, 71, 46, 38, 27].map((h) => `<i${h === 100 ? ' class="wk-hot"' : ''} style="--h:${h}%"></i>`).join('')}</div>
          </div>
        </div>
      </div>
    </section>`;
  },
});

/* ── Everything runs into one place ── */

const NODES: [name: string, about: string, glyph: IconName][][] = [
  [['Email', 'Orders and replies', 'mail'], ['Calendar', 'Delivery slots', 'cal'], ['Chat', 'Questions from the floor', 'chat'], ['Spreadsheets', 'Old price lists', 'file']],
  [['Warehouse', 'Stock and bins', 'data'], ['Invoices', 'Sent the same day', 'card'], ['Repositories', 'Hooks and scripts', 'code'], ['Sign-on', 'One set of keys', 'key']],
];
const LANES = [60, 180, 300, 420];
const lane = (y: number, left: boolean) => (left ? `M0 ${y}H120C230 ${y} 210 240 330 240H400` : `M400 240H470C590 240 570 ${y} 680 ${y}H800`);
add({
  id: 'features-lines', kind: 'Features', fine: true, name: 'Connections with moving lines', tags: 'integrations hub connect api beams diagram dark centered', height: 860, body: 'geist', fonts: [],
  palette: { bg: '#07131c', ink: '#eef6fb', accent: '#5fc6f2', soft: '#0f2230' },
  css: ({ p }) => `${base(p)}${button('var(--ink)', 'var(--bg)')}
    padding: 6.5rem var(--side) 7rem;
    background: radial-gradient(60rem 34rem at 50% 72%, color-mix(in oklab, var(--accent) 16%, var(--bg)), var(--bg));
    .wk-head { display: grid; justify-items: center; gap: 1.25rem; text-align: center; }
    h2 { max-width: 15ch; font-size: clamp(2.5rem, 4.9vw, 4.25rem); }
    .wk-head p { max-width: 46ch; color: var(--quiet); font-size: 1.125rem; }
    .wk-map { position: relative; display: grid; grid-template-columns: 15.5rem minmax(0, 1fr) 15.5rem; height: 30rem; margin-top: 3rem; }
    .wk-map > svg { width: 100%; height: 100%; }
    .wk-map ul { display: grid; grid-template-rows: repeat(4, 1fr); align-items: center; }
    .wk-map li { display: grid; grid-template-columns: 2.6rem 1fr; align-items: center; gap: 0 0.85rem; padding: 0.7rem; border-radius: 16px; background: linear-gradient(color-mix(in oklab, var(--ink) 5%, var(--soft)), var(--soft)); font-weight: 550; box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 9%, transparent), 0 12px 24px -12px rgb(0 0 0 / 0.5); transition: transform 300ms var(--out), background-color 200ms; }
    .wk-map li small { grid-column: 2; margin-top: -0.15rem; color: var(--quiet); font-size: 0.8125rem; font-weight: 400; }
    .wk-map li i { grid-row: span 2; display: grid; place-items: center; width: 2.6rem; height: 2.6rem; border-radius: 11px; background: color-mix(in oklab, var(--accent) 15%, transparent); color: var(--accent); }
    .wk-map li svg { width: 1.25rem; }
    @media (hover: hover) { .wk-map ul:first-child li:hover { transform: translateX(6px); } .wk-map ul:last-child li:hover { transform: translateX(-6px); } }
    .wk-hub { position: absolute; left: 50%; top: 50%; display: grid; place-items: center; width: 7.5rem; height: 7.5rem; translate: -50% -50%; border-radius: 30px; background: linear-gradient(160deg, color-mix(in oklab, var(--accent) 70%, #fff), var(--accent) 45%, color-mix(in oklab, var(--accent) 72%, var(--bg))); color: ${on(p.accent, '#06121a')}; box-shadow: inset 0 1.5px 0 rgb(255 255 255 / 0.55), 0 0 0 10px color-mix(in oklab, var(--accent) 9%, transparent), 0 0 0 11px color-mix(in oklab, var(--accent) 22%, transparent), 0 30px 60px -16px color-mix(in oklab, var(--accent) 55%, #000); }
    .wk-hub svg { width: 3.1rem; }
    .wk-pulse { stroke-dasharray: 0.14 1.2; stroke-dashoffset: 0.14; animation: wk-flow 3.6s calc(var(--i) * 0.45s) cubic-bezier(0.45, 0, 0.55, 1) infinite; }
    @media (max-width: 64rem) { .wk-map { grid-template-columns: 12rem minmax(0, 1fr) 12rem; } .wk-map li small { display: none; } .wk-map li i { grid-row: 1; } .wk-hub { width: 6rem; height: 6rem; border-radius: 24px; } }
    @media (max-width: 48rem) { padding-block: 4rem; .wk-map { grid-template: auto 9rem auto / minmax(0, 1fr); height: auto; } .wk-map > svg { display: none; } .wk-map::before { content: ''; grid-area: 2 / 1; justify-self: center; width: 1px; background: color-mix(in oklab, var(--accent) 45%, transparent); } .wk-hub { position: static; grid-area: 2 / 1; place-self: center; translate: none; } .wk-map ul:last-child, .wk-map ul:last-of-type { grid-row: 3; } .wk-map ul { grid-template: auto auto / 1fr 1fr; gap: 0.6rem; } .wk-map li { grid-template-columns: 2.25rem 1fr; padding: 0.55rem; font-size: 0.875rem; } .wk-map li i { width: 2.25rem; height: 2.25rem; } }`,
  after: '@keyframes wk-flow { 70%, 100% { stroke-dashoffset: -1.06; } }',
  html: () => `
    <section class="wk-features-lines">
      <div class="wk-head"><h2>Keep the tools. Lose the retyping.</h2><p>Causeway reads from the systems you already run and writes back to them, so an order is entered once.</p><a class="wk-btn" href="#">See all 60 connections ${icon('arrow')}</a></div>
      <div class="wk-map">
        ${NODES.map((side) => `<ul>${side.map(([name, about, glyph]) => `<li><i>${icon(glyph)}</i>${name}<small>${about}</small></li>`).join('')}</ul>`).join(`
        <svg viewBox="0 0 800 480" preserveAspectRatio="none" fill="none" aria-hidden="true">${[true, false].map((left) => LANES.map((y, i) => `<path stroke="var(--ink)" stroke-opacity=".16" d="${lane(y, left)}"/><path class="wk-pulse" style="--i:${(i * 3) % 4 + (left ? 0 : 4)}" pathLength="1" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" d="${lane(y, left)}"/>`).join('')).join('')}</svg>
        `)}
        <div class="wk-hub">${mark('bolt')}</div>
      </div>
    </section>`,
});
