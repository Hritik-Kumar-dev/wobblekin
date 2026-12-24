import { add } from '../kit.ts';
import { rng } from '../../lib/geometry.ts';
import { base, button, mix, on } from './parts.ts';

// A device that comes apart in layers. There is no perspective, so every leader line meets its layer exactly.

const n = (v: number) => +v.toFixed(1);
/** What fans out from the pins of a chip: straight, a jog at 45 degrees, straight again, a hole. */
const routes = (seed: string, half: number, pins: number, gap: number, reach: [number, number]) => {
  const r = rng(seed);
  let [wires, holes] = ['', ''];
  for (let side = 0; side < 4; side++) for (let i = 0; i < pins; i++) {
    const k = i - (pins - 1) / 2, turn = (x: number, y: number) => { const p = [[x, y], [-y, x], [-x, -y], [y, -x]][side]; return `${n(p[0])} ${n(p[1])}`; };
    const a = half + 7 + (pins / 2 - Math.abs(k)) * 5, jog = Math.abs(k) * gap * 0.95, b = a + jog, x = k * gap + Math.sign(k) * jog, end = Math.max(b + 8, reach[0] + r() * (reach[1] - reach[0]));
    wires += `M${turn(k * gap, half)}L${turn(k * gap, a)}L${turn(x, b)}L${turn(x, end)}`;
    const [cx, cy] = turn(x, end).split(' ');
    holes += `<circle cx="${cx}" cy="${cy}" r="3"/>`;
  }
  return { wires, holes };
};
const chip = (x: number, y: number, size: number, pins: number, words = '') => {
  const gap = (size - 8) / pins, legs = Array.from({ length: pins }, (_, i) => { const p = n(-size / 2 + 4 + gap * (i + 0.5)); return `M${p} ${-size / 2 - 5}V${size / 2 + 5}M${-size / 2 - 5} ${p}H${size / 2 + 5}`; }).join('');
  return `<g transform="translate(${x} ${y})"><path d="${legs}" stroke="#d9dde0" stroke-width="${n(gap * 0.45)}"/><rect x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" rx="3" fill="#17191b"/><circle cx="${-size / 2 + 8}" cy="${-size / 2 + 8}" r="2.4" fill="#5a6066"/>${words ? `<text y="4" text-anchor="middle" font-size="11" fill="#9aa1a7">${words}</text>` : ''}</g>`;
};
/** Small parts in rows: the ends are solder. */
const smalls = (x: number, y: number, count: number, step: number, colour = '#c9b48f') => Array.from({ length: count }, (_, i) => `<g transform="translate(${x + i * step} ${y})"><path fill="#dfe3e6" d="M-4-8H4V8H-4z"/><path fill="${colour}" d="M-4-4.5H4V4.5H-4z"/></g>`).join('');
const main = routes('board', 41, 9, 8.6, [80, 128]);

const PARTS = [
  ['Glass', 'Scratched it? Four screws and it is off.', 18], ['Paper display', 'Reads in full sun, uses no power to stay on.', 34],
  ['Board', 'Measures dust, gases and damp every minute.', 46], ['Battery', 'Lasts a winter. Swap it by hand.', 12], ['Case', 'One block of recycled aluminium.', 29],
] as const;
const STEP = 7.8;
const layers = [
  `<path fill="#0c0e10" fill-opacity=".92" fill-rule="evenodd" d="M44 0H356A44 44 0 0 1 400 44V356A44 44 0 0 1 356 400H44A44 44 0 0 1 0 356V44A44 44 0 0 1 44 0zM52 30A22 22 0 0 0 30 52V348A22 22 0 0 0 52 370H348A22 22 0 0 0 370 348V52A22 22 0 0 0 348 30z"/><path fill="#fff" fill-opacity=".14" d="M52 30H348A22 22 0 0 1 370 52V348A22 22 0 0 1 348 370H52A22 22 0 0 1 30 348V52A22 22 0 0 1 52 30z"/><path fill="#fff" fill-opacity=".34" d="M52 30H214L30 214V52A22 22 0 0 1 52 30zM252 30H292L30 292V252z"/><circle cx="200" cy="385" r="4" fill="#3b4147"/>`,
  `<rect width="400" height="400" rx="44" fill="#23272a"/><rect x="26" y="26" width="348" height="348" rx="16" fill="#dcdfda"/><g fill="#1b1e20" font-weight="500"><text x="52" y="88" font-size="26">Kitchen</text><text x="46" y="226" font-size="138" letter-spacing="-8">412</text><text x="52" y="266" font-size="24">Good air, nothing to do</text></g><path fill="none" stroke="#1b1e20" stroke-width="3" stroke-linejoin="round" d="M52 336L76 330L98 334L120 312L142 322L166 300L190 306L212 290L236 318L260 324L284 312L308 328L346 320"/><path stroke="#1b1e20" stroke-opacity=".4" stroke-dasharray="2 5" d="M52 350H348"/>`,
  `<rect width="400" height="400" rx="44" fill="var(--board)"/><rect x="5" y="5" width="390" height="390" rx="40" fill="none" stroke="var(--trace)" stroke-width="1.5"/>
      <g transform="translate(186 206)" fill="none" stroke="var(--trace)" stroke-width="2.6">${`<path d="${main.wires}"/>`}<g fill="var(--board)" stroke="#e2b562" stroke-width="2">${main.holes}</g></g>
      <path fill="none" stroke="#e2b562" stroke-width="4" d="M300 34H366V52H318V66H366V80H318V94H366V116"/>
      ${chip(186, 206, 82, 9, 'K2')}${chip(92, 82, 44, 5)}${chip(318, 306, 50, 6)}
      <g transform="translate(66 318)"><circle r="34" fill="#c5cacf"/><circle r="27" fill="#8c939a"/>${[[0, 0], [12, 0], [-12, 0], [6, 10.4], [-6, 10.4], [6, -10.4], [-6, -10.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#22262a"/>`).join('')}</g>
      ${smalls(150, 60, 6, 15)}${smalls(300, 166, 5, 15, '#26292c')}${smalls(140, 346, 7, 15)}
      <path fill="#e9ebec" d="M150 376h92v24h-92z"/><path stroke="#e2b562" stroke-width="5" d="M160 384v12M172 384v12M184 384v12M196 384v12M208 384v12M220 384v12M232 384v12"/>
      <g fill="#fff" fill-opacity=".75" font-size="12"><text x="118" y="36">Tern air monitor, board 4</text><text x="34" y="272">Dust</text></g>${[[24, 24], [376, 376], [24, 376]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#e2b562"/><circle cx="${x}" cy="${y}" r="5" fill="#101214"/>`).join('')}`,
  `<path fill="#33383c" fill-rule="evenodd" d="M44 0H356A44 44 0 0 1 400 44V356A44 44 0 0 1 356 400H44A44 44 0 0 1 0 356V44A44 44 0 0 1 44 0zM48 28A20 20 0 0 0 28 48V352A20 20 0 0 0 48 372H352A20 20 0 0 0 372 352V48A20 20 0 0 0 352 28z"/><rect x="28" y="28" width="344" height="344" rx="20" fill="#1c2023"/>
      <rect x="44" y="44" width="230" height="312" rx="12" fill="#d5d9dc"/><path fill="#fff" fill-opacity=".5" d="M56 44H120L44 160V56A12 12 0 0 1 56 44z"/><path fill="var(--accent)" d="M44 236H274V320H44z"/><g fill="#23272a" font-weight="500"><text x="62" y="92" font-size="24">3,000 mAh</text><text x="62" y="120" font-size="16">Lift here</text></g><path fill="none" stroke="#c8231c" stroke-width="6" d="M274 78H312V120"/><path fill="none" stroke="#111" stroke-width="6" d="M274 94H298V120"/><rect x="288" y="118" width="36" height="24" rx="3" fill="#eceef0"/>
      <g transform="translate(323 266)" fill="none" stroke="#4d545a" stroke-width="4">${[10, 20, 30, 40].map((r) => `<circle r="${r}"/>`).join('')}</g>`,
  `<rect width="400" height="400" rx="44" fill="#d9dcdf"/><rect x="16" y="16" width="368" height="368" rx="30" fill="#a9afb4"/><rect x="22" y="24" width="360" height="360" rx="26" fill="#c3c8cc"/>${[[48, 48], [352, 48], [48, 352], [352, 352]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#e6e9eb"/><circle cx="${x}" cy="${y}" r="7" fill="#50575d"/>`).join('')}<g transform="translate(200 200)" stroke="#8c9399" stroke-width="7" stroke-linecap="round">${Array.from({ length: 9 }, (_, i) => `<path d="M-70 ${i * 17 - 68}H70"/>`).join('')}</g>`,
];
/** The edge of a slab: its outline, step by step, towards what is down on the screen. */
const thick = (px: number, colour: string) => Array.from({ length: px }, (_, i) => `${-(i + 1)}px ${i + 1}px 0 ${colour}`).join(', ');

add({
  id: 'features-apart', kind: 'Features', fine: true, name: 'Product that comes apart in layers', tags: 'hardware product exploded view parts repair isometric 3d circuit board device specs toggle technical', height: 900, fonts: ['geist'], body: 'geist',
  palette: { bg: '#ff6b2c', ink: '#1b0d06', accent: '#0f7a5f', soft: '#ff9361' },
  css: ({ p, dark }) => `${base(p)}${button('var(--ink)', on(p.ink, '#17131f', p.bg === '#ff6b2c' ? '#fff3ec' : '#ffffff'))}
    --board: ${mix(p.accent, '#04100c', 0.62)}; --trace: ${mix(p.accent, '#e8fff6', 0.3)};
    display: grid; grid-template-columns: minmax(0, 24rem) minmax(0, 1fr); gap: 3rem; align-items: center; padding: 5rem var(--side) 5.5rem;
    h2 { max-width: 9ch; font-size: clamp(2.75rem, 5.4vw, 4.75rem); line-height: 0.95; }
    .wk-copy { display: grid; justify-items: start; gap: 1.5rem; }
    .wk-copy p { max-width: 32ch; font-size: 1.1875rem; }
    .wk-do { display: flex; flex-wrap: wrap; gap: 0.6rem; }
    .wk-do input { position: absolute; width: 1px; height: 1px; opacity: 0; }
    .wk-do input:focus-visible + .wk-btn { outline: 2px solid currentColor; outline-offset: 3px; }
    .wk-off { display: none; }
    .wk-do input:checked + .wk-btn .wk-off { display: inline; }
    .wk-do input:checked + .wk-btn .wk-on { display: none; }
    .wk-stage { --step: ${STEP}rem; --low: 9.5rem; position: relative; height: calc(var(--step) * 0.8192 * 4 + 21rem); }
    .wk-layer { position: absolute; left: 14.5rem; bottom: var(--low); width: 19.5rem; height: 19.5rem; margin: 0 0 -9.75rem -9.75rem; border-radius: 11%; transform: rotateX(55deg) rotateZ(-45deg) translateZ(calc(var(--step) * var(--k))); transition: transform 1100ms cubic-bezier(0.3, 1.35, 0.4, 1), filter 260ms; animation: wk-apart 1300ms cubic-bezier(0.3, 1.35, 0.4, 1) backwards; }
    .wk-layer svg { overflow: visible; }
    .wk-l0 { --k: 4; --shut: 50px; box-shadow: ${thick(4, '#000000')}; }
    .wk-l1 { --k: 3; --shut: 44px; box-shadow: ${thick(5, '#0f1113')}; }
    .wk-l2 { --k: 2; --shut: 38px; box-shadow: ${thick(5, 'color-mix(in oklab, var(--board) 60%, #000)')}; }
    .wk-l3 { --k: 1; --shut: 24px; box-shadow: ${thick(14, '#15181a')}; }
    .wk-l4 { --k: 0; --shut: 0px; box-shadow: ${thick(26, '#8b9298')}, -5rem 5rem 4rem 0.5rem color-mix(in oklab, ${dark ? '#000' : 'var(--ink)'} ${dark ? 70 : 55}%, transparent); }
    &:has(.wk-do input:checked) .wk-layer { transform: rotateX(55deg) rotateZ(-45deg) translateZ(var(--shut)); translate: 0 calc(var(--step) * -1.45); }
    &:has(.wk-do input:checked) .wk-parts i { scale: 0 1; }
    .wk-parts { position: absolute; left: 29rem; right: 0; bottom: calc(var(--low) - var(--step) * 0.4096); display: grid; grid-auto-rows: calc(var(--step) * 0.8192); }
    .wk-parts li { position: relative; display: grid; grid-template-columns: 1fr auto; align-content: center; align-items: baseline; column-gap: 1rem; padding-left: 0.9rem; }
    .wk-parts a { font-size: 1.125rem; font-weight: 600; letter-spacing: -0.02em; }
    .wk-parts a::after { content: ''; position: absolute; inset: 0; }
    .wk-parts b { font-weight: 600; font-variant-numeric: tabular-nums; }
    .wk-parts span { grid-column: 1 / -1; font-size: 0.9375rem; line-height: 1.35; opacity: 0.86; }
    .wk-parts i { position: absolute; right: 100%; top: 50%; width: 2.6rem; height: 1.5px; background: currentColor; transform-origin: 100% 50%; transition: scale 500ms var(--out); }
    .wk-parts i::before { content: ''; position: absolute; left: -0.25rem; top: -0.22rem; width: 0.5rem; height: 0.5rem; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 2px var(--bg); }
${[0, 1, 2, 3, 4].map((i) => `    &:has(.wk-parts li:nth-child(${i + 1}):is(:hover, :focus-within)) .wk-l${i} { translate: 0 -0.75rem; filter: brightness(1.12); }`).join('\n')}
    .wk-layer { transition: transform 1100ms cubic-bezier(0.3, 1.35, 0.4, 1), translate 700ms cubic-bezier(0.3, 1.3, 0.4, 1), filter 260ms; }
    @media (max-width: 72rem) { grid-template-columns: minmax(0, 1fr); .wk-stage { max-width: 48rem; } }
    @media (max-width: 48rem) { padding: 4rem var(--side); .wk-stage { height: auto; padding-top: calc(var(--step) * 0.8192 * 4 + 16.5rem); --step: 4.4rem; } .wk-layer { left: 50%; bottom: auto; top: calc(var(--step) * 0.8192 * 4 + 6.75rem); width: 14.5rem; height: 14.5rem; margin: -7.25rem 0 0 -7.25rem; } .wk-parts { position: static; grid-auto-rows: auto; gap: 1rem; margin-top: 1rem; } .wk-parts li { padding: 0 0 1rem; border-bottom: 1px solid var(--line); } .wk-parts i { display: none; } }`,
  after: '@keyframes wk-apart { from { transform: rotateX(55deg) rotateZ(-45deg) translateZ(var(--shut)); } }',
  html: () => `
    <section class="wk-features-apart">
      <div class="wk-copy">
        <h2>Five parts, all for sale</h2>
        <p>Tern measures the air in your kitchen for ten years, because nothing in it is glued. When one part gives up, you buy that part.</p>
        <div class="wk-do"><input type="checkbox" id="wk-shut"><label class="wk-btn" for="wk-shut"><span class="wk-on">Put it back together</span><span class="wk-off">Take it apart</span></label><a class="wk-btn wk-soft" href="#">Read the repair guide</a></div>
      </div>
      <div class="wk-stage">
        ${[4, 3, 2, 1, 0].map((i) => `<div class="wk-layer wk-l${i}" aria-hidden="true"><svg viewBox="0 0 400 400">${layers[i]}</svg></div>`).join('\n        ')}
        <ul class="wk-parts">
          ${PARTS.map(([name, what, price]) => `<li><i aria-hidden="true"></i><a href="#">${name}</a><b>$${price}</b><span>${what}</span></li>`).join('\n          ')}
        </ul>
      </div>
    </section>`,
});
