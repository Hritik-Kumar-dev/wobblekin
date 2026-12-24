import { light, mix as blend } from '../../lib/color.ts';
import { rng } from '../../lib/geometry.ts';
import { actions, add, hiddenInputs, mix, nav, navCss, on } from '../kit.ts';
import { pairCss, vivid } from './parts.ts';

// One enormous ball of fur, and five clubs for it to join. It dresses for each of them, and watches where you point.

const r = (v: number) => +v.toFixed(1);
const DARK = '#1a0a2c';

/** Hair by hair, from the outside in, lit from the upper left. Hairs point outwards at the edge and hang down at the front. */
function fur(cx: number, cy: number, size: number, hex: string, floor: number) {
  const rand = rng('fluffle');
  const tones = [-0.66, -0.46, -0.28, -0.12, 0.06, 0.24, 0.44].map((t) => (t < 0 ? blend(hex, '#120636', -t) : blend(hex, '#ffffff', t)));
  let out = `<circle cx="${cx}" cy="${cy}" r="${size}" fill="${tones[1]}" stroke="none"/>`;
  for (let ring = size; ring > 8; ring -= 24) {
    const count = Math.max(5, Math.round((ring * 2 * Math.PI) / 15));
    const rows = tones.map(() => '');
    for (let i = 0; i < count; i++) {
      const a = ((i + rand()) / count) * 2 * Math.PI;
      const far = ring + (rand() - 0.5) * 20;
      const [ux, uy] = [Math.cos(a), Math.sin(a)];
      const [x, y] = [cx + ux * far, cy + uy * far];
      const k = Math.min(1, far / size);
      const lit = -0.42 * ux * k - 0.66 * uy * k + 0.62 * Math.sqrt(Math.max(0, 1 - k * k));
      const tone = Math.max(0, Math.min(6, Math.round((lit * 0.62 + 0.36) * 6 + (rand() - 0.5) * 2.2)));
      let [dx, dy] = [ux * k + (rand() - 0.5) * 0.8, uy * k + (1 - k) * 0.9 + (rand() - 0.5) * 0.5];
      const [long, bend] = [30 + 26 * k + rand() * 16, (rand() - 0.5) * 22];
      const l = Math.hypot(dx, dy) || 1;
      [dx, dy] = [dx / l, dy / l];
      if (y > floor) continue;
      rows[tone] += `M${Math.round(x)} ${Math.round(y)}q${Math.round((dx * long) / 2 - dy * bend)} ${Math.round((dy * long) / 2 + dx * bend)} ${Math.round(dx * long)} ${Math.round(dy * long)}`;
    }
    out += rows.map((d, i) => d && `<path stroke="${tones[i]}" d="${d}"/>`).join('');
  }
  return `<g fill="none" stroke-width="9.5" stroke-linecap="round">${out}</g>`;
}

const EYES = [280, 440];
const star = (x: number, y: number, size: number) => `M${Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5 - Math.PI / 2;
  const k = i % 2 ? size * 0.56 : size;
  return `${r(x + Math.cos(a) * k)} ${r(y + Math.sin(a) * k)}`;
}).join('L')}z`;
const flower = (x: number, y: number, size: number, hex: string) => `<g transform="translate(${x} ${y})scale(${size})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-13" rx="10" ry="13" fill="${hex}" stroke="${mix(hex, '#5a0020', 0.25)}" stroke-width="1.5" transform="rotate(${a})"/>`).join('')}<circle r="8" fill="#ffd23f"/><circle cx="-2" cy="-2.500" r="3" fill="#fff3b8"/></g>`;
const moth = 'M0-9C-8-30-40-32-44-14-46-2-24 6-8 4-26 10-24 28-14 28-4 28-1 12 0 4z';

const CLUBS: { name: string; line: string; hat: string; mouth: string }[] = [
  {
    name: 'Mushroom walks', line: 'Sundays at seven. Bring a basket, and somebody who knows which ones.',
    hat: `<path d="M136 214Q360 300 584 214 566 262 360 276 154 262 136 214z" fill="#f7e8cf"/><path d="M168 236l30 14M212 248l22 13M262 258l14 12M312 264l6 11M360 266v10M408 264l-6 11M458 258l-14 12M508 248l-22 13M552 236l-30 14" stroke="#d9bd94" stroke-width="4" stroke-linecap="round"/><path d="M134 216C104 74 226-4 360-4S616 74 586 216Q360 282 134 216z" fill="url(#wk-cap)"/><g fill="#fffaf0"><ellipse cx="264" cy="66" rx="42" ry="28" transform="rotate(-24 264 66)"/><ellipse cx="404" cy="104" rx="47" ry="38"/><ellipse cx="510" cy="72" rx="24" ry="17" transform="rotate(34 510 72)"/><ellipse cx="206" cy="160" rx="38" ry="31" transform="rotate(-14 206 160)"/><ellipse cx="312" cy="196" rx="30" ry="22"/><ellipse cx="536" cy="172" rx="33" ry="29" transform="rotate(16 536 172)"/><ellipse cx="438" cy="216" rx="24" ry="16"/><ellipse cx="358" cy="24" rx="24" ry="12"/></g><path d="M168 128C196 56 258 22 322 14" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="12" stroke-linecap="round"/>
        <g transform="translate(26 412)"><path d="M26 74C30-26 158-26 162 74" fill="none" stroke="#8a5326" stroke-width="13"/><path d="M26 74C30-26 158-26 162 74" fill="none" stroke="#c78a4c" stroke-width="6" stroke-dasharray="12 7"/><g stroke="none"><path d="M58 78V44h26v34z" fill="#f6e6cd"/><path d="M32 52C32 18 108 18 108 52q-38 14-76 0z" fill="#b5713b"/><path d="M110 78V52h20v26z" fill="#fff4e0"/><path d="M92 58c0-30 58-30 58 0q-29 10-58 0z" fill="#e63b36"/><circle cx="112" cy="46" r="5" fill="#fff"/><circle cx="130" cy="50" r="4" fill="#fff"/></g><path d="M8 74h172l-18 122H26z" fill="#c68747"/><path d="M8 74h172l-18 122H26z" fill="url(#wk-weave)"/><path d="M0 66h188v22H0z" fill="#dda565"/><path d="M4 77h180" stroke="#a5682f" stroke-width="6" stroke-dasharray="14 8"/></g>`,
    mouth: '<path d="M272 474Q360 508 448 474 440 574 360 574 280 574 272 474z" fill="#3a0a1f"/><path d="M302 548Q360 506 418 548 398 574 360 574 322 574 302 548z" fill="#ff6f8f"/><path d="M330 492q30 6 60 0l-4 20q-26 6-52 0z" fill="#fff"/>',
  },
  {
    name: 'Bad karaoke', line: 'Thursdays, late. Singing well is frowned on.',
    hat: `<path d="M196 330L70 296M524 330l126-34" stroke="#b47a12" stroke-width="16" stroke-linecap="round"/><path d="M334 344q26-18 52 0" fill="none" stroke="#e0a324" stroke-width="18"/>${EYES.map((x) => `<path d="${star(x, 356, 112)}" fill="url(#wk-gilt)" stroke="#a96f0c" stroke-width="5" stroke-linejoin="round"/><path d="${star(x, 356, 82)}" fill="url(#wk-lens)" stroke="#8d5a08" stroke-width="4" stroke-linejoin="round"/><path d="M${x - 40} 372l50-52M${x - 14} 380l34-35" stroke="#fff" stroke-opacity="0.75" stroke-width="10" stroke-linecap="round"/>`).join('')}
        <g class="wk-mic"><path d="M478 536L660 640" stroke="#22252c" stroke-width="42" stroke-linecap="round"/><path d="M484 526L660 626" stroke="#6b7280" stroke-width="8" stroke-linecap="round"/><path d="M492 504l-34 58" stroke="#c9d0d6" stroke-width="15" stroke-linecap="round"/><circle cx="446" cy="512" r="50" fill="url(#wk-mesh)"/><path d="M402 492l78 62M396 516l58 46M414 474l78 62M434 463l62 50M424 466l-28 48M452 462l-44 82M476 472l-44 88M492 492l-34 66" stroke="#5a636b" stroke-width="3" stroke-opacity="0.75"/></g>
        ${[[70, 250, 0], [610, 190, 1], [668, 330, 0], [30, 380, 1]].map(([x, y, k], i) => `<g class="wk-note" style="--d:${-i * 0.7}s" transform="translate(${x} ${y})"><path d="${k ? 'M0 0V-52l40-10V-10' : 'M0 0V-54q8 18 26 24'}" fill="none" stroke="#ffd23f" stroke-width="8" stroke-linejoin="round"/><ellipse cx="-9" cy="2" rx="13" ry="10" fill="#ffd23f"/>${k ? '<ellipse cx="31" cy="-8" rx="13" ry="10" fill="#ffd23f"/>' : ''}</g>`).join('')}`,
    mouth: '<g class="wk-sing"><path d="M288 500C288 456 432 456 432 500S408 592 360 592 288 544 288 500z" fill="#3a0a1f"/><path d="M308 562Q330 520 360 534 390 520 412 562 392 592 360 592 328 592 308 562z" fill="#ff6f8f"/><path d="M312 480q48-18 96 0l-6 18q-42-12-84 0z" fill="#fff"/></g>',
  },
  {
    name: 'Competitive napping', line: 'Every afternoon. The record is four hours and nobody has claimed it.',
    hat: `<path d="M176 196C214 40 420-40 556 60 640 122 664 214 652 318 622 236 580 210 540 206 480 120 236 118 176 196z" fill="#fff6e6"/><g clip-path="url(#wk-night)"><path d="M196 226L300-10M286 200L404-30M372 190L500-10M456 200L590 30M530 230L660 80M580 262L690 170" stroke="#e8413c" stroke-width="38"/><path d="M180 190C240 30 420-30 550 64" fill="none" stroke="#fff" stroke-opacity="0.4" stroke-width="26"/></g><path d="M150 246C196 128 524 128 570 246L584 200C526 82 194 82 136 200z" fill="#fffdf6" stroke="#dccfb8" stroke-width="4" stroke-linejoin="round"/><path d="M160 214C214 112 506 112 560 214" fill="none" stroke="#e6dac2" stroke-width="5" stroke-dasharray="3 15" stroke-linecap="round"/><g fill="#fffdf6" stroke="#dccfb8" stroke-width="4"><path d="M652 300c22-8 40 4 40 20 18 8 18 30 2 38 0 18-20 26-34 16-14 12-36 4-36-14-18-6-20-30-4-38-2-18 16-30 32-22z"/></g>
        <g transform="translate(36 424)"><path d="M36 24C-14 20-6 92 54 90M128 24C178 20 170 92 110 90" fill="none" stroke="#c98a12" stroke-width="14"/><path d="M28 6h108C138 84 118 116 98 122v26h28v32H38v-32h28v-26C46 116 26 84 28 6z" fill="url(#wk-gilt)" stroke="#a96f0c" stroke-width="4" stroke-linejoin="round"/><path d="M46 18q2 56 22 78" fill="none" stroke="#fffbe0" stroke-width="9" stroke-linecap="round"/><path d="${star(82, 56, 26)}" fill="#fff3b8" stroke="#b8790f" stroke-width="3"/></g>
        ${[[560, 440, 54], [606, 384, 40], [640, 344, 28]].map(([x, y, s], i) => `<path class="wk-z" style="--d:${-i * 1.1}s" d="M${x} ${y}h${s}l${-s} ${s}h${s}" fill="none" stroke="#fffdf6" stroke-width="${s / 4.4}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`,
    mouth: '<ellipse cx="360" cy="500" rx="26" ry="22" fill="#3a0a1f"/><g class="wk-snore"><circle cx="404" cy="520" r="46" fill="#ffffff" fill-opacity="0.3" stroke="#ffffff" stroke-width="4"/><path d="M380 504q6-18 24-20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>',
  },
  {
    name: 'Moth watching', line: 'After dark. Bring a lamp and wear something boring.',
    hat: `<path d="M62 344C110 196 262 172 360 172S610 196 658 344" fill="none" stroke="#22252c" stroke-width="40"/><path d="M62 344C110 196 262 172 360 172S610 196 658 344" fill="none" stroke="#ffd23f" stroke-width="6"/><path d="M360 178V100" stroke="#22252c" stroke-width="34"/><g><path d="M298 142h124q14 0 14 14v66q0 14-14 14H298q-14 0-14-14v-66q0-14 14-14z" fill="#3b414b"/><circle cx="360" cy="189" r="50" fill="#14161b"/><circle cx="360" cy="189" r="41" fill="url(#wk-bulb)"/></g>
        ${[[180, 60, 0.9, -20], [532, 34, 1.15, 14], [610, 172, 0.7, 40], [92, 190, 0.75, -46]].map(([x, y, s, a], i) => `<g transform="translate(${x} ${y})rotate(${a})scale(${s})"><g class="wk-moth" style="--d:${-i * 1.3}s"><g class="wk-wing"><path d="${moth}" fill="#ecdcc0"/><circle cx="-26" cy="-12" r="6" fill="#a9805a"/></g><g transform="scale(-1 1)"><g class="wk-wing"><path d="${moth}" fill="#ecdcc0"/><circle cx="-26" cy="-12" r="6" fill="#a9805a"/></g></g><path d="M0-14v36M-3-16q-5-12-12-14M3-16q5-12 12-14" fill="none" stroke="#7a5a3c" stroke-width="6" stroke-linecap="round"/></g></g>`).join('')}`,
    mouth: '<path d="M318 492Q360 508 402 492 402 552 360 552 318 552 318 492z" fill="#3a0a1f"/><path d="M332 538q28-24 56 0-10 14-28 14t-28-14z" fill="#ff6f8f"/>',
  },
  {
    name: 'Cold swimming', line: 'All January. The tea afterwards is the point.',
    hat: `<path d="M92 300C70 112 212 44 360 44S650 112 628 300Q360 214 92 300z" fill="url(#wk-rubber)"/><path d="M150 200C176 118 250 82 330 74" fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="14" stroke-linecap="round"/><path d="M92 300Q360 214 628 300" fill="none" stroke="#d99a12" stroke-width="9"/>${flower(214, 172, 1.7, '#ff5b8a')}${flower(300, 122, 1.35, '#ffffff')}${flower(404, 134, 1.9, '#ff7a3d')}${flower(500, 158, 1.45, '#ffffff')}${flower(566, 214, 1.5, '#ff5b8a')}${flower(150, 244, 1.2, '#ffffff')}
        <path d="M192 356L56 330M528 356l136-26" stroke="#14213d" stroke-width="22"/><path d="M344 340q16-10 32 0" fill="none" stroke="#14213d" stroke-width="16"/>${EYES.map((x) => `<ellipse cx="${x}" cy="358" rx="92" ry="80" fill="#7fe0ff" fill-opacity="0.34" stroke="#14213d" stroke-width="17"/><path d="M${x - 58} 344q14-38 52-44" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`).join('')}`,
    mouth: '<g class="wk-chatter"><rect x="300" y="476" width="120" height="48" rx="22" fill="#fff" stroke="#3a0a1f" stroke-width="9"/><path d="M304 500h112M324 478v44M348 478v44M372 478v44M396 478v44" stroke="#3a0a1f" stroke-width="5"/></g>',
  },
];
const LOOK = { cols: 9, rows: 5 };

add({
  id: 'hero-crowd', kind: 'Heroes', name: 'Monster of many hobbies', tags: 'community event social fluffy face fur monster fun centered clubs dress up', height: 860, fonts: ['bagel'], toy: true,
  palette: { bg: '#ffb7d2', ink: '#1d1030', accent: '#2b59ff', soft: '#ffffff' },
  css: ({ p, dark }) => {
    const night = { bg: mix(p.bg, '#0b1a30', 0.93), ink: '#ffffff' };
    const room = { bg: mix(p.bg, '#4a0a1c', 0.94), ink: '#ffffff' };
    const dusk = dark ? mix(p.bg, '#a8691c', 0.5) : mix(p.bg, '#ffd68c', 0.9);
    const ice = dark ? mix(p.bg, '#1b6f96', 0.6) : mix(p.bg, '#d3f3ff', 0.86);
    const sets = [p, room, { bg: dusk, ink: on(dusk, '#1d1030') }, night, { bg: ice, ink: on(ice, '#1d1030') }];
    const club = (i: number) => `&:has(#wk-club-${i}:checked)`;
    return `${navCss}${pairCss(p)}${hiddenInputs()}
    --u: clamp(0.5px, 100vw / 1440, 1.12px); --ex: 0; --ey: 0; --cross: 0; position: relative; display: flex; flex-direction: column; box-sizing: border-box; overflow: hidden; min-height: calc(var(--u) * 860); background-color: var(--bg); color: var(--ink); isolation: isolate; transition: background-color 700ms, color 500ms;
    ${sets.map((s, i) => (i ? `${club(i)} { --bg: ${s.bg}; --ink: ${s.ink}; }` : '')).join('\n    ')}
    .wk-nav { position: relative; z-index: 4; }
    .wk-look { position: absolute; inset: 0; z-index: 0; display: grid; grid-template: repeat(${LOOK.rows}, 1fr) / repeat(${LOOK.cols}, 1fr); }
    h1 { position: relative; z-index: 3; align-self: center; max-width: 100%; padding: 0 1.25rem; font: 400 clamp(3.4rem, 7.9vw, 8.8rem)/0.9 'Bagel Fat One', sans-serif; letter-spacing: -0.03em; text-align: center; white-space: nowrap; }
    .wk-floor { position: relative; flex: 1; display: grid; grid-template-columns: minmax(0, 1fr) calc(var(--u) * 640) minmax(0, 1fr); padding: 0 clamp(1.25rem, 6vw, 5.5rem); }
    fieldset { position: relative; z-index: 3; align-self: center; display: grid; justify-items: start; gap: 0.1rem; margin: 0 0 calc(var(--u) * 60); padding: 0; border: 0; min-width: 0; }
    legend { padding: 0 0 0.9rem; font-size: 1.2rem; font-weight: 600; line-height: 1.3; text-wrap: balance; }
    fieldset label { margin-left: -0.9rem; padding: 0.55rem 0.9rem 0.6rem; border-radius: 99px; font: 400 1.6rem/1 'Bagel Fat One', sans-serif; white-space: nowrap; cursor: pointer; transition: rotate 260ms cubic-bezier(0.34, 1.7, 0.5, 1), background-color 200ms; }
    @media (hover: hover) { fieldset label:hover { background: color-mix(in srgb, var(--ink) 12%, transparent); } }
    .wk-in:checked + label.wk-club { background: var(--ink); color: var(--bg); rotate: -2.5deg; }
    .wk-more { position: relative; z-index: 3; align-self: center; display: grid; gap: 1.5rem; margin-bottom: calc(var(--u) * 60); padding-left: calc(var(--u) * 26); }
    .wk-more .wk-btn { padding-inline: 1.3rem; }
    .wk-lines { display: grid; font-size: 1.45rem; font-weight: 600; line-height: 1.3; letter-spacing: -0.01em; }
    .wk-lines p { grid-area: 1 / 1; visibility: hidden; }
    ${CLUBS.map((_, i) => `${club(i)} .wk-lines p:nth-child(${i + 1})`).join(', ')} { visibility: visible; }

    .wk-stage { position: relative; z-index: 2; align-self: end; justify-self: center; width: calc(var(--u) * 720); height: calc(var(--u) * 590); margin: 0 calc(var(--u) * -40); pointer-events: none; }
    .wk-stage > svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .wk-poke { position: absolute; z-index: 1; left: 9%; right: 9%; top: 24%; bottom: 0; padding: 0; border: 0; border-radius: 50% 50% 0 0; background: none; cursor: pointer; pointer-events: auto; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
    .wk-poke:focus-visible { outline: 5px solid var(--ink); outline-offset: 0.75rem; }
    .wk-body, .wk-sway { transform-box: view-box; transform-origin: 50% 100%; }
    .wk-sway { animation: wk-breathe 3.4s ease-in-out infinite alternate; }
    .wk-body { transition: transform 1100ms linear(0, -0.36 9%, 0.62 17%, 1.42 25%, 1.2 32%, 0.78 40%, 0.9 48%, 1.12 57%, 1 66%, 0.95 74%, 1.02 86%, 1); }
    .wk-poke:active + svg .wk-body { transform: translateY(30px) scale(1.1, 0.84); transition: transform 120ms ease-out; }
    .wk-pupil { transform: translate(calc((var(--ex) + var(--cross) * var(--in)) * 1px), calc(var(--ey) * 1px)); transition: transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1); }
    .wk-lid { transform: translateY(-168px); animation: wk-blink 5.2s infinite; }
    .wk-ouch { display: none; }
    .wk-poke:active + svg { .wk-eyes, .wk-mouth { display: none; } .wk-ouch { display: block; } }
    .wk-kit, .wk-mouth { display: none; }
    ${CLUBS.map((_, i) => `${club(i)} { .wk-m${i} { display: block; } .wk-k${i} { display: block; animation: wk-don 760ms cubic-bezier(0.3, 1.5, 0.5, 1) both; } .wk-hop { animation: wk-hop-${i} 700ms ease-out; } }`).join('\n    ')}
    .wk-poke:active + svg .wk-body .wk-mouth { display: none; }
    .wk-hop { transform-box: view-box; transform-origin: 50% 100%; }
    ${club(2)} .wk-lid { transform: none; animation: none; }
    ${club(3)} { --ey: -22; }
    ${Array.from({ length: LOOK.cols }, (_, c) => `&.wk-hero-crowd:has(.wk-look i:nth-child(${LOOK.cols}n + ${c + 1}):hover) { --ex: ${r((c - (LOOK.cols - 1) / 2) * 8)}; }`).join('\n    ')}
    ${Array.from({ length: LOOK.rows }, (_, l) => `&.wk-hero-crowd:has(.wk-look i:nth-child(n + ${l * LOOK.cols + 1}):nth-child(-n + ${(l + 1) * LOOK.cols}):hover) { --ey: ${[-28, -24, -12, 4, 18][l]}; }`).join('\n    ')}
    &.wk-hero-crowd:has(fieldset:hover) { --ex: -30; --ey: 0; } &.wk-hero-crowd:has(.wk-more:hover) { --ex: 30; --ey: 6; } &.wk-hero-crowd:has(h1:hover, .wk-nav:hover) { --ey: -30; } &.wk-hero-crowd:has(.wk-poke:hover) { --cross: 17; --ey: 14; }

    .wk-sing { transform-origin: 360px 480px; animation: wk-sing 900ms ease-in-out infinite alternate; }
    .wk-note { translate: 0 0; animation: wk-note 2.8s linear var(--d) infinite; }
    .wk-z { animation: wk-note 3.3s linear var(--d) infinite; }
    .wk-snore { transform-origin: 372px 508px; animation: wk-snore 3.4s ease-in-out infinite alternate; }
    .wk-moth { animation: wk-flit 3.9s ease-in-out var(--d) infinite; } .wk-wing { animation: wk-flap 130ms ease-in-out infinite alternate; }
    .wk-chatter { animation: wk-chatter 90ms linear infinite alternate; }
    .wk-glow, .wk-sea { position: absolute; z-index: 1; pointer-events: none; }
    .wk-glow { inset: 0; opacity: 0; transition: opacity 600ms; }
    ${club(1)} .wk-disco, ${club(3)} .wk-torch { opacity: 1; }
    .wk-disco { background: conic-gradient(from 146deg at 18% -8%, transparent 0 4deg, rgb(255 90 160 / 0.5) 5deg 23deg, transparent 24deg), conic-gradient(from 188deg at 82% -8%, transparent 0 4deg, rgb(255 210 63 / 0.42) 5deg 24deg, transparent 25deg); }
    .wk-torch { z-index: 2; background: conic-gradient(from -52deg at 50% calc(100% - var(--u) * 402), transparent 0 1deg, rgb(255 236 160 / 0.42) 4deg 100deg, transparent 103deg); -webkit-mask: linear-gradient(transparent, #000 60%); mask: linear-gradient(transparent, #000 60%); }
    .wk-sea { z-index: 2; inset: auto 0 0; height: calc(var(--u) * 146); transform: translateY(135%); transition: transform 1000ms cubic-bezier(0.3, 0.9, 0.3, 1); }
    ${club(4)} { .wk-sea { transform: none; } .wk-sway { animation: wk-shiver 110ms linear infinite alternate; } }
    .wk-sea i { position: absolute; inset: 0 -20% 0 0; background: linear-gradient(rgb(46 158 208 / 0.7), rgb(16 96 158 / 0.92)); -webkit-mask: radial-gradient(calc(var(--u) * 74) calc(var(--u) * 46) at 50% 0, transparent 97%, #000) 0 0 / calc(var(--u) * 120) 100%; mask: radial-gradient(calc(var(--u) * 74) calc(var(--u) * 46) at 50% 0, transparent 97%, #000) 0 0 / calc(var(--u) * 120) 100%; animation: wk-swell 5s linear infinite; }
    .wk-sea i:first-child { inset-block: calc(var(--u) * -16) 0; animation-duration: 7s; animation-direction: reverse; opacity: 0.6; }
    .wk-sea svg { position: absolute; top: calc(var(--u) * -26); width: calc(var(--u) * var(--w)); animation: wk-bob 3s ease-in-out var(--d) infinite alternate; }

    @media (max-width: 64rem) {
      --u: min(100vw / 720, 1px); min-height: 0;
      h1 { white-space: normal; font-size: clamp(2.9rem, 14vw, 7rem); text-wrap: balance; }
      .wk-floor { grid-template-columns: minmax(0, 1fr); gap: 1.75rem; padding-top: 1.75rem; }
      fieldset { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.3rem 0.4rem; margin: 0; } legend { width: 100%; text-align: center; }
      fieldset label { margin: 0; font-size: 1.3rem; border-radius: 99px; background: color-mix(in srgb, var(--ink) 10%, transparent); }
      .wk-stage { order: 3; }
      .wk-more { justify-items: center; margin: 0; padding: 0; text-align: center; } .wk-lines { max-width: 26ch; min-height: 5.2rem; font-size: 1.25rem; } .wk-actions { justify-content: center; }
    }
    @media (prefers-reduced-motion: reduce) { &, * { animation: none !important; transition-duration: 1ms !important; } }`;
  },
  after: `${CLUBS.map((_, i) => `@keyframes wk-hop-${i} { 0% { transform: none; } 18% { transform: scale(1.08, 0.86); } 42% { transform: translateY(-34px) scale(0.95, 1.07); } 64% { transform: scale(1.05, 0.93); } 82% { transform: translateY(-7px) scale(0.99, 1.02); } 100% { transform: none; } }`).join('\n')}
@keyframes wk-don { from { opacity: 0; transform: translateY(-190px) rotate(-9deg); } 40% { opacity: 1; } }
@keyframes wk-breathe { to { transform: scale(1.012, 1.022); } }
@keyframes wk-shiver { from { transform: translateX(-2.5px); } to { transform: translateX(2.5px); } }
@keyframes wk-blink { 0%, 94%, 100% { transform: translateY(-168px); } 97% { transform: none; } }
@keyframes wk-sing { to { transform: scale(0.72, 0.6); } }
@keyframes wk-note { 0% { opacity: 0; translate: 0 30px; rotate: -12deg; } 25% { opacity: 1; } 75% { opacity: 1; } 100% { opacity: 0; translate: 18px -70px; rotate: 14deg; } }
@keyframes wk-snore { from { transform: scale(0.24); } to { transform: scale(1.12); } }
@keyframes wk-flit { 25% { transform: translate(46px, 30px) rotate(24deg); } 50% { transform: translate(10px, 58px) rotate(-10deg); } 75% { transform: translate(-40px, 22px) rotate(-26deg); } }
@keyframes wk-flap { to { transform: scaleX(0.35); } }
@keyframes wk-chatter { to { transform: translateY(5px); } }
@keyframes wk-swell { to { transform: translateX(calc(var(--u) * -120)); } }
@keyframes wk-bob { from { transform: translateY(-4px) rotate(-5deg); } to { transform: translateY(7px) rotate(5deg); } }`,
  html: ({ p }) => {
    const coat = vivid(p.accent) > 0.3 && light(p.accent) > 0.12 ? p.accent : '#2b59ff';
    const lid = mix(coat, '#120636', 0.22);
    return `
    <section class="wk-hero-crowd">
      <div class="wk-look">${'<i></i>'.repeat(LOOK.cols * LOOK.rows)}</div>
      ${nav('Fluffle', ['Groups', 'Events', 'Hosts'], 'Log in')}
      <h1>Find your kind of odd.</h1>
      <div class="wk-floor">
        <fieldset>
          <legend>Small clubs for big enthusiasms. Try one on.</legend>
          ${CLUBS.map((c, i) => `<input class="wk-in" type="radio" name="wk-club" id="wk-club-${i}"${i ? '' : ' checked'}><label class="wk-club" for="wk-club-${i}">${c.name}</label>`).join('\n          ')}
        </fieldset>
        <div class="wk-stage">
          <button class="wk-poke" type="button" aria-label="Poke the monster"></button>
          <svg viewBox="0 0 720 590" fill="none" aria-hidden="true">
            <defs>
              <radialGradient id="wk-cap" cx=".36" cy=".2" r=".9"><stop stop-color="#ff7a66"/><stop offset=".45" stop-color="#e8332f"/><stop offset="1" stop-color="#9c1220"/></radialGradient>
              <linearGradient id="wk-gilt" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff2b0"/><stop offset=".4" stop-color="#ffcf3f"/><stop offset="1" stop-color="#d88e10"/></linearGradient>
              <linearGradient id="wk-lens" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff3f8e"/><stop offset="1" stop-color="#7a0f4e"/></linearGradient>
              <radialGradient id="wk-mesh" cx=".35" cy=".3" r=".8"><stop stop-color="#ffffff"/><stop offset=".5" stop-color="#b8c1c8"/><stop offset="1" stop-color="#69737b"/></radialGradient>
              <radialGradient id="wk-bulb"><stop stop-color="#ffffff"/><stop offset=".5" stop-color="#fff3b0"/><stop offset="1" stop-color="#ffc83a"/></radialGradient>
              <radialGradient id="wk-rubber" cx=".34" cy=".2" r=".9"><stop stop-color="#fff0a0"/><stop offset=".5" stop-color="#ffd02e"/><stop offset="1" stop-color="#e59a10"/></radialGradient>
              <radialGradient id="wk-white" cx=".38" cy=".3" r=".8"><stop offset=".55" stop-color="#ffffff"/><stop offset="1" stop-color="#c3cdec"/></radialGradient>
              <pattern id="wk-weave" width="30" height="24" patternUnits="userSpaceOnUse"><path d="M0 6h15M15 18h15" stroke="#e2ab6b" stroke-width="9"/><path d="M15 6h15M0 18h15" stroke="#9c6129" stroke-width="9"/></pattern>
              <clipPath id="wk-night"><path d="M176 196C214 40 420-40 556 60 640 122 664 214 652 318 622 236 580 210 540 206 480 120 236 118 176 196z"/></clipPath>
              ${EYES.map((x, i) => `<clipPath id="wk-eye-${i}"><circle cx="${x}" cy="360" r="75"/></clipPath>`).join('')}
            </defs>
            <g class="wk-body"><g class="wk-hop"><g class="wk-sway">
              ${fur(360, 440, 292, coat, 640)}
              <g class="wk-eyes">
                ${EYES.map((x, i) => `<circle cx="${x}" cy="368" r="80" fill="#0b0424" fill-opacity="0.4"/><circle cx="${x}" cy="360" r="75" fill="url(#wk-white)"/><g clip-path="url(#wk-eye-${i})"><g class="wk-pupil" style="--in:${i ? -1 : 1}"><circle cx="${x}" cy="362" r="35" fill="${DARK}"/><circle cx="${x - 12}" cy="348" r="12" fill="#fff"/><circle cx="${x + 13}" cy="376" r="5.5" fill="#fff"/></g><g class="wk-lid"><circle cx="${x}" cy="350" r="86" fill="${lid}"/><path d="M${x - 72} 382q72 52 144 0" stroke="#120636" stroke-width="9" stroke-linecap="round"/></g></g>`).join('')}
              </g>
              <g class="wk-ouch" stroke="${DARK}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><path d="M226 316l74 42-74 42M494 316l-74 42 74 42"/><path d="M322 502q20-22 38 0t38 0" stroke-width="16"/></g>
              ${CLUBS.map((c, i) => `<g class="wk-mouth wk-m${i}">${c.mouth}</g>\n              <g class="wk-kit wk-k${i}">${c.hat}</g>`).join('\n              ')}
            </g></g></g>
          </svg>
        </div>
        <div class="wk-more">
          <div class="wk-lines">${CLUBS.map((c) => `<p>${c.line}</p>`).join('')}</div>
          ${actions('Find a club', 'Start one')}
        </div>
      </div>
      <div class="wk-glow wk-disco"></div>
      <div class="wk-glow wk-torch"></div>
      <div class="wk-sea"><i></i>${[[9, 92], [71, 120], [88, 74]].map(([x, w], i) => `<svg style="left:${x}%;--w:${w};--d:${-i}s" viewBox="0 0 100 60" aria-hidden="true"><path d="M6 24L34 4l46 6 16 22-20 24-52 2z" fill="#d8f4ff"/><path d="M6 24L34 4l46 6-20 18-36 2z" fill="#ffffff"/><path d="M60 28l20-18 16 22-20 24z" fill="#a9dcf0"/></svg>`).join('')}<i></i></div>
    </section>`;
  },
});
