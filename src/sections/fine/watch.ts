import { add } from '../kit.ts';
import { bar, base, button, menu } from './parts.ts';

// A hand-wound movement drawn in code. The train is a real one: 64/8 and 60/8 make sixty turns of the fourth
// wheel for one of the centre wheel, and 70/7 into 15 teeth makes five beats a second.

const n = (v: number) => +v.toFixed(1);
const at = (a: number, r: number) => `${n(r * Math.cos(a))} ${n(r * Math.sin(a))}`;
/** Teeth with rounded shoulders, as cut for a wheel that turns a pinion. */
const teeth = (z: number, r: number, deep: number) => {
  const step = (Math.PI * 2) / z;
  return `M${Array.from({ length: z }, (_, i) => { const a = i * step; return `${at(a, r - deep)}L${at(a + step * 0.13, r - deep * 0.25)}L${at(a + step * 0.25, r)}L${at(a + step * 0.37, r - deep * 0.25)}L${at(a + step * 0.5, r - deep)}`; }).join('L')}z`;
};
/** Openings between the arms of a wheel. */
const crossing = (arms: number, inner: number, outer: number, arm: number) => Array.from({ length: arms }, (_, i) => {
  const [a, b] = [(i / arms) * Math.PI * 2, ((i + 1) / arms) * Math.PI * 2];
  const [p, q] = [arm / 2 / outer, arm / 2 / inner];
  return `M${at(a + p, outer)}A${outer} ${outer} 0 0 1 ${at(b - p, outer)}L${at(b - q, inner)}A${inner} ${inner} 0 0 0 ${at(a + q, inner)}z`;
}).join('');
const wheel = (z: number, r: number, deep: number, arms = 5) => `<path fill="url(#wk-gold)" fill-rule="evenodd" stroke="#7d5a22" stroke-width=".7" d="${teeth(z, r, deep)}${crossing(arms, r * 0.24, r * 0.78, r * 0.085)}"/><g fill="none" stroke="#fff3cf" stroke-opacity=".5" stroke-width=".6"><circle r="${n(r * 0.8)}"/><circle r="${n(r * 0.89)}"/></g>`;
/** The escape wheel: fifteen teeth that lean into the turn. */
const club = (r: number) => `M${Array.from({ length: 15 }, (_, i) => { const a = (i / 15) * Math.PI * 2; return `${at(a, r * 0.72)}L${at(a + 0.17, r)}L${at(a + 0.24, r * 0.95)}L${at(a + 0.16, r * 0.72)}`; }).join('L')}z`;
/** A flat spring: half circles, each a little wider than the last. */
const spiral = (turns: number, from: number, to: number) => {
  const grow = (to - from) / (turns * 2);
  let x = from;
  return `M${from} 0${Array.from({ length: turns * 2 }, (_, i) => { const r = from + grow * (i + 0.5); x += (i % 2 ? 2 : -2) * r; return `A${n(r)} ${n(r)} 0 0 1 ${n(x)} 0`; }).join('')}`;
};

/** Where everything stands on a plate a thousand wide: x, y, half its size. */
const PLACE = { centre: [500, 480, 127], third: [640, 468, 106], fourth: [630, 585, 99], escape: [538, 638, 54], fork: [463, 665, 50], ratchet: [345, 330, 126], crown: [512, 232, 72], balance: [370, 690, 146] } as const;
type Part = keyof typeof PLACE;
const part = (id: Part, inside: string) => `<svg class="wk-part wk-${id}" viewBox="${-PLACE[id][2]} ${-PLACE[id][2]} ${PLACE[id][2] * 2} ${PLACE[id][2] * 2}">${inside}</svg>`;
const screw = (x: number, y: number, r = 13, turn = 30) => `<g transform="translate(${x} ${y}) rotate(${turn})"><circle r="${r + 2.5}" fill="#4b5056"/><circle r="${r}" fill="url(#wk-blue)"/><path d="M${-r + 1} 0H${r - 1}" stroke="#050b1c" stroke-width="3.2"/><path d="M${-r + 1} 1.9H${r - 1}" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/></g>`;
const jewel = (id: Part, r = 13) => `<g transform="translate(${PLACE[id][0]} ${PLACE[id][1]})"><circle r="${r + 6}" fill="url(#wk-gold)" stroke="#7d5a22" stroke-width=".8"/><circle r="${r}" fill="url(#wk-ruby)"/><circle r="${r * 0.32}" fill="#e9ecef" stroke="#4a0615" stroke-width="1.5"/><path d="M${-r * 0.6} ${-r * 0.3}A${r * 0.7} ${r * 0.7} 0 0 1 ${n(r * 0.1)} ${n(-r * 0.68)}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.8" stroke-linecap="round"/></g>`;
const RIM = (a: number, r: number) => { const t = (a / 180) * Math.PI; return `${n(500 + r * Math.cos(t))} ${n(500 + r * Math.sin(t))}`; };

add({
  id: 'hero-watch', kind: 'Heroes', fine: true, name: 'Watch movement that runs', tags: 'watch luxury jewellery product mechanical gears clock craft horology steel gold animated', height: 900, fonts: ['jost'], body: 'jost',
  palette: { bg: '#e2e5e6', ink: '#14181b', accent: '#2450b4', soft: '#c6cbce' },
  css: ({ p }) => `${base(p)}${button('var(--ink)', 'var(--bg)')}${bar}
    height: 56.25rem; font-size: 1.125rem; letter-spacing: 0;
    h1 { font-weight: 400; letter-spacing: -0.035em; }
    .wk-nav { font-size: 1rem; }
    .wk-nav nav { flex: none; }
    .wk-copy { position: relative; z-index: 3; display: grid; justify-items: start; gap: 1.5rem; width: min(31rem, 100%); padding: 12.5rem 0 0; margin-left: var(--side); }
    h1 { max-width: 8ch; font-size: clamp(3.25rem, 6.6vw, 6rem); line-height: 1.03; }
    .wk-copy p { max-width: 34ch; font-size: 1.25rem; line-height: 1.45; text-wrap: pretty; }
    .wk-do { display: flex; flex-wrap: wrap; gap: 0.6rem; }
    .wk-btn { border-radius: 999px; padding: 0 1.4rem; font-size: 1rem; font-weight: 500; }
    .wk-true { position: absolute; z-index: 3; left: var(--side); bottom: 2.5rem; font-size: 1rem; color: var(--quiet); }
    .wk-watch { position: absolute; left: max(40%, calc(50% - 9rem)); top: 50%; width: 66rem; height: 66rem; margin-top: -32rem; border-radius: 50%; background: conic-gradient(from 20deg, #f9fafb, #8a9198 9%, #e9ecee 17%, #747b82 28%, #f4f5f6 37%, #a4aab0 46%, #eef0f1 54%, #6d747b 66%, #fbfbfc 75%, #969da4 85%, #dfe2e5 93%, #f9fafb); box-shadow: 0 5rem 7rem -2rem rgb(0 0 0 / 0.45), 0 0 0 1px rgb(0 0 0 / 0.25); }
    .wk-watch::before { content: ''; position: absolute; inset: 3.2%; border-radius: 50%; background: #1b1e21; box-shadow: 0 0 0 0.3rem #f3f5f6, 0 0 0 0.36rem rgb(0 0 0 / 0.4), inset 0 1.5rem 2rem rgb(0 0 0 / 0.8); }
    .wk-watch > svg { position: absolute; inset: 4%; width: 92%; height: 92%; }
    .wk-parts { position: absolute; inset: 4%; }
    .wk-parts .wk-part { position: absolute; overflow: visible; }
${Object.entries(PLACE).map(([id, [x, y, r]]) => `    .wk-${id} { left: ${n((x - r) / 10)}%; top: ${n((y - r) / 10)}%; width: ${n(r / 5)}%; }`).join('\n')}
    .wk-part { filter: drop-shadow(0 0.25rem 0.2rem rgb(0 0 0 / 0.45)); }
    .wk-part > g { transform-origin: 0 0; }
    .wk-centre { animation: wk-turn 3600s linear infinite; }
    .wk-third { animation: wk-turn 450s linear infinite reverse; }
    .wk-fourth { animation: wk-turn 60s steps(300) infinite; }
    .wk-escape { animation: wk-turn 6s steps(30) infinite reverse; }
    .wk-fork { animation: wk-rock 400ms steps(2, jump-none) infinite; }
    .wk-balance { animation: wk-swing 200ms cubic-bezier(0.37, 0, 0.63, 1) infinite alternate; }
    .wk-ratchet { transition: rotate 1500ms steps(18); } .wk-crown { transition: rotate 1500ms steps(18); }
    .wk-watch:hover .wk-ratchet { rotate: 90deg; } .wk-watch:hover .wk-crown { rotate: -157deg; }
    .wk-glass { position: absolute; inset: 3.5%; border-radius: 50%; background: linear-gradient(128deg, rgb(255 255 255 / 0.34), rgb(255 255 255 / 0.04) 24%, transparent 40%, transparent 72%, rgb(255 255 255 / 0.12)); pointer-events: none; }
    @media (max-width: 60rem) { display: flex; flex-direction: column; height: auto; padding-bottom: 5.5rem; .wk-watch { order: 1; flex: none; } .wk-copy { width: auto; margin: 0 var(--side); padding-top: 2.5rem; } .wk-watch { position: relative; left: 50%; top: 0; width: 44rem; height: 44rem; margin: 2.5rem 0 0 -13rem; max-width: none; } .wk-true { bottom: 1.75rem; } }`,
  after: '@keyframes wk-turn { to { rotate: 360deg; } }\n@keyframes wk-swing { from { rotate: -78deg; } to { rotate: 78deg; } }\n@keyframes wk-rock { from { rotate: -7deg; } to { rotate: 7deg; } }',
  html: () => `
    <section class="wk-hero-watch">
      <div class="wk-watch" role="img" aria-label="The back of a hand-wound watch, running">
        <svg viewBox="0 0 1000 1000" aria-hidden="true">
          <defs>
            <linearGradient id="wk-gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fdeabb"/><stop offset=".35" stop-color="#d6a955"/><stop offset=".6" stop-color="#f2d28c"/><stop offset="1" stop-color="#9c6f2c"/></linearGradient>
            <linearGradient id="wk-steel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbfcfc"/><stop offset=".4" stop-color="#aab0b6"/><stop offset=".62" stop-color="#eceef0"/><stop offset="1" stop-color="#838a91"/></linearGradient>
            <radialGradient id="wk-ruby" cx=".38" cy=".32" r=".8"><stop stop-color="#ff7d95"/><stop offset=".45" stop-color="#d11645"/><stop offset="1" stop-color="#5c0720"/></radialGradient>
            <radialGradient id="wk-blue" cx=".35" cy=".3" r=".9"><stop stop-color="color-mix(in oklab, var(--accent) 60%, #fff)"/><stop offset=".45" stop-color="var(--accent)"/><stop offset="1" stop-color="color-mix(in oklab, var(--accent) 45%, #000)"/></radialGradient>
            <linearGradient id="wk-stripe"><stop stop-color="#eef0f1"/><stop offset=".45" stop-color="#c3c8cc"/><stop offset=".95" stop-color="#8e959c"/><stop offset="1" stop-color="#eef0f1"/></linearGradient>
            <pattern id="wk-geneva" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><path fill="url(#wk-stripe)" d="M0 0h46v46H0z"/></pattern>
            <radialGradient id="wk-spot"><stop stop-color="#8f969c"/><stop offset=".3" stop-color="#7b8289"/><stop offset=".62" stop-color="#8b9299"/><stop offset="1" stop-color="#646b72"/></radialGradient>
            <pattern id="wk-perlage" width="24" height="20.8" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><path fill="#6d747b" d="M0 0h24v21H0z"/>${[[0, 20.8], [24, 20.8], [12, 10.4], [0, 0], [24, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="url(#wk-spot)" fill-opacity=".8"/>`).join('')}</pattern>
            <filter id="wk-bevel" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant="1.5" specularExponent="34" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="34"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s"/><feDropShadow in="SourceGraphic" dx="2" dy="9" stdDeviation="7" flood-color="#000" flood-opacity=".55" result="d"/><feComposite in="d" in2="s" operator="arithmetic" k1="0" k2="1" k3=".75" k4="0"/></filter>
            <path id="wk-rim" d="M500 962A462 462 0 0 1 500 38A462 462 0 0 1 500 962"/>
          </defs>
          <circle cx="500" cy="500" r="484" fill="url(#wk-steel)"/><circle cx="500" cy="500" r="447" fill="#5d646b"/><circle cx="500" cy="500" r="443" fill="url(#wk-perlage)"/>
          <text font-size="21" font-weight="500" letter-spacing="3.4" fill="#2b2f33"><textPath href="#wk-rim" startOffset="1%">Halden 1, hand-wound, movement 17 of 40</textPath><textPath href="#wk-rim" startOffset="38%">Twenty-one jewels, adjusted in five positions</textPath></text>
          ${(['centre', 'third', 'fourth', 'escape', 'balance'] as const).map((id) => `<circle cx="${PLACE[id][0]}" cy="${PLACE[id][1]}" r="${PLACE[id][2] + 7}" fill="#3c4248"/><circle cx="${PLACE[id][0]}" cy="${PLACE[id][1]}" r="${PLACE[id][2] + 3}" fill="#6d747b"/>`).join('')}
        </svg>
        <div class="wk-parts" aria-hidden="true">
          ${part('centre', wheel(64, 125, 11))}
          ${part('third', `${wheel(60, 104, 9)}<path fill="url(#wk-steel)" stroke="#50565c" d="${teeth(8, 16, 6)}"/>`)}
          ${part('fourth', `${wheel(70, 97, 7, 4)}<path fill="url(#wk-steel)" stroke="#50565c" d="${teeth(8, 14, 5)}"/>`)}
          ${part('fork', '<path fill="url(#wk-steel)" stroke="#4b5157" d="M-6-6 44-34l5 9L8 2l37 26-7 8-46-32-34 1-6 6-3-9 7-6z"/><path fill="url(#wk-ruby)" d="M38-37l12-4 4 11-12 4zM37 30l10 8-7 9-10-8z"/>')}
          ${part('escape', `<path fill="url(#wk-steel)" fill-rule="evenodd" stroke="#4b5157" stroke-width=".7" d="${club(52)}${crossing(4, 12, 31, 5)}"/>`)}
        </div>
        <svg viewBox="0 0 1000 1000" aria-hidden="true">
          <g filter="url(#wk-bevel)" fill="none" stroke="url(#wk-geneva)" stroke-linecap="round">
            <path fill="url(#wk-geneva)" stroke="none" d="M${RIM(176, 432)}A432 432 0 0 1 ${RIM(342, 432)}C800 322 660 306 580 318C500 332 492 420 446 456C384 502 210 506 ${RIM(176, 432)}z"/>
            <path stroke-width="50" d="M500 480C560 444 596 452 640 468S800 520 880 512"/><path stroke-width="78" d="M868 512l24-2"/>
            <path stroke-width="44" d="M538 638C566 596 596 578 630 585S744 690 796 742"/><path stroke-width="74" d="M790 738l14 14"/>
          </g>
          <g transform="translate(690 214) rotate(8)" fill="#7a5a24" text-anchor="middle"><text font-size="46" font-weight="500" letter-spacing="1">Halden</text><text y="32" font-size="19" letter-spacing="2.4">eighteen thousand</text></g>
          ${jewel('centre', 15)}${jewel('third')}${jewel('fourth')}${jewel('escape', 10)}
          ${screw(884, 512, 15, 12)}${screw(798, 746, 15, 70)}${screw(150, 420, 15, 48)}${screw(262, 176, 15, 110)}${screw(640, 118, 15, 20)}${screw(842, 326, 15, 85)}
        </svg>
        <div class="wk-parts" aria-hidden="true">
          ${part('crown', `<path fill="url(#wk-steel)" stroke="#5b6167" d="${teeth(44, 70, 8)}"/><g fill="none" stroke="#6b7279" stroke-opacity=".5">${[54, 46, 38, 30].map((r) => `<circle r="${r}"/>`).join('')}</g><circle r="22" fill="url(#wk-steel)" stroke="#5b6167"/>${screw(0, 0, 14, 40)}`)}
          ${part('ratchet', `<path fill="url(#wk-steel)" stroke="#5b6167" d="${teeth(77, 123, 8)}"/><g fill="none" stroke="#6b7279" stroke-opacity=".42">${Array.from({ length: 9 }, (_, i) => `<circle r="${106 - i * 8}"/>`).join('')}</g><circle r="34" fill="url(#wk-steel)" stroke="#5b6167"/>${screw(0, 0, 23, 15)}`)}
          ${part('balance', `<path fill="none" stroke="var(--accent)" stroke-width="1.7" d="${spiral(9, 12, 66)}"/><path fill="url(#wk-gold)" fill-rule="evenodd" stroke="#7d5a22" stroke-width=".8" d="M136 0A136 136 0 1 1-136 0A136 136 0 1 1 136 0zM119 0A119 119 0 1 0-119 0A119 119 0 1 0 119 0z"/><path fill="url(#wk-gold)" stroke="#7d5a22" stroke-width=".8" d="M-120-6H120V6H-120zM-6-120V120H6V-120z"/>${Array.from({ length: 12 }, (_, i) => `<path fill="url(#wk-gold)" stroke="#7d5a22" stroke-width=".7" transform="rotate(${i * 30 + 15})" d="M134-5h11v10h-11z"/>`).join('')}<circle r="13" fill="url(#wk-steel)" stroke="#5b6167"/>`)}
        </div>
        <svg viewBox="0 0 1000 1000" aria-hidden="true">
          <g filter="url(#wk-bevel)" fill="none" stroke="url(#wk-geneva)" stroke-linecap="round"><path stroke-width="58" d="M370 690C322 716 262 752 226 800"/><path stroke-width="92" d="M238 786l-10 12"/></g>
          ${jewel('balance', 16)}${screw(214, 796, 15, 100)}${screw(250, 822, 9, 20)}
        </svg>
        <div class="wk-glass"></div>
      </div>
      ${menu('ring', 'Halden', ['Watches', 'The workshop', 'Service', 'Visit'], 'Owners')}
      <div class="wk-copy">
        <h1>We build every watch twice</h1>
        <p>Once to set it, then again when each part has been finished by hand. The Halden 1 is 38 mm across, wound by hand, and we make forty a year.</p>
        <div class="wk-do"><a class="wk-btn" href="#">Ask for a place in 2028</a><a class="wk-btn wk-soft" href="#">Visit the workshop</a></div>
      </div>
      <p class="wk-true">Shown at its true speed, five beats a second.</p>
    </section>`,
});
