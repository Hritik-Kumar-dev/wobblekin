import { add } from '../kit.ts';
import { bar, base, button, hairs, icon, menu, mix, on } from './parts.ts';

/* ── A plan milled in metal: pull the knob, the steel fence takes everything after it along, and the ship date rolls over ── */

/** Day 0 of the scale is Monday 15 March. */
const dayAt = (d: number) => { const t = new Date(Date.UTC(2027, 2, 15 + d)); return [t.getUTCDate(), t.toLocaleString('en', { month: 'long', timeZone: 'UTC' })] as const; };
const DAYS = 104, LONGEST = 21, SHIP = 66;
const WEEKS = Array.from({ length: 31 }, (_, i) => (i - 8) * 7).filter((d) => dayAt(d + 1)[0] !== 1);
const MONTHS = Array.from({ length: 220 }, (_, i) => i - 60).filter((d) => dayAt(d)[0] === 1);
const list = (n: number, of: (i: number) => unknown) => Array.from({ length: n }, (_, i) => of(i)).join('<br>');

/** Light on a round bar, from its upper edge to its lower one. On dyed metal the shine has the colour of the dye. */
const round = (c: string) => `linear-gradient(${[[0.34, 0], [0.74, 13], [0.5, 19], [0.2, 33], [0, 48], [-0.1, 64], [-0.42, 90], [-0.24, 100]].map(([t, at]) => `${mix(c, t > 0 ? '#ffffff' : '#12070a', Math.abs(t))} ${at}%`).join(', ')})`;
const CHROME = '#4b565b, #f9fbfb 14%, #ffffff 24%, #b9c4c8 37%, #566268 52%, #2a3338 58%, #7f8b91 72%, #dbe2e4 88%, #6b777c';

add({
  id: 'hero-rails', kind: 'Heroes', fine: true, name: 'Plan you can pull', tags: 'saas software planning timeline gantt schedule slider drag metal aluminium knob ruler date tactile', height: 900, body: 'geist', fonts: [],
  palette: { bg: '#0f4653', ink: '#f4f8f7', accent: '#ff5a2c', soft: '#f5b83d' },
  css: ({ p, dark }) => {
    const deep = mix(p.bg, '#02090c', dark ? 0.62 : 0.66), third = dark ? mix(p.bg, '#ffffff', 0.72) : mix(p.bg, p.ink, 0.62), done = dark ? mix(p.bg, '#ffffff', 0.26) : mix(p.bg, '#02090c', 0.2);
    const tint = (c: string) => `background: ${hairs(700, 160, '.002 .74', 0.24)}, radial-gradient(70% 150% at 22% 0%, rgb(255 255 255 / 0.24), transparent 70%), ${round(c)}; color: ${on(c, '#10181b')}; text-shadow: 0 1px 0 ${on(c, '#10181b') === '#ffffff' ? 'rgb(0 0 0 / 0.35)' : 'rgb(255 255 255 / 0.4)'};`;
    return `${base(p)}${button('var(--ink)', 'var(--bg)')}${bar}
    --shine: oklch(from var(--bg) calc(l + 0.13) calc(c * 1.25) h);
    display: grid; grid-template-rows: auto 1fr auto; min-height: 56.25rem; background: ${hairs(1100, 300, '.0014 .74', dark ? 0.1 : 0.3)}, radial-gradient(75% 80% at 10% 0%, var(--shine), transparent), linear-gradient(106deg, transparent 46%, color-mix(in srgb, var(--shine) 55%, transparent) 57%, transparent 70%), linear-gradient(transparent 40%, rgb(0 0 0 / 0.26)), var(--bg);
    .wk-say { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 22.5rem); align-items: end; gap: 2rem 4rem; padding: 2.6rem var(--side) 3.1rem; }
    h1 { font-size: clamp(3.1rem, 6.1vw, 6rem); line-height: 0.95; }
    .wk-say p { font-size: 1.125rem; line-height: 1.45; }
    .wk-do { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 1.3rem; }
    .wk-board { --d: calc(100cqw / var(--span)); --span: ${DAYS}; --from: 0; --thick: 0; --pitch: 6.5rem; --tall: 4.5rem; --knob: 6.75rem; container-type: inline-size; position: relative; height: calc(var(--pitch) * 4 + 5.75rem); margin: 0 var(--side); timeline-scope: --wk-knob; animation: wk-pull linear both !important; animation-timeline: --wk-knob !important; animation-range: contain !important; }
    .wk-works { --late: calc(var(--pull) + var(--intro)); --free: calc(var(--late) + 41.65 + var(--thick)); --sail: calc(${SHIP} + max(0, var(--late) - 4.15)); position: absolute; inset: 0; transition: --late 110ms cubic-bezier(0.2, 0.8, 0.3, 1); animation: wk-over 1300ms 900ms cubic-bezier(0.5, 0, 0.2, 1) backwards; }
    .wk-works > * { position: absolute; }
    /* Slots cut through the colour down to bare metal, so that their edges shine. */
    .wk-slot { left: -100vw; right: -100vw; top: calc(var(--row) * var(--pitch)); height: calc(var(--tall) + 0.7rem); background: linear-gradient(transparent 46%, rgb(0 0 0 / 0.6) 46% 53%, rgb(255 255 255 / 0.08) 53% 54.5%, transparent 54.5% 91%, ${mix(p.bg, '#02090c', 0.22)} 91%), ${deep}; box-shadow: inset 0 0.8rem 1rem -0.2rem rgb(0 0 0 / 0.62), 0 -1.5px 0 rgb(255 255 255 / ${dark ? 0.2 : 0.5}), 0 1.5px 0 rgb(255 255 255 / ${dark ? 0.6 : 0.9}); }
    .wk-bar, .wk-rod, .wk-ship { left: calc(var(--from) * var(--d) * -1); translate: calc(var(--at) * var(--d)); }
    .wk-bar { top: calc(var(--row) * var(--pitch) + 0.35rem); display: flex; align-items: center; justify-content: space-between; gap: 0.4em; width: calc(var(--long) * var(--d)); height: var(--tall); padding: 0 0.75em 0 1.05em; border-radius: 0.5rem; font-size: clamp(0.95rem, calc(var(--d) * 1.75), 1.3125rem); font-weight: 550; letter-spacing: -0.025em; white-space: nowrap; box-shadow: inset 1px 0 0 rgb(255 255 255 / 0.45), inset -1px 0 0 rgb(0 0 0 / 0.35), 0 1px 1px rgb(0 0 0 / 0.6), 0 0.6rem 0.8rem rgb(0 0 0 / 0.5); }
    .wk-bar::before { content: ''; position: absolute; inset: 0 0.5rem; border: solid rgb(0 0 0 / 0.3); border-width: 0 1.5px; box-shadow: 1.5px 0 0 rgb(255 255 255 / 0.35), inset 1.5px 0 0 rgb(255 255 255 / 0.35); pointer-events: none; }
    .wk-tool { --at: 0; --long: 26; --row: 0; ${tint(done)} } .wk-test { --at: 12; --long: 24; --row: 1; ${tint(p.accent)} }
    .wk-radio { --at: var(--free); --long: 20; --row: 2; ${tint(p.soft)} --moved: var(--late); }
    .wk-pilot { --at: calc(47 + var(--moved) + var(--thick)); --long: 17; --row: 3; ${tint(third)} --moved: max(0, var(--late) - 5.35); }
    .wk-tool svg { width: 1.5rem; }
    .wk-by { flex: none; min-width: 2.9em; padding: 0.2em 0.4em; border-radius: 0.3rem; background: #0d1112; color: #fff; font-size: 0.8125em; font-variant-numeric: tabular-nums; line-height: 1.5; text-align: center; text-shadow: none; box-shadow: inset 0 3px 5px #000, 0 1px 0 rgb(255 255 255 / 0.5); counter-reset: wk-days calc(var(--moved, var(--late))); }
    .wk-by::before { content: '+' counter(wk-days); }
    /* The rod slides out of the orange sleeve. A line for every day, a number for every week. */
    .wk-rod { --at: calc(var(--late) + 20); top: calc(var(--pitch) + 0.35rem + var(--tall) / 2 - 1.15rem); width: calc(21 * var(--d)); height: 2.3rem; background: repeating-linear-gradient(270deg, transparent 0 calc(var(--d) * 7 - 1.5px), #10181b 0 calc(var(--d) * 7)) 0 100% / 100% 62% no-repeat, repeating-linear-gradient(270deg, transparent 0 calc(var(--d) - 1px), rgb(16 24 27 / 0.8) 0 var(--d)) 0 100% / 100% 30% no-repeat, linear-gradient(${CHROME}); box-shadow: 0 0.5rem 0.6rem rgb(0 0 0 / 0.5); }
    .wk-fence { left: calc(var(--from) * var(--d) * -1 - 0.5rem); top: calc(var(--pitch) + 1rem); bottom: 4.6rem; width: 1rem; translate: calc((var(--late) + 41) * var(--d)); background: linear-gradient(90deg, ${CHROME}); box-shadow: 0.7rem 0.5rem 0.9rem rgb(0 0 0 / 0.5); }
    .wk-fence::after { content: ''; position: absolute; top: 100%; left: 0; right: 0; height: 0.8rem; background: linear-gradient(90deg, #39444a, #cfd8db 40%, #59656b); clip-path: polygon(0 0, 100% 0, 50% 100%); }
    .wk-knob { left: calc(var(--from) * var(--d) * -1 - var(--knob) / 2); top: calc(var(--pitch) + 0.35rem + var(--tall) / 2 - var(--knob) / 2); width: var(--knob); height: var(--knob); translate: calc((var(--late) + 41) * var(--d)); border-radius: 50%; background: repeating-conic-gradient(#20282c 0 2deg, #e6ebed 2.6deg 3.6deg, #7b878d 4.4deg 5deg); box-shadow: 0 0 0 1px rgb(0 0 0 / 0.5), 0 0.25rem 0.4rem rgb(0 0 0 / 0.5), 0.4rem 1.3rem 1.6rem rgb(0 0 0 / 0.6); }
    .wk-knob::before { content: ''; position: absolute; inset: 0.5rem; border-radius: inherit; background: conic-gradient(from 18deg, #ffffff, #8d999f 11%, #dfe5e7 21%, #76828a 33%, #f3f6f6 47%, #98a4aa 58%, #e9eef0 70%, #6d7980 84%, #ffffff); box-shadow: 0 0 0 1.5px rgb(20 28 32 / 0.7), inset 0 1px 1px #fff; }
    .wk-knob::after { content: ''; position: absolute; inset: 0; margin: auto; width: 2.3rem; height: 2.3rem; border-radius: 50%; background: radial-gradient(circle at 34% 26%, rgb(255 255 255 / 0.75), transparent 34%), radial-gradient(circle at 60% 80%, rgb(0 0 0 / 0.3), transparent 60%), var(--accent); box-shadow: 0 0 0 2px rgb(20 28 32 / 0.55), 0 1px 0 3px rgb(255 255 255 / 0.7); }
    /* The slider itself lies over the knob and cannot be seen. How far it is pulled comes out of its thumb, as a timeline. */
    .wk-track { position: absolute; z-index: 3; top: calc(var(--pitch) + 0.35rem + var(--tall) / 2 - var(--knob) / 2); left: calc((41 - var(--from)) * var(--d) - var(--knob) / 2); width: calc(${LONGEST} * var(--d) + var(--knob)); height: var(--knob); overflow: hidden; border-radius: 99rem; }
    .wk-track input { display: block; width: 100%; height: 100%; margin: 0; appearance: none; background: none; opacity: 0; cursor: grab; touch-action: pan-y; }
    .wk-track input:active { cursor: grabbing; }
    .wk-track input::-webkit-slider-runnable-track { height: 100%; }
    .wk-track input::-webkit-slider-thumb { appearance: none; width: var(--knob); height: var(--knob); view-timeline: --wk-knob inline; }
    .wk-track input::-moz-range-thumb { width: var(--knob); height: var(--knob); border: 0; view-timeline: --wk-knob inline; }
    .wk-board:has(input:focus-visible) .wk-knob { outline: 3px solid var(--ink); outline-offset: 4px; }
    .wk-hint { top: calc(var(--pitch) + 0.35rem); left: calc((67 - var(--from)) * var(--d)); isolation: isolate; height: var(--tall); display: flex; align-items: center; gap: 0.6rem; font-size: 1.0625rem; font-weight: 500; white-space: nowrap; color: rgb(255 255 255 / 0.88); } .wk-hint b { font-weight: 500; } .wk-hint::before { content: ''; position: absolute; z-index: -1; inset: 1.5rem -0.75rem; background: ${deep}; }
    .wk-hint svg { width: 1.7rem; }
    .wk-ship { --at: calc(var(--sail) + var(--thick)); top: calc(2 * var(--pitch) - 0.55rem); width: calc(18 * var(--d)); height: calc(var(--pitch) + var(--tall) + 1.8rem); border-radius: 0.65rem; background: ${hairs(500, 260, '.002 1', 0.5)}, linear-gradient(165deg, #ffffff, #dfe5e6 45%, #b4bfc2); color: #12191c; box-shadow: inset 0 1.5px 0 #ffffff, inset 1.5px 0 0 rgb(255 255 255 / 0.7), inset 0 -2px 2px rgb(0 20 26 / 0.35), 0 0 0 1px rgb(0 0 0 / 0.45), 0 2px 3px rgb(0 0 0 / 0.5), 0.5rem 1.6rem 2rem rgb(0 0 0 / 0.6); }
    .wk-ship b { position: absolute; left: 1.05rem; top: 0.55rem; font-size: 1.25rem; font-weight: 600; letter-spacing: -0.03em; line-height: 1.8rem; text-shadow: 0 1px 0 #fff; }
    .wk-drum { --go: round(var(--sail) - ${SHIP}, 1); position: absolute; overflow: hidden; line-height: 1; text-align: center; }
    .wk-drum i { position: absolute; left: 0; right: 0; font-style: normal; transition: translate 280ms cubic-bezier(0.3, 1.3, 0.5, 1); }
    .wk-month { right: 0.95rem; top: 0.55rem; width: 3.4rem; height: 1.8rem; font-size: 1.25rem; font-weight: 600; letter-spacing: -0.03em; line-height: 1.8rem; text-align: right; text-shadow: 0 1px 0 #fff; } .wk-month i { translate: 0 calc(clamp(0, var(--go) - 11, 1) * -1.8rem); }
    .wk-date { inset: 2.75rem 0.6rem 0.6rem; border-radius: 0.3rem; background: linear-gradient(#a3adae, #f3f5f1 26%, #fffffb 52%, #eceeea 74%, #9ea8a9); box-shadow: 0 1px 0 #fff, 0 -1px 0 rgb(0 20 26 / 0.5); font-size: min(8rem, calc(var(--d) * 10.6)); font-weight: 500; letter-spacing: -0.065em; line-height: 1.6; font-variant-numeric: tabular-nums; }
    .wk-date::after { content: ''; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0.5rem 0.6rem -0.1rem rgb(0 20 26 / 0.62), inset 0 -0.3rem 0.5rem -0.2rem rgb(0 20 26 / 0.35), inset 2px 0 4px rgb(0 20 26 / 0.35); }
    .wk-date i { left: -0.065em; top: calc(50% - 0.813em); translate: 0 calc(var(--go) * -1.6em); }
    /* A steel rule along the foot, one line a day. */
    .wk-rule { left: calc((-70 - var(--from)) * var(--d)); right: -100vw; bottom: 0; height: 4.6rem; background: repeating-linear-gradient(90deg, #10181b 0 1.25px, transparent 1.25px calc(var(--d) * 7)) 0 0 / 100% 1.5rem no-repeat, repeating-linear-gradient(90deg, rgb(16 24 27 / 0.75) 0 1px, transparent 1px var(--d)) 0 0 / 100% 0.75rem no-repeat, ${hairs(900, 200, '.003 .7', 0.5)}, linear-gradient(#fdfefe, #dfe5e7 12%, #c4ced1 60%, #96a3a8); box-shadow: 0 -1px 0 rgb(0 0 0 / 0.55), 0 -0.5rem 0.8rem rgb(0 0 0 / 0.3), inset 0 1.5px 0 #fff; }
    .wk-day, .wk-name { bottom: 0; left: calc((var(--on) - var(--from)) * var(--d)); color: #10181b; line-height: 1; }
    .wk-day { bottom: 1.85rem; margin-left: 0.35rem; font-size: 0.8125rem; font-weight: 550; font-variant-numeric: tabular-nums; } .wk-name { bottom: 0; height: 4.6rem; padding: 3.05rem 0 0 0.35rem; border-left: 1.5px solid #10181b; font-size: 1rem; font-weight: 600; letter-spacing: -0.02em; }
    .wk-slip { left: calc((${SHIP} - var(--from)) * var(--d)); bottom: 3.85rem; width: calc((var(--sail) - ${SHIP}) * var(--d)); height: 0.75rem; background: #d8371c; mix-blend-mode: multiply; }
    /* Without timelines for a slider, the plan slips and recovers by itself. */
    @supports not (animation-timeline: view()) { .wk-track, .wk-hint { display: none; } .wk-works { animation: wk-over 9s 900ms cubic-bezier(0.5, 0, 0.2, 1) infinite alternate; } }
    /* Narrower, the names stand above the bars. On a phone the scale starts in April, and the date has a slot to itself. */
    @media (max-width: 60rem) {
      .wk-say { grid-template-columns: minmax(0, 1fr); gap: 1.4rem; padding-bottom: 3.4rem; } .wk-say p { max-width: 34rem; }
      .wk-board { --thick: 0.5; --tall: 3.25rem; --pitch: 6rem; --knob: 5.5rem; }
      .wk-bar { padding: 0 0.7rem; justify-content: end; font-size: 0; } .wk-bar::after { content: attr(data-name); position: absolute; left: 0; bottom: calc(100% + 0.6rem); padding-left: var(--off, 0); color: var(--ink); font-size: 1rem; line-height: 1.3; text-shadow: none; } .wk-by { font-size: 1rem; }
      --off: 0; .wk-radio, .wk-pilot { --off: 0.35rem; } .wk-hint { left: auto; right: 0; } .wk-ship b, .wk-month { font-size: 1.0625rem; } .wk-ship b { left: 0.8rem; } .wk-month { right: 0.7rem; }
    }
    @media (max-width: 44rem) {
      min-height: 0;
      .wk-say { padding-top: 1.4rem; } h1 { font-size: clamp(2.6rem, 12.4vw, 4.6rem); }
      .wk-board { --span: 84; --from: 19; --thick: 0.95; --tall: 2.9rem; --pitch: 5.5rem; --knob: 4.75rem; height: calc(var(--pitch) * 4 + 11.2rem); }
      .wk-tool { --at: 19; --long: 18; } .wk-test { --at: 19; --long: 17; } .wk-bar { padding: 0 0.35rem; } .wk-bar::before { inset: 0 0.3rem; } .wk-by { font-size: 0.875rem; } .wk-tool svg { width: 1.25rem; margin-right: 0.3rem; }
      .wk-hint { top: 0.35rem; font-size: 1rem; } .wk-hint span { display: none; }
      .wk-rod { top: calc(var(--pitch) + 0.35rem + var(--tall) / 2 - 0.85rem); height: 1.7rem; } .wk-fence { width: 0.75rem; margin-left: 0.125rem; }
      .wk-ship { top: calc(4 * var(--pitch) - 0.9rem); width: calc(18 * var(--d) + 1rem); min-width: 5.4rem; height: 7rem; } .wk-ship b, .wk-month { font-size: 0.875rem; top: 0.15rem; } .wk-ship b { left: 0.5rem; } .wk-month { right: 0.45rem; } .wk-date { inset: 2.05rem 0.4rem 0.4rem; font-size: 3.4rem; }
    }`;
  },
  after: `@property --pull { syntax: '<number>'; inherits: true; initial-value: 7; }
@property --intro { syntax: '<number>'; inherits: true; initial-value: 0; }
@property --late { syntax: '<number>'; inherits: true; initial-value: 7; }
@property --go { syntax: '<number>'; inherits: true; initial-value: 0; }
@keyframes wk-pull { from { --pull: ${LONGEST}; } to { --pull: 0; } }
@keyframes wk-over { from { --intro: -7; } }`,
  html: () => `
    <section class="wk-hero-rails">
      ${menu('noon', 'Meridian', ['Product', 'Customers', 'Pricing', 'Changelog'], 'Sign in', 'Book a demo')}
      <div class="wk-say">
        <h1>One plan that moves with the work</h1>
        <div>
          <p>Meridian puts hardware, firmware and launch on one timeline. When a date slips, everything after it moves too.</p>
          <div class="wk-do"><a class="wk-btn" href="#">Start planning ${icon('arrow')}</a><a class="wk-btn wk-soft" href="#">See a sample plan</a></div>
        </div>
      </div>
      <div class="wk-board">
        <div class="wk-works">
          ${[0, 1, 2, 3].map((r) => `<div class="wk-slot" style="--row:${r}"></div>`).join('')}
          <div class="wk-hint" aria-hidden="true"><svg viewBox="0 0 24 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6h20M6 1.5 1.5 6 6 10.500M18 1.500 22.500 6 18 10.500"/></svg><b>Drag the knob<span> and see what moves</span></b></div>
          <div class="wk-rod"></div>
          <div class="wk-bar wk-tool" data-name="Tooling">Tooling${icon('check')}</div>
          <div class="wk-bar wk-test" data-name="Thermal tests">Thermal tests<span class="wk-by"></span></div>
          <div class="wk-bar wk-radio" data-name="Radio approval">Radio approval<span class="wk-by"></span></div>
          <div class="wk-bar wk-pilot" data-name="Pilot">Pilot<span class="wk-by"></span></div>
          <div class="wk-rule"></div>
          ${WEEKS.map((d) => `<span class="wk-day" style="--on:${d}">${dayAt(d)[0]}</span>`).join('')}
          ${MONTHS.map((d) => `<span class="wk-name" style="--on:${d}">${dayAt(d)[1]}</span>`).join('')}
          <div class="wk-slip"></div>
          <div class="wk-fence"></div>
          <div class="wk-ship"><b>Ships</b><div class="wk-drum wk-month" aria-hidden="true"><i>May<br>June</i></div><div class="wk-drum wk-date" aria-hidden="true"><i>${list(20, (i) => dayAt(SHIP + i)[0])}</i></div></div>
          <div class="wk-knob"></div>
        </div>
        <div class="wk-track"><input type="range" min="0" max="${LONGEST}" step="1" value="7" aria-label="Days the thermal tests run over"></div>
      </div>
    </section>`,
});
