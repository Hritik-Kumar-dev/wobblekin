import { rng } from '../../lib/geometry.ts';
import { add } from '../kit.ts';
import { CITIES, LAND } from './globe.ts';
import { base, icon, on } from './parts.ts';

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
