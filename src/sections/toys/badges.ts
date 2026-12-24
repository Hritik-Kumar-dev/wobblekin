import { light } from '../../lib/color.ts';
import { add, contrast, hiddenInputs, mix, shapeOf } from '../kit.ts';
import type { Palette } from '../kit.ts';
import { grain } from '../fine/parts.ts';
import { vivid } from './parts.ts';

// Three steps, three badges, one length of thread. The needle rests just past the last badge you earned, and
// sews its way to the next one when you press it.

/** The trail across the cloth, measured from the top of the list, and how far along it the needle rests. */
const DESK = 'M-40 240C70 330 150 280 280 200S430 105 510 130 610 150 660 90 760 -50 850 -30 1020 30 1170 -90 1330 -200 1480 -330';
const PHONE = 'M-30 60C10 20 60 40 97 100S90 216 170 214 292 240 293 330 280 444 210 444 98 470 97 560 100 676 180 676 330 640 430 700';
const STOPS = { desk: [30.9, 58.7, 84.5], phone: [21.8, 49.6, 78.6] };
const STEPS = [
  ['Take your time', 'Write one messy paragraph about what you want to make.'],
  ['Get clever', 'We turn it into a plan with dates, costs and a first sketch.'],
  ['Go', 'Approve it and your crew starts the same week.'],
];

/** Felt is never white: a pale page turns into the darker of its colours. */
const felt = (p: Palette) => {
  const cloth = [p.bg, p.accent, p.ink].find((c) => light(c) < 0.62) ?? p.ink;
  const words = [p.ink, p.bg, '#ffffff'].find((c) => c !== cloth && contrast(c, cloth) >= 4.5) ?? '#ffffff';
  return { cloth, words, thread: [p.accent, p.soft, p.bg].find((c) => c !== cloth && vivid(c) > 0.3 && contrast(c, cloth) > 2.4) ?? words };
};

add({
  id: 'steps-trail', kind: 'Features', name: 'Badges to sew on', tags: 'how it works process timeline onboarding steps patches embroidery needle thread', height: 792, fonts: ['capra'], toy: true,
  palette: { bg: '#6b1c37', ink: '#fff0dc', accent: '#ffc24a', soft: '#e8637a' }, style: 'patch', cast: ['snail', 'fox', 'rocket'],
  css: ({ p, cast, style }) => {
    const { cloth, words, thread } = felt(p);
    const fit = (id: string, w: number, h: number) => Math.round(Math.min(w, h * shapeOf(id, style)));
    const sizes = (w: number, h: number) => cast.map((id, i) => `li:nth-child(${i + 1}) svg { width: calc(var(--q) * ${fit(id, w, h)}); }`).join(' ');
    return `${hiddenInputs()}
    position: relative; box-sizing: border-box; overflow: hidden; container-type: inline-size; padding: 4.5rem 0; background: radial-gradient(80% 90% at 30% 10%, ${mix(cloth, '#ffffff', 0.12)}, transparent 70%), ${cloth}; color: ${words}; isolation: isolate;
    &::before { content: ''; position: absolute; z-index: -2; inset: 0; ${grain(0.62)} mix-blend-mode: overlay; }
    &::after { content: ''; position: absolute; z-index: -1; inset: 0; pointer-events: none; background: repeating-linear-gradient(90deg, ${thread} 0 5px, transparent 5px 30px) 12px 0 / 100% 22px no-repeat, linear-gradient(${thread} 0 0) 0 22px / 100% 4px no-repeat, repeating-linear-gradient(90deg, ${thread} 0 5px, transparent 5px 30px) 12px 100% / 100% 22px no-repeat, linear-gradient(${thread} 0 0) 0 calc(100% - 22px) / 100% 4px no-repeat; filter: drop-shadow(0 2px 1px rgb(0 0 0 / 0.4)); opacity: 0.9; }
    h2, ol { margin: 0 clamp(1.25rem, 6vw, 5.5rem); }
    h2 { position: relative; z-index: 1; max-width: 9.5ch; font: 400 clamp(2.9rem, 6.2vw, 5.8rem)/0.98 Caprasimo, serif; letter-spacing: -0.03em; }

    .wk-work { --q: min(100cqw / 1440, 1.4px); position: relative; }
    .wk-trail { position: absolute; z-index: 0; left: 0; top: 0; width: 100%; height: auto; overflow: visible; pointer-events: none; }
    .wk-down { display: none; }
    .wk-thread { fill: none; stroke: ${thread}; stroke-width: 6; stroke-linecap: round; stroke-dasharray: 17 13; filter: drop-shadow(0 2px 1px rgb(0 0 0 / 0.5)); }
    .wk-ghost { fill: none; stroke: ${mix(cloth, '#000000', 0.34)}; stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1 29; }
    .wk-reveal { fill: none; stroke: #ffffff; stroke-width: 26; stroke-dasharray: 100 100; stroke-dashoffset: calc(100 - var(--at)); transition: stroke-dashoffset 1500ms cubic-bezier(0.45, 0, 0.3, 1); }
    .wk-needle { offset-path: path('${DESK}'); offset-distance: calc(var(--at) * 1%); transition: offset-distance 1500ms cubic-bezier(0.45, 0, 0.3, 1); filter: drop-shadow(5px 9px 4px rgb(0 0 0 / 0.42)); }
    .wk-down .wk-needle { offset-path: path('${PHONE}'); }

    ol { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding: 0; list-style: none; text-align: center; }
    li { margin-top: calc(var(--q) * -24); }
    li:nth-child(2) { margin-top: calc(var(--q) * -136); } li:nth-child(3) { margin-top: calc(var(--q) * -264); }
    label { display: grid; place-items: center; height: calc(var(--q) * 304); cursor: pointer; -webkit-tap-highlight-color: transparent; }
    ${sizes(290, 296)}
    li svg { height: auto; transition: transform 420ms cubic-bezier(0.34, 1.6, 0.5, 1), filter 420ms; filter: drop-shadow(0 2px 1px rgb(0 0 0 / 0.45)); }
    h3 { margin-top: 0.75rem; font: 400 1.9rem/1.1 Caprasimo, serif; }
    li p { max-width: 26ch; margin: 0.6rem auto 0; font-size: 1.1rem; line-height: 1.45; }
    @media (hover: hover) { label:hover svg { transform: translateY(-6px) rotate(-3deg); filter: drop-shadow(0 16px 9px rgb(0 0 0 / 0.36)); } }
    ${STEPS.map((_, i) => `&:has(#wk-badge-${i}:checked) { .wk-trail { --at: ${STOPS.desk[i]}; } .wk-down { --at: ${STOPS.phone[i]}; } li:nth-child(n + ${i + 2}) svg { filter: drop-shadow(10px 20px 9px rgb(0 0 0 / 0.36)); } li:nth-child(${i + 1}) svg { transition-delay: 1250ms; } }`).join('\n    ')}
    &:has(#wk-badge-0:checked) li:nth-child(2) svg { transform: rotate(-9deg) translate(6px, -10px); }
    &:has(#wk-badge-0:checked, #wk-badge-1:checked) li:nth-child(3) svg { transform: rotate(11deg) translate(6px, -12px); }
    li:nth-child(n) label:active svg { transform: scale(0.96); transition: transform 80ms; }
    ${STEPS.map((_, i) => `&:has(#wk-badge-${i}:focus-visible) li:nth-child(${i + 1}) label`).join(', ')} { outline: 3px dashed ${words}; outline-offset: 0.5rem; border-radius: 1rem; }
    @media (max-width: 40rem) {
      padding-bottom: 3.5rem;
      h2 { max-width: none; }
      .wk-work { --q: 100cqw / 390; margin-top: 1rem; }
      ol { grid-template-columns: minmax(0, 1fr); text-align: left; }
      li:nth-child(n) { display: grid; grid-template: auto auto / minmax(0, 1fr) minmax(0, 1.2fr); align-content: center; align-items: center; column-gap: 1.25rem; min-height: calc(var(--q) * 230); margin: 0; }
      li:nth-child(2) { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); }
      label { grid-area: 1 / 1 / 3 / 2; height: calc(var(--q) * 152); }
      li:nth-child(2) label { grid-column: 2; }
      li h3 { grid-row: 1; align-self: end; margin: 0; }
      li p { grid-row: 2; align-self: start; margin: 0.5rem 0 0; }
      li:nth-child(odd) :is(h3, p) { grid-column: 2; }
      ${sizes(144, 150)}
      .wk-across { display: none; } .wk-down { display: block; }
    }
    @media (prefers-reduced-motion: reduce) { * { transition-duration: 1ms !important; transition-delay: 0s !important; } }`;
  },
  html: ({ art }) => {
    const trail = (name: string, d: string, box: string, scale: number) => `<svg class="wk-trail wk-${name}" viewBox="0 0 ${box}" aria-hidden="true"><linearGradient id="wk-steel-${name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#cfd8dc"/><stop offset="1" stop-color="#7b878e"/></linearGradient><mask id="wk-sewn-${name}" maskUnits="userSpaceOnUse" x="-60" y="-400" width="1600" height="1200"><path class="wk-reveal" pathLength="100" d="${d}"/></mask><path class="wk-ghost" d="${d}"/><g mask="url(#wk-sewn-${name})"><path class="wk-thread" d="${d}"/></g><g class="wk-needle"><g transform="scale(${scale})"><path fill="url(#wk-steel-${name})" d="M10-8C40-9 120-5 186 0 120 5 40 9 10 8 0 7 0-7 10-8z"/><path fill="#4b545a" d="M17-2.5h22a2.5 2.5 0 0 1 0 5H17a2.5 2.5 0 0 1 0-5z"/><path class="wk-thread" stroke-dasharray="none" d="M-8 0C2-2 8-14 20-10S34 6 24 1"/></g></g></svg>`;
    return `
    <section class="wk-steps-trail">
      ${STEPS.map(([title], i) => `<input class="wk-in" type="radio" name="wk-badge" id="wk-badge-${i}"${i ? '' : ' checked'} aria-label="${title}">`).join('')}
      <h2>From slow idea to lift-off</h2>
      <div class="wk-work">
        ${trail('across', DESK, '1440 400', 0.84)}${trail('down', PHONE, '390 690', 0.6)}
        <ol>
          ${STEPS.map(([title, text], i) => `<li><label for="wk-badge-${i}">${art(i)}</label><h3>${title}</h3><p>${text}</p></li>`).join('\n          ')}
        </ol>
      </div>
    </section>`;
  },
});
