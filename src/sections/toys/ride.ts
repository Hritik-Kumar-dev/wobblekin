import { twice } from '../fine/parts.ts';
import { actions, add, hiddenInputs, mix, nav, navCss, on, shapeOf } from '../kit.ts';
import { pairCss, spring } from './parts.ts';

// The street from the saddle. House fronts, trees and neighbours come towards you, and the faster you go the shorter the greeting.

/** The town repeats after this many units, which is four houses. */
const BLOCK = 1200;
/** Where the ride begins, and where it stands for people who want no motion. Never 0: there Firefox leaves out one side of the street. */
const START = 360;
const NEAR = 480;
const FAR = -2400;
const LONG = NEAR - FAR + BLOCK;
const FLOOR = 150;
const GEARS = ['Hello', 'Hi', 'H'];
const r = (v: number) => +v.toFixed(1);

/** The windows of the whole street: a few sizes, drawn once each. */
const SIZES: [w: number, h: number][] = [[44, 60], [42, 78], [40, 48], [54, 58]];
const PANES = SIZES.map(([w, h], i) => `<g id="wk-pane-${i}"><path d="M-5-5h${w + 10}v${h + 10}h${-w - 10}z" fill="#fff8ea"/><path d="M0 0h${w}v${h}h${-w}z" fill="var(--pane)"/><path d="M0 ${r(h * 0.62)}L${w} ${r(h * 0.16)}v${r(h * 0.3)}L0 ${r(h * 0.92)}z" fill="#fff" fill-opacity=".34"/><path d="M${w / 2} 0v${h}M0 ${r(h * 0.4)}h${w}" stroke="#fff8ea" stroke-width="5"/><path d="M-9 ${h + 5}h${w + 18}v7h${-w - 18}z" fill="#fff8ea"/></g>`).join('')
  + `<g id="wk-pots"><path d="M-6 4h56v15h-56z" fill="#8a4b2c"/><path d="M-4 0a10 10 0 0 1 16-6 10 10 0 0 1 20 0A10 10 0 0 1 48 0q2 8-6 8H2Q-6 8-4 0z" fill="#4f9d56"/><g fill="#ff5d6e"><circle cx="5" cy="-5" r="6"/><circle cx="22" cy="-6" r="6"/><circle cx="39" cy="-5" r="6"/></g></g>`;
const pane = (x: number, y: number, size: number) => `<use href="#wk-pane-${size}" x="${x}" y="${y}"/>`;
const row = (y: number, size: number, box = false) => [58, 150, 242].map((x) => pane(x - SIZES[size][0] / 2, y, size) + (box ? `<use href="#wk-pots" x="${x - 22}" y="${y + SIZES[size][1]}"/>` : '')).join('');
const door = (x: number, hex: string, top = 372) => `<path d="M${x - 6} 470V${top - 6}h70v104z" fill="#fff8ea"/><path d="M${x} 470V${top}h58v98z" fill="${hex}"/><path d="M${x + 10} ${top + 12}h38v30h-38z" fill="var(--pane)"/><circle cx="${x + 48}" cy="${top + 58}" r="4" fill="#ffd978"/>`;
const awning = (x: number, y: number, w: number, a: string, b: string) => {
  const n = Math.round(w / 28);
  return `<path d="M${x + 8} ${y}h${w - 16}l8 40H${x}z" fill="${b}"/>${Array.from({ length: n }, (_, i) => `<path d="M${(x + 8 + ((w - 16) * i) / n).toFixed(1)} ${y}h${((w - 16) / n).toFixed(1)}L${(x + (w * (i + 1)) / n).toFixed(1)} ${y + 40}q${(-w / n / 2).toFixed(1)} 18 ${(-w / n).toFixed(1)} 0z" fill="${i % 2 ? b : a}"/>`).join('')}<path d="M${x} ${y + 50}h${w}v10H${x}z" fill="#000" fill-opacity=".16"/>`;
};
const shop = (x: number, w: number) => `<path d="M${x} 398h${w}v62h${-w}z" fill="#fff8ea"/><path d="M${x + 7} 405h${w - 14}v48h${14 - w}z" fill="var(--pane)"/>`;
const HOUSES = [
  `<path d="M12 470V170H40V140H70V108H100V78H130V54H170V78H200V108H230V140H260V170H288V470z"/><path d="M12 174V170H40V140H70V108H100V78H130V54H170V78H200V108H230V140H260V170H288V174" fill="none" stroke="#fff8ea" stroke-width="10"/><path d="M12 262h276M12 356h276" stroke="#fff8ea" stroke-width="7" stroke-opacity=".8"/>${pane(130, 104, 2)}${row(190, 0)}${row(280, 0, true)}${shop(28, 158)}<g fill="#e8a14a"><path d="M44 446q22-34 44 0zM92 446q22-34 44 0zM140 446q18-30 36 0z"/></g>${door(208, '#1f5a50')}${awning(20, 366, 176, '#ffc83a', '#fff8ea')}`,
  `<path d="M6 470V104h288v366z"/><path d="M-4 84h308v24H-4z" fill="#fff8ea"/><path d="M8 108v10M36 108v10M64 108v10M92 108v10M120 108v10M148 108v10M176 108v10M204 108v10M232 108v10M260 108v10M288 108v10" stroke="#fff8ea" stroke-width="12"/>${row(140, 1)}${row(254, 1, true)}<path d="M117 470v-72a33 33 0 0 1 66 0v72z" fill="#fff8ea"/><path d="M123 470v-70a27 27 0 0 1 54 0v70z" fill="#c8452f"/><path d="M130 404a20 20 0 0 1 40 0z" fill="var(--pane)"/><circle cx="167" cy="438" r="4" fill="#ffd978"/>${pane(34, 384, 3)}${pane(212, 384, 3)}`,
  `<path d="M16 470V190C16 160 60 176 66 140C74 90 110 74 150 40C190 74 226 90 234 140C240 176 284 160 284 190V470z"/><path d="M16 194C16 160 60 176 66 140C74 90 110 74 150 40C190 74 226 90 234 140C240 176 284 160 284 194" fill="none" stroke="#fff8ea" stroke-width="11"/><circle cx="150" cy="120" r="24" fill="#fff8ea"/><circle cx="150" cy="120" r="17" fill="var(--pane)"/><path d="M150 103v34M133 120h34" stroke="#fff8ea" stroke-width="4"/>${row(180, 0)}${row(272, 0, true)}${door(36, '#24507a')}${shop(116, 152)}<g fill="#ff8fb1"><circle cx="140" cy="436" r="11"/><circle cx="162" cy="430" r="12"/><circle cx="186" cy="437" r="11"/></g><g fill="#ffd23f"><circle cx="212" cy="432" r="11"/><circle cx="236" cy="437" r="11"/></g>${awning(108, 366, 168, '#3f8f63', '#fff8ea')}`,
  `<path d="M8 470V184h284v286z"/><path d="M214 60h34v80h-34z" fill="#a4482f"/><path d="M208 54h46v12h-46z" fill="#fff8ea"/><path d="M-6 192L58 84h184l64 108z" fill="#46566b"/><path d="M12 162h276M28 136h244M44 110h212" stroke="#5d6f86" stroke-width="4"/><path d="M112 182v-62l38-32 38 32v62z" fill="#fff8ea"/>${pane(130, 124, 2)}${row(206, 0, true)}${row(292, 0)}${shop(24, 188)}<path d="M38 420h12v33h-12zM98 416h10v37h-10zM160 422h12v31h-12z" fill="#c8452f"/><path d="M52 414h14v39h-14zM122 420h14v33h-14zM174 416h10v37h-10z" fill="#24507a"/><path d="M68 422h10v31h-10zM110 424h10v29h-10zM186 420h12v33h-12z" fill="#ffc83a"/><path d="M80 418h16v35h-16zM138 414h12v39h-12z" fill="#3f8f63"/>${door(224, '#7a2d3d')}${awning(16, 362, 204, 'var(--accent)', '#fff8ea')}`,
];
const TREE = `<path d="M70 330V170h20v160z" fill="#7a5233"/><path d="M78 230l-26-34M84 214l30-34" stroke="#7a5233" stroke-width="9"/><g fill="#2f7d4f"><circle cx="80" cy="70" r="58"/><circle cx="38" cy="120" r="42"/><circle cx="124" cy="118" r="44"/><circle cx="80" cy="146" r="46"/></g><g fill="#4ba566"><circle cx="70" cy="58" r="46"/><circle cx="32" cy="108" r="30"/><circle cx="112" cy="104" r="32"/></g><g fill="#7fcb7c"><circle cx="58" cy="44" r="25"/><circle cx="26" cy="98" r="14"/><circle cx="102" cy="90" r="16"/></g>`;
const LAMP = '<path d="M36 330V88h8v242zM26 330v-26h28v26zM30 200h20v10H30z" fill="#234237"/><path d="M18 36h44l-8 50H26z" fill="#fff0b8"/><path d="M12 36L40 8l28 28zM24 84h32v8H24zM39 0h2v12h-2z" fill="#234237"/><path d="M40 36v50" stroke="#234237" stroke-width="3"/>';
/** Who stands where: metres across, along the block, and what they say in each gear. */
const PEOPLE: [cast: number, x: number, z: number, says: string[]][] = [[1, -318, -260, ['Hello!', 'Hi!', 'H']], [2, 322, -760, ['Good morning!', 'Morning!', 'Mor']]];
const POSTS: [what: string, x: number, z: number, w: number][] = [['tree', -300, -780, 160], ['tree', 300, -240, 160], ['lamp', 262, -1080, 80], ['lamp', -262, -560, 80]];

add({
  id: 'hero-ride', kind: 'Heroes', name: 'Ride through town', tags: 'app travel bike bicycle city street first person mobile colourful speed 3d', height: 900, fonts: ['capra'], toy: true,
  palette: { bg: '#93d8f5', ink: '#16253c', accent: '#f2502e', soft: '#fff3dc' }, style: 'flat', cast: ['dog', 'bear', 'llama'],
  css: ({ p, dark }) => {
    const haze = mix(p.bg, dark ? '#5a6c9a' : '#ffffff', dark ? 0.3 : 0.62);
    const u = (n: number) => `calc(var(--u) * ${n})`;
    const stone = dark ? '#8d8470' : '#ead9bd';
    return `${navCss}${pairCss(p)}${hiddenInputs()}
    --u: clamp(0.542px, 100vw / 1440, 1.3px); --steer: 0; position: relative; box-sizing: border-box; overflow: hidden; min-height: ${u(900)}; padding-bottom: ${u(430)}; background: linear-gradient(${p.bg} 30%, ${haze} calc(100% - ${u(300)}), ${stone} 0); color: ${p.ink}; isolation: isolate;
    .wk-nav, .wk-copy { position: relative; z-index: 3; }
    .wk-copy { display: grid; justify-items: center; gap: 1.1rem; padding: 0.5rem 1.25rem 0; text-align: center; pointer-events: none; }
    .wk-copy a { pointer-events: auto; }
    h1 { max-width: 12ch; font: 400 clamp(2.9rem, 2rem + 4.45vw, 7.4rem)/0.96 Caprasimo, serif; letter-spacing: -0.035em; text-wrap: balance; }
    .wk-copy p { max-width: 45ch; font-size: 1.15rem; font-weight: 500; line-height: 1.4; text-wrap: balance; }

    .wk-view { position: absolute; inset: 0; z-index: 0; overflow: hidden; perspective: ${u(480)}; perspective-origin: 50% calc(100% - ${u(300)}); pointer-events: none; --pane: ${dark ? '#ffdc84' : '#a9d3e0'}; }
    .wk-cam, .wk-town { position: absolute; left: 50%; top: calc(100% - ${u(300)}); width: 0; height: 0; transform-style: preserve-3d; }
    .wk-cam { transform: translateX(calc(var(--steer) * var(--u) * -24)) rotateY(calc(var(--steer) * 1.8deg)) rotateZ(calc(var(--steer) * -1deg)); transition: transform 900ms cubic-bezier(0.3, 0.7, 0.2, 1); }
    .wk-town { left: 0; top: 0; transform: translateZ(calc(mod(${START} + var(--wk-a) + var(--wk-b) + var(--wk-c), ${BLOCK}) * var(--u))); animation: wk-a 6.5s linear infinite, wk-b 3.6s linear infinite, wk-c 1.7s linear infinite; animation-play-state: running, paused, paused; }
    &:has(#wk-gear-1:checked) .wk-town { animation-play-state: running, running, paused; } &:has(#wk-gear-2:checked) .wk-town { animation-play-state: running, running, running; }
    .wk-town > *, .wk-fog { position: absolute; left: 0; top: 0; }
    .wk-row { width: ${u(LONG)}; height: ${u(470)}; transform-origin: 0 0; }
    .wk-row.wk-l { filter: brightness(${dark ? 0.72 : 0.9}); transform: translate3d(${u(-450)}, ${u(FLOOR - 470)}, ${u(NEAR)}) rotateY(90deg); } .wk-row.wk-r { transform: translate3d(${u(450)}, ${u(FLOOR - 470)}, ${u(FAR - BLOCK)}) rotateY(-90deg); }
    .wk-road { width: ${u(900)}; height: ${u(LONG)}; transform-origin: 0 0; transform: translate3d(${u(-450)}, ${u(FLOOR)}, ${u(FAR - BLOCK)}) rotateX(90deg); background:
      repeating-linear-gradient(#fff8ea 0 ${u(90)}, transparent 0 ${u(150)}) ${u(292)} 0 / ${u(9)} 100% no-repeat, repeating-linear-gradient(#fff8ea 0 ${u(90)}, transparent 0 ${u(150)}) ${u(599)} 0 / ${u(9)} 100% no-repeat,
      linear-gradient(90deg, transparent ${u(268)}, #fff8ea 0 ${u(284)}, ${dark ? '#8f4335' : '#c9604a'} 0 ${u(616)}, #fff8ea 0 ${u(632)}, transparent 0),
      repeating-linear-gradient(90deg, transparent 0 ${u(47)}, rgb(80 50 20 / 0.16) 0 ${u(50)}), repeating-linear-gradient(${stone} 0 ${u(47)}, ${mix(stone, '#8a6a3c', 0.24)} 0 ${u(50)}); }
    .wk-road svg { position: absolute; left: ${u(380)}; width: ${u(140)}; height: ${u(330)}; }
    .wk-post, .wk-who { width: calc(var(--u) * var(--w)); transform-origin: 0 0; transform: translate3d(calc(var(--u) * var(--x)), calc(var(--u) * var(--y)), calc(var(--u) * var(--z))); }
    .wk-post { height: ${u(330)}; }${dark ? '\n    .wk-post, .wk-who svg { filter: brightness(0.78); } .wk-cloud { opacity: 0.16; }' : ''}
    .wk-who svg { display: block; width: 100%; height: auto; }
    .wk-who > div { transition: transform 700ms ${spring(4, 1.6, 20)}; }
    &:has(.wk-bell:active) .wk-who > div { transform: translateY(${u(-44)}) rotate(5deg); transition-duration: 90ms; }
    .wk-say { position: absolute; left: 50%; bottom: calc(100% + ${u(14)}); display: grid; padding: ${u(9)} ${u(18)} ${u(12)}; border-radius: ${u(24)}; background: #ffffff; color: #16253c; font: 700 ${u(30)}/1.1 Onest, sans-serif; white-space: nowrap; transform: translateX(-50%); }
    .wk-say::after { content: ''; position: absolute; left: 44%; top: 94%; border: ${u(11)} solid transparent; border-top: ${u(17)} solid #ffffff; border-bottom: 0; }
    .wk-say span { display: none; } ${GEARS.map((_, i) => `&:has(#wk-gear-${i}:checked) .wk-say span:nth-child(${i + 1})`).join(', ')} { display: block; }
    .wk-fog { width: ${u(900)}; height: ${u(520)}; background: linear-gradient(transparent, ${haze} 55%); }
    .wk-end { position: absolute; width: ${u(1500)}; height: ${u(1000)}; transform: translate3d(${u(-750)}, ${u(FLOOR - 1000)}, ${u(FAR)}); }
    .wk-cloud { position: absolute; width: ${u(230)}; animation: wk-drift 60s linear infinite alternate; }

    .wk-steer { position: absolute; inset: 26% 0 0; z-index: 1; display: grid; grid-template-columns: repeat(7, 1fr); }
    ${[-3, -2, -1, 0, 1, 2, 3].map((s, i) => (s ? `&:has(.wk-steer i:nth-child(${i + 1}):hover) { --steer: ${s}; }` : '')).filter(Boolean).join('\n    ')}

    .wk-bike { position: absolute; z-index: 2; left: 50%; bottom: 0; width: ${u(900)}; height: ${u(340)}; margin-left: ${u(-450)}; pointer-events: none; }
    .wk-turn { position: absolute; inset: 0; transform-origin: 50% 100%; transform: translateX(calc(var(--steer) * var(--u) * 7)) rotate(calc(var(--steer) * 2.6deg)); transition: transform 600ms cubic-bezier(0.3, 0.8, 0.2, 1); }
    .wk-shake { position: absolute; inset: 0; animation: wk-shake 420ms ease-in-out infinite alternate; }
    &:has(#wk-gear-1:checked) .wk-shake { animation-duration: 230ms; } &:has(#wk-gear-2:checked) .wk-shake { animation-duration: 90ms; }
    .wk-shake > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    .wk-dog { position: absolute; left: 50%; bottom: ${u(104)}; transform: translateX(-50%); transform-origin: 50% 100%; animation: wk-jog 840ms ease-in-out infinite alternate; }
    .wk-dog svg { display: block; width: 100%; height: auto; }
    .wk-dial label, .wk-bell { position: absolute; pointer-events: auto; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .wk-dial label { display: grid; place-items: center; min-width: max(${u(62)}, 2.5rem); height: max(${u(42)}, 2.1rem); padding: 0 ${u(10)}; margin: calc(max(${u(42)}, 2.1rem) / -2) 0 0; border-radius: 99px; background: #fff8ea; color: #16253c; box-shadow: 0 2px 0 #b9a988, 0 5px 9px rgb(30 20 0 / 0.35); font: 700 max(${u(21)}, 0.92rem)/1 Onest, sans-serif; transform: translateX(-50%); transition: background-color 160ms, color 160ms; }
    .wk-in:checked + label { background: ${p.accent}; color: ${on(p.accent)}; box-shadow: 0 2px 0 ${mix(p.accent, '#000000', 0.4)}, 0 5px 9px rgb(30 20 0 / 0.35); }
    .wk-needle { transform-origin: 215px 178px; rotate: -58deg; transition: rotate 600ms ${spring(5, 2, 24)}; }
    &:has(#wk-gear-1:checked) .wk-needle { rotate: 0deg; } &:has(#wk-gear-2:checked) .wk-needle { rotate: 58deg; }
    .wk-bell { left: ${u(622)}; top: ${u(108)}; width: ${u(126)}; height: ${u(120)}; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; touch-action: manipulation; }
    .wk-bell svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; transform-origin: 50% 92%; transition: transform 1100ms ${spring(4, 7, 48)}; }
    @media (hover: hover) { .wk-bell:hover svg { transform: rotate(-4deg); } }
    .wk-bell:active svg { transform: rotate(11deg) scale(0.96); transition-duration: 60ms; }
    .wk-ding { position: absolute; left: 50%; bottom: 96%; padding: ${u(8)} ${u(20)} ${u(12)}; border-radius: 99px; background: #ffd23f; color: #16253c; font: 400 max(${u(40)}, 1.6rem)/1 Caprasimo, serif; opacity: 0; transform: translateX(-50%) scale(0.4) rotate(-14deg); transition: opacity 260ms 620ms, transform 260ms 620ms; }
    .wk-bell:active .wk-ding { opacity: 1; transform: translateX(-50%) scale(1) rotate(-5deg); transition: opacity 0s, transform 180ms cubic-bezier(0.3, 1.9, 0.5, 1); }
    @media (max-width: 30rem) { .wk-copy .wk-btn { padding-inline: 1.2rem; } .wk-actions { gap: 0.5rem; } }
    @media (max-width: 56rem) { .wk-copy { padding-top: 1.25rem; } .wk-actions { justify-content: center; } --u: clamp(0.54px, 100vw / 720, 1px); }
    @media (prefers-reduced-motion: reduce) { .wk-town, .wk-shake, .wk-dog, .wk-cloud { animation: none !important; } * { transition-duration: 1ms !important; transition-delay: 0s !important; } }`;
  },
  after: `${['a', 'b', 'c'].map((k) => `@property --wk-${k} { syntax: '<number>'; inherits: false; initial-value: 0; }\n@keyframes wk-${k} { to { --wk-${k}: ${BLOCK}; } }`).join('\n')}
@keyframes wk-shake { from { transform: translateY(-1px); } to { transform: translateY(2px); } }
@keyframes wk-jog { from { transform: translateX(-50%) rotate(-2.5deg); } to { transform: translateX(-50%) translateY(-5px) rotate(2.5deg); } }
@keyframes wk-drift { to { transform: translateX(90px); } }`,
  html: ({ p, art, cast, style, dark }) => {
    const u = (n: number) => `calc(var(--u) * ${n})`;
    const walls = ['#d8694a', '#3c8f8d', '#f39ab0', '#f2b63d'].map((c) => mix(c, p.bg, dark ? 0.42 : 0.04));
    const other = ['#f6dcae', '#5f86c4', '#e4573f', '#7fb77a'].map((c) => mix(c, p.bg, dark ? 0.42 : 0.04));
    const street = (order: number[], paint: string[]) => Array.from({ length: Math.ceil(LONG / 300) }, (_, i) => `<use href="#wk-house-${order[i % 4]}" x="${i * 300}" fill="${paint[order[i % 4]]}"/>`).join('');
    const copies = [1, 0, -1, -2];
    const put = (x: number, z: number, w: number, h: number) => `--x:${r(x - w / 2)};--y:${FLOOR - h};--z:${z};--w:${w}`;
    const crew = PEOPLE.map(([who]) => { const s = shapeOf(cast[who], style); const [w, h] = s > 1.15 ? [230, 230 / s] : [205 * s, 205]; return { w: Math.round(w), h: Math.round(h), both: twice(art(who), `wk-who-${who}`) }; });
    const s = shapeOf(cast[0], style);
    const wide = Math.round(Math.min(270, 232 * s));
    const bar = 'M96 268C120 226 190 212 272 220 344 228 392 238 450 238S556 228 628 220C710 212 780 226 804 268';
    const cloud = '<path d="M30 70a26 26 0 0 1 4-52 40 40 0 0 1 72-8 34 34 0 0 1 56 12 25 25 0 0 1 8 48z" fill="#fff" fill-opacity=".8"/>';
    return `
    <section class="wk-hero-ride">
      <div class="wk-view" aria-hidden="true">
        <svg class="wk-cloud" style="left:6%;top:15%" viewBox="0 -14 200 90">${cloud}</svg><svg class="wk-cloud" style="left:78%;top:9%" viewBox="0 -14 200 90">${cloud}</svg>
        <div class="wk-cam">
          <svg class="wk-end" viewBox="0 0 1500 1000"><path d="M0 1000V640q120-60 240 0 130-90 270-10 60-50 120-30V360h60l30-120 30 120h60v230q90-30 140 30 150-80 260 10 130-60 290 10v360z" fill="${mix(p.bg, dark ? '#4a5f95' : '#5fa9c9', 0.5)}"/><path d="M0 1000V790q160-90 300-10 150-90 330 0 160-80 320 0 170-90 300 0 130-50 250 10v210z" fill="${mix(p.bg, dark ? '#3f6f78' : '#59a98a', 0.6)}"/></svg>
          <div class="wk-town">
            <div class="wk-road">${[300, 1500, 2700].map((y) => `<svg style="top:${u(y)}" viewBox="0 0 70 60" preserveAspectRatio="none" fill="none" stroke="#fff8ea" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="42" r="12"/><circle cx="54" cy="42" r="12"/><path d="M16 42l12-22h20l6 22M28 20l8 22 12-22M24 14h9M44 12h8"/></svg>`).join('')}</div>
            <svg class="wk-row wk-l" viewBox="0 0 ${LONG} 470" preserveAspectRatio="none"><defs>${PANES}${HOUSES.map((h, i) => `<g id="wk-house-${i}">${h}</g>`).join('')}<g id="wk-tree">${TREE}</g><g id="wk-lamp">${LAMP}</g></defs>${street([0, 1, 2, 3], walls)}</svg>
            <svg class="wk-row wk-r" viewBox="0 0 ${LONG} 470" preserveAspectRatio="none">${street([2, 0, 3, 1], other)}</svg>
            ${POSTS.flatMap(([what, x, z, w]) => copies.map((k) => `<svg class="wk-post" style="${put(x, z + k * BLOCK, w, 330)}" viewBox="0 0 ${w} 330"><use href="#wk-${what}"/></svg>`)).join('')}
            ${PEOPLE.flatMap(([, x, z, says], i) => copies.map((k, c) => `<div class="wk-who" style="${put(x, z + k * BLOCK, crew[i].w, crew[i].h)}"><div><b class="wk-say">${says.map((t) => `<span>${t}</span>`).join('')}</b>${crew[i].both[c ? 1 : 0]}</div></div>`)).join('\n            ')}
          </div>
          ${[[-1900, 0.5], [-1350, 0.34], [-850, 0.2]].map(([z, a]) => `<div class="wk-fog" style="opacity:${a};transform:translate3d(${u(-450)},${u(FLOOR - 520)},${u(z)})"></div>`).join('')}
        </div>
      </div>
      ${nav('Pedalo', ['Bikes', 'Stations', 'Passes'], 'Sign in')}
      <div class="wk-copy">
        <h1>The city, at hello speed.</h1>
        <p>Unlock a bike on any corner, ride until you see something worth stopping for, and leave it there.</p>
        ${actions('Get the app', 'Find a station')}
      </div>
      <div class="wk-steer" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
      <div class="wk-bike">
        <div class="wk-turn"><div class="wk-shake">
          <svg viewBox="0 0 900 340" fill="none" aria-hidden="true">
            <defs><pattern id="wk-cane" width="28" height="22" patternUnits="userSpaceOnUse"><path fill="#c98a4b" d="M0 0h28v22H0z"/><path d="M0 5.500h14M14 16.500h14" stroke="#e6b377" stroke-width="8"/><path d="M14 5.500h14M0 16.500h14" stroke="#9a602c" stroke-width="8"/></pattern></defs>
            <ellipse cx="450" cy="150" rx="176" ry="36" fill="#6b3f1a"/><path d="M274 150a176 36 0 0 1 352 0" stroke="#e0a868" stroke-width="16"/>
          </svg>
          <div class="wk-dog" style="width:${u(wide)}">${art(0)}</div>
          <svg viewBox="0 0 900 340" fill="none" stroke-linecap="round" aria-hidden="true">
            <defs>
              <radialGradient id="wk-brass" cx=".36" cy=".24" r=".85"><stop stop-color="#fffbe2"/><stop offset=".3" stop-color="#ffdf7a"/><stop offset=".72" stop-color="#d99a24"/><stop offset="1" stop-color="#8f5c10"/></radialGradient>
              <linearGradient id="wk-tube" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${mix(p.accent, '#ffffff', 0.35)}"/><stop offset=".45" stop-color="${p.accent}"/><stop offset="1" stop-color="${mix(p.accent, '#000000', 0.45)}"/></linearGradient>
            </defs>
            <path d="M274 152a176 36 0 0 0 352 0l-38 188H312z" fill="url(#wk-cane)"/><path d="M274 152a176 36 0 0 0 352 0l-38 188H312z" fill="#3a1c00" fill-opacity=".12"/><path d="M274 150a176 36 0 0 0 352 0" stroke="#8a5525" stroke-width="22"/><path d="M274 148a176 36 0 0 0 352 0" stroke="#e9b878" stroke-width="13"/>
            <path d="M420 340l12-104h36l12 104z" fill="url(#wk-tube)"/>
            <path d="M150 214C118 186 62 196 22 250M750 214c32-28 88-18 128 36" stroke="#6d7a83" stroke-width="13"/><path d="M150 212C118 184 62 194 22 248M750 212c32-28 88-18 128 36" stroke="#eef3f5" stroke-width="5"/>
            <path d="${bar}" stroke="#4f5b64" stroke-width="30"/><path d="${bar}" stroke="#a9b5bc" stroke-width="24"/><path d="${bar}" stroke="#f7fafb" stroke-width="9" transform="translate(0 -5)"/><path d="${bar}" stroke="#6d7a83" stroke-width="4" transform="translate(0 9)"/>
            <path d="M96 268C76 290 58 318 46 356M804 268c20 22 38 50 50 88" stroke="#5a2f14" stroke-width="50"/><path d="M95 266C75 288 57 316 45 354M805 266c20 22 38 50 50 88" stroke="#a5622f" stroke-width="42"/><path d="M84 262C64 284 48 310 36 344M816 262c20 22 36 48 48 82" stroke="#d08f56" stroke-width="7"/><path d="M106 276C88 296 72 322 62 352M794 276c18 20 34 46 44 76" stroke="#f3d3a4" stroke-width="3" stroke-dasharray="7 9"/>
            <rect x="414" y="214" width="72" height="50" rx="16" fill="#5e6a73"/><rect x="416" y="212" width="68" height="44" rx="14" fill="#dfe6ea"/><circle cx="450" cy="234" r="12" fill="${p.accent}"/><circle cx="446" cy="230" r="4" fill="#fff" fill-opacity=".8"/>
            <g><path d="M203 200h24v28h-24z" fill="#5e6a73"/><circle cx="215" cy="180" r="48" fill="#4f5b64"/><circle cx="215" cy="178" r="47" fill="#c3cdd3"/><circle cx="215" cy="178" r="37" fill="#fff8ea"/><path d="M190 162l6 4M215 147v7M240 162l-6 4" stroke="#16253c" stroke-width="5"/><g class="wk-needle"><path d="M215 184v-32" stroke="${p.accent}" stroke-width="8"/></g><circle cx="215" cy="178" r="9" fill="#16253c"/></g>
          </svg>
          <div class="wk-dial">
            ${GEARS.map((g, i) => `<input class="wk-in" type="radio" name="wk-gear" id="wk-gear-${i}"${i ? '' : ' checked'}><label for="wk-gear-${i}" style="left:${u([134, 215, 288][i])};top:${u([128, 92, 128][i])}">${g}</label>`).join('')}
          </div>
          <button class="wk-bell" type="button" aria-label="Ring the bell"><svg viewBox="0 0 126 120" aria-hidden="true"><path d="M50 96h26v22H50z" fill="#5e6a73"/><path d="M104 70l22-20" stroke="#5e6a73" stroke-width="13" stroke-linecap="round"/><path d="M104 69l22-20" stroke="#e6ecef" stroke-width="7" stroke-linecap="round"/><path d="M6 82a57 57 0 0 1 114 0q-57 26-114 0z" fill="url(#wk-brass)"/><path d="M6 82q57 26 114 0l2 8q-59 28-118 0z" fill="#9b6614"/><path d="M26 60q10-20 30-24" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="63" cy="24" r="9" fill="#f7e3a0"/></svg><b class="wk-ding">Ding!</b></button>
        </div></div>
      </div>
    </section>`;
  },
});
