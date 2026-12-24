import { add, contrast } from '../kit.ts';
import { light } from '../../lib/color.ts';
import { bar, base, button, icon, menu, mix } from './parts.ts';
import { dragon, quetzal, tiger } from './portraits.ts';

// Printed like money: rosettes and bands computed the way a geometric lathe cuts them, and a live lion in engraved lines.

const n = (v: number) => +v.toFixed(1);
/** A closed curve through the middle of its points. */
const loop = (at: (a: number) => number, steps: number) => {
  const p = Array.from({ length: steps }, (_, i) => { const a = (i / steps) * Math.PI * 2; return [at(a) * Math.cos(a), at(a) * Math.sin(a)]; });
  const mid = (i: number) => [0, 1].map((k) => n((p[i % steps][k] + p[(i + 1) % steps][k]) / 2)).join(' ');
  return `M${mid(steps - 1)}${p.map((q, i) => `Q${n(q[0])} ${n(q[1])} ${mid(i)}`).join('')}z`;
};
/** One turn of the lathe: how many petals, between which radii, how many times over, and a slower wave on top. */
export type Turn = [petals: number, inner: number, outer: number, copies: number, wave?: number];
export const rosette = (id: string, turns: Turn[]) => turns.map(([petals, inner, outer, copies, wave = 0], i) => {
  const [mid, amp] = [(inner + outer) / 2, (outer - inner) / 2];
  const d = loop((a) => mid + amp * (Math.cos(petals * a) * (1 - Math.abs(wave)) + wave * Math.cos(petals * 3 * a)), Math.max(48, petals * 10));
  return `<path id="${id}${i}" d="${d}"/>${Array.from({ length: copies - 1 }, (_, k) => `<use href="#${id}${i}" transform="rotate(${n(((k + 1) * 360) / petals / copies)})"/>`).join('')}`;
}).join('');

/** A tile of interlaced waves, as a mask: the colour behind it does the inking. */
const tile = (upright: boolean) => {
  const wave = (amp: number, phase: number, mid = 24) => {
    const p = Array.from({ length: 13 }, (_, i) => [(i / 12) * 48, mid + amp * Math.sin((i / 12) * Math.PI * 2 + phase)]);
    return p.map(([x, y], i) => `${i ? 'L' : 'M'}${upright ? `${n(y)} ${n(x)}` : `${n(x)} ${n(y)}`}`).join('');
  };
  const d = Array.from({ length: 8 }, (_, i) => wave(15, (i / 8) * Math.PI * 2)).join('') + [0, 2.09, 4.19].map((f) => wave(4, f)).join('');
  const rules = upright ? 'M2 0V48M4.5 0V48M43.5 0V48M46 0V48' : 'M0 2H48M0 4.5H48M0 43.5H48M0 46H48';
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48' width='48' height='48' fill='none' stroke='%23000'%20stroke-width='.8'%3E%3Cpath d='${d}'/%3E%3Cpath d='${rules}'%20stroke-width='1'/%3E%3C/svg%3E")`;
};
const [ACROSS, DOWN] = [tile(false), tile(true)];
/** A band of it round the edge, `--band` thick. Tiles stretch a little so that a whole number fits. */
const band = `background: var(--ink); mask: ${ACROSS} top / var(--band) var(--band) round no-repeat, ${ACROSS} bottom / var(--band) var(--band) round no-repeat, ${DOWN} left / var(--band) var(--band) no-repeat round, ${DOWN} right / var(--band) var(--band) no-repeat round;`;

const money = "font-family: 'Bodoni Moda', Didot, Georgia, serif; font-optical-sizing: auto;";
/** Letters cut like engraved ones: solid at the head, open lines at the foot. */
const cut = (from: string, line: string) => `background: linear-gradient(var(--ink) ${from}, transparent 0), repeating-linear-gradient(var(--ink) 0 calc(${line} * 0.62), transparent 0 ${line}); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: 1px var(--ink); -webkit-box-decoration-break: clone; box-decoration-break: clone;`;

add({
  id: 'hero-engraved', kind: 'Heroes', fine: true, name: 'Banknote with a live lion', tags: 'bank finance wealth insurance law heritage money guilloche engraving print 3d webgl creature lion etching interactive', height: 900, fonts: ['bodoni'], body: 'geist',
  palette: { bg: '#dce8dc', ink: '#0f3a2c', accent: '#b3271e', soft: '#bfd3c1' },
  creature: { id: 'lion', options: "{ print: 'lines', backdrop: false, turn: 12, ...(canvas.clientWidth > 1152 ? { zoom: 1.27, shift: [0.27, -0.09], gap: 4.6 } : { zoom: 1.2, shift: [0.04, -0.02], gap: 3.4 }), follow: 0.8, ready: () => canvas.animate({ opacity: [0, 1] }, 1400) }" },
  css: ({ p }) => `${base(p)}${button('var(--ink)', 'var(--bg)')}${bar}
    --band: 2.75rem; --in: 1rem;
    box-sizing: border-box; height: 56.25rem; padding: calc(var(--in) + var(--band));
    background: radial-gradient(circle at 72% 46%, color-mix(in oklab, var(--soft) 90%, var(--bg)), var(--bg) 58%);
    h1 { ${money} font-weight: 600; letter-spacing: -0.03em; }
    .wk-edge { position: absolute; inset: var(--in); ${band} }
    .wk-corners { position: absolute; inset: calc(var(--in) - var(--band) * 0.55); pointer-events: none; }
    .wk-corners svg { position: absolute; width: calc(var(--band) * 2.5); height: calc(var(--band) * 2.5); border-radius: 50%; background: var(--bg); fill: none; stroke: var(--ink); stroke-width: 0.45; }
    .wk-corners svg:nth-child(even) { right: 0; }
    .wk-corners svg:nth-child(n + 3) { bottom: 0; }
    .wk-rose { position: absolute; left: 72%; top: 50%; width: 52rem; height: 52rem; margin: -26rem; fill: none; stroke: var(--ink); stroke-width: 0.16; opacity: 0.5; }
    .wk-rose g { animation: wk-lathe 240s linear infinite; }
    .wk-rose g + g { animation-direction: reverse; }
    canvas { position: absolute; inset: 0; width: 100%; height: 100%; color: var(--ink); }
    .wk-nav { --side: clamp(1rem, 3vw, 2.75rem); height: 5.5rem; }
    .wk-brand { ${money} font-size: 1.375rem; font-weight: 600; letter-spacing: -0.015em; }
    .wk-micro { position: absolute; left: calc(var(--in) + var(--band) + 0.25rem); right: calc(var(--in) + var(--band) + 0.25rem); bottom: calc(var(--in) + var(--band) + 0.3rem); overflow: hidden; ${money} font-size: 3.5px; line-height: 1; letter-spacing: 0.05em; white-space: nowrap; }
    .wk-copy { position: absolute; z-index: 2; left: calc(var(--in) + var(--band) + clamp(1rem, 3vw, 2.75rem)); bottom: calc(var(--in) + var(--band) + 3rem); display: grid; justify-items: start; gap: 1.5rem; pointer-events: none; }
    .wk-copy a { pointer-events: auto; }
    h1 { max-width: 7ch; font-size: clamp(3.25rem, 7.6vw, 7rem); line-height: 0.94; }
    h1 span { ${cut('56%', '0.034em')} }
    .wk-copy p { max-width: 34ch; font-size: 1.1875rem; }
    .wk-do { display: flex; flex-wrap: wrap; gap: 0.6rem; }
    .wk-btn { border-radius: 3px; }
    .wk-rate { position: absolute; z-index: 2; right: calc(var(--in) + var(--band) + clamp(1rem, 3vw, 2.75rem)); top: calc(var(--in) + var(--band) + 5.75rem); display: grid; justify-items: end; font-size: 0.9375rem; pointer-events: none; }
    .wk-rate strong { ${money} margin-bottom: 0.5rem; color: var(--accent); font-size: clamp(2.5rem, 5.6vw, 5rem); font-weight: 600; font-variation-settings: 'opsz' 11; line-height: 0.9; letter-spacing: -0.02em; font-variant-numeric: lining-nums; }
    @media (max-width: 72rem) { height: 70rem; canvas { top: 8rem; bottom: auto; height: 34rem; } .wk-rose { left: 50%; top: 25rem; } .wk-copy { bottom: calc(var(--in) + var(--band) + 2rem); } h1 { max-width: 11ch; } }
    @media (max-width: 48rem) { --band: 1.75rem; --in: 0.5rem; height: 60rem; h1 { max-width: 7ch; } canvas { top: 9rem; height: 22.5rem; } .wk-rose { top: 21rem; width: 34rem; height: 34rem; margin: -17rem; } .wk-copy { right: calc(var(--in) + var(--band) + 1rem); bottom: calc(var(--in) + var(--band) + 1.75rem); gap: 1.1rem; } .wk-rate { top: calc(var(--in) + var(--band) + 4.5rem); } .wk-nav { height: 4.5rem; } }`,
  after: '@keyframes wk-lathe { to { transform: rotate(360deg); } }',
  html: () => `
    <section class="wk-hero-engraved">
      <svg class="wk-rose" viewBox="-100 -100 200 200" aria-hidden="true"><g>${rosette('wk-he-r', [[24, 62, 97, 10], [9, 38, 74, 12, 0.16]])}</g><g>${rosette('wk-he-q', [[16, 20, 50, 10, 0.12]])}</g></svg>
      <div class="wk-edge" aria-hidden="true"></div>
      <div class="wk-corners" aria-hidden="true"><svg viewBox="-25 -25 50 50"><g id="wk-he-c">${rosette('wk-he-c', [[12, 14, 24, 7], [8, 6, 17, 6], [5, 1.5, 8, 4]])}</g></svg>${'<svg viewBox="-25 -25 50 50"><use href="#wk-he-c"/></svg>'.repeat(3)}</div>
      <canvas role="img" aria-label="An engraved lion, drawn in lines like the portrait on a banknote. It follows the pointer and roars when clicked."></canvas>
      <p class="wk-micro" aria-hidden="true">${'Thornquist and Vale keep what they are given. '.repeat(36)}</p>
      ${menu('coin', 'Thornquist &amp; Vale', ['Accounts', 'Lending', 'Trusts', 'Offices'], 'Sign in').replace(/<svg.*?<\/svg>/, '')}
      <div class="wk-copy">
        <h1><span>Money with a long memory</span></h1>
        <p>A private bank for families who think in generations. One banker, one number, no queue.</p>
        <div class="wk-do"><a class="wk-btn" href="#">Meet your banker</a><a class="wk-btn wk-soft" href="#">Read our accounts</a></div>
      </div>
      <p class="wk-rate"><strong>3.85%</strong>on savings, paid monthly</p>
    </section>`,
});

const NOTES = [
  { name: 'Personal', price: 12, words: 'Twelve dollars a month', face: quetzal, who: 'For one person', list: ['One banker who knows your name', 'Current and savings accounts', 'Cards with no fee abroad', 'Answers by the next morning'] },
  { name: 'Family', price: 30, words: 'Thirty dollars a month', face: tiger, who: 'For up to eight people', list: ['One statement for all of you', 'Savings in each child’s own name', 'Wills kept safe and up to date', 'Lending against what you own', 'Answers within the hour'] },
  { name: 'Estate', price: 120, words: 'One hundred and twenty a month', face: dragon, who: 'For what you leave behind', list: ['A banker, a lawyer and an accountant', 'Trusts set up and run for you', 'Property bought, let and looked after', 'A yearly meeting with everyone there', 'Answers at any hour'] },
];
/** Fine waves over the whole note, so faint that they only show as a tint. */
const waves = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 10' width='60' height='10' fill='none' stroke='%23000'%20stroke-width='.5'%3E%3Cpath d='${[0, 2.5, 5, 7.5].map((y) => `M0 ${y + 1.25}q7.5-3 15 0t15 0 15 0 15 0`).join('')}'/%3E%3C/svg%3E")`;
/** Darkens a colour until small print reads on this paper. */
const legible = (hex: string, paper: string) => { let c = hex; for (let i = 0; i < 12 && contrast(c, paper) < 5.5; i++) c = mix(c, '#000000', 0.12); return c; };

add({
  id: 'pricing-notes', kind: 'Pricing and questions', fine: true, name: 'Pricing on three banknotes', tags: 'plans price tiers money bank guilloche engraving print switch tiger dragon bird finance', height: 860, fonts: ['bodoni'], body: 'geist',
  palette: { bg: '#dce8dc', ink: '#0f3a2c', accent: '#b3271e', soft: '#bfd3c1' },
  css: ({ p, dark }) => {
    const [paper, ink] = dark ? [mix(p.ink, '#ffffff', 0.2), p.bg] : [mix(p.bg, '#ffffff', 0.5), p.ink];
    // three notes, three colours: ochre when the accent is a blue already
    const [r, , b] = [1, 3, 5].map((i) => parseInt(p.accent.slice(i, i + 2), 16)), third = b > r - 12 ? '#94600f' : '#28489a';
    const looks = [[mix(paper, ink, 0.05), ink], [mix(paper, p.accent, 0.1), mix(ink, p.accent, 0.62)], [mix(paper, third, 0.12), mix(ink, third, 0.75)]].map(([a, b]) => [a, legible(b, a)]);
    const red = legible(light(p.accent) > 0.75 ? mix(p.accent, '#c02010', 0.5) : p.accent, looks[0][0]);
    const at = (i: number, rule: string) => `    #wk-note-${i}:checked ~ ${rule}`;
    // the other two wait behind the chosen one, high enough to be read and picked
    const back = ['translate(-3%, -46%) rotate(-5deg) scale(0.94)', 'translate(4%, -25%) rotate(3deg) scale(0.97)'];
    return `${base(p)}${button('var(--ink)', 'var(--bg)')}
    padding: 6.5rem var(--side) 7rem;
    h2, h3 { ${money} font-weight: 600; font-variation-settings: 'opsz' 24; letter-spacing: -0.025em; }
    h2 { max-width: 12ch; font-size: clamp(2.75rem, 5vw, 4.5rem); line-height: 0.96; }
    .wk-table { display: grid; grid-template-columns: minmax(0, 1.75fr) minmax(16rem, 1fr); gap: 0 clamp(2rem, 6vw, 5.5rem); align-items: end; }
    .wk-table > input { position: absolute; width: 1px; height: 1px; opacity: 0; }
    .wk-fan { position: relative; container-type: inline-size; padding-top: 24%; }
    .wk-note { --band: 3.1cqw; position: relative; display: block; width: 100%; aspect-ratio: 2.18; border-radius: 0.35cqw; background: var(--paper); color: var(--press); box-shadow: 0 1px 1px rgb(0 0 0 / 0.14), 0 2.2cqw 3.6cqw -1.6cqw rgb(0 0 0 / 0.4); cursor: pointer; transition: transform 760ms cubic-bezier(0.3, 1.25, 0.4, 1), z-index 0ms 180ms; }
    .wk-note + .wk-note { position: absolute; left: 0; bottom: 0; }
${looks.map(([a, b], i) => `    .wk-note:nth-child(${i + 1}) { --paper: ${a}; --press: ${b}; --face: url(${NOTES[i].face}); }`).join('\n')}
    .wk-note::before { content: ''; position: absolute; inset: 1.5cqw; background: var(--press); mask: ${band.split('mask: ')[1].replace(/;$/, '')}; }
    .wk-note::after { content: ''; position: absolute; inset: 5.2cqw; background: var(--press); mask: ${waves} 0 0 / 7.5cqw auto; opacity: 0.2; }
    .wk-note svg { position: absolute; z-index: 1; fill: none; stroke: currentColor; }
    .wk-lathe { left: 5cqw; top: 6cqw; width: 34cqw; height: 34cqw; stroke-width: 0.32; }
    .wk-lathe circle { fill: var(--paper); stroke: none; opacity: 0.82; }
    .wk-note b { ${money} position: absolute; z-index: 2; font-weight: 700; font-variant-numeric: lining-nums; line-height: 1; letter-spacing: -0.03em; }
    .wk-sum { left: 22cqw; top: 23cqw; font-size: 12.5cqw; translate: -50% -50%; }
    .wk-tl, .wk-br { display: grid; place-items: center; min-width: 7.4cqw; height: 5.6cqw; padding: 0 1cqw; background: var(--paper); font-size: 4.4cqw; font-variation-settings: 'opsz' 14; }
    .wk-tl { left: 1.2cqw; top: 1.2cqw; } .wk-br { right: 1.2cqw; bottom: 1.2cqw; }
    .wk-say { position: absolute; z-index: 2; left: 41cqw; top: 8.5cqw; bottom: 8.5cqw; width: 28cqw; display: flex; flex-direction: column; font-size: 1.62cqw; line-height: 1.35; }
    .wk-say span:first-child { ${money} font-size: 2.2cqw; font-weight: 600; }
    .wk-say strong { ${money} margin-top: auto; font-size: 6.3cqw; font-weight: 600; line-height: 1; letter-spacing: -0.03em; }
    .wk-say i { ${money} margin-top: 0.8cqw; font-size: 2cqw; font-style: normal; }
    .wk-say em { margin-top: auto; color: ${red}; font-size: 2.3cqw; font-style: normal; font-weight: 600; letter-spacing: 0.06em; font-variant-numeric: tabular-nums; }
    .wk-face { position: absolute; z-index: 1; right: 7.6cqw; top: 6.6cqw; width: 23cqw; height: 32.6cqw; border: 0.22cqw solid; border-radius: 50%; overflow: hidden; background: repeating-linear-gradient(color-mix(in oklab, currentColor 42%, transparent) 0 0.12cqw, transparent 0 0.5cqw) var(--paper); outline: 0.14cqw solid; outline-offset: 0.5cqw; }
    .wk-face span { position: absolute; inset: 9% -2% -1%; background: var(--paper); mask: var(--face) center bottom / auto 100% no-repeat; }
    .wk-face span + span { background: currentColor; }
${[0, 1, 2].map((i) => {
      const rest = [0, 1, 2].filter((k) => k !== i);
      return [at(i, `.wk-fan .wk-note:nth-child(${i + 1}) { z-index: 3; transform: rotate(-1deg); }`), ...rest.map((k, r) => at(i, `.wk-fan .wk-note:nth-child(${k + 1}) { z-index: ${r + 1}; transform: ${back[r]}; }`)), at(i, `.wk-what article:nth-child(${i + 1}) { opacity: 1; visibility: visible; transition-delay: 160ms; }`)].join('\n');
    }).join('\n')}
    ${[0, 1, 2].map((i) => `#wk-note-${i}:focus-visible ~ .wk-fan .wk-note:nth-child(${i + 1})`).join(', ')} { outline: 3px solid var(--ink); outline-offset: 4px; }
    @media (hover: hover) { .wk-note:hover { translate: 0 -0.5rem; } .wk-note { transition: transform 760ms cubic-bezier(0.3, 1.25, 0.4, 1), translate 300ms var(--out), z-index 0ms 180ms; } }
    .wk-what { display: grid; padding-bottom: 0.5rem; }
    .wk-what article { grid-area: 1 / 1; display: flex; flex-direction: column; align-items: start; opacity: 0; visibility: hidden; transition: opacity 260ms, visibility 260ms; }
    h3 { font-size: 2.25rem; line-height: 1.05; }
    .wk-what p { margin-top: 0.35rem; color: var(--quiet); }
    .wk-what ul { align-self: stretch; margin: 1.5rem 0 1.75rem; border-top: 1px solid var(--line); }
    .wk-what li { display: flex; gap: 0.75rem; align-items: center; padding: 0.7rem 0; border-bottom: 1px solid var(--line); }
    .wk-what li svg { flex: none; width: 1.125rem; color: var(--accent); }
    .wk-what article { min-height: 25rem; } .wk-btn { margin-top: auto; border-radius: 3px; }
    @media (max-width: 60rem) { padding: 4.5rem var(--side); .wk-table { grid-template-columns: minmax(0, 1fr); gap: 2.75rem; margin-top: 1rem; } .wk-what article { min-height: 0; } }`;
  },
  html: () => `
    <section class="wk-pricing-notes">
      <h2>Three fees, printed in full</h2>
      <div class="wk-table">
        ${NOTES.map((k, i) => `<input type="radio" name="wk-note" id="wk-note-${i}" aria-label="${k.name}, $${k.price} a month"${i === 1 ? ' checked' : ''}>`).join('')}
        <div class="wk-fan">
          ${NOTES.map((k, i) => `<label class="wk-note" for="wk-note-${i}">
            <svg class="wk-lathe" viewBox="-100 -100 200 200" aria-hidden="true">${i ? '<use href="#wk-pn-lathe"/>' : `<g id="wk-pn-lathe">${rosette('wk-pn-r', [[18, 70, 98, 9], [12, 44, 78, 10, 0.14]])}<circle r="58"/></g>`}</svg>
            <b class="wk-tl" aria-hidden="true">${k.price}</b><b class="wk-sum">$${k.price}</b><b class="wk-br" aria-hidden="true">${k.price}</b>
            <span class="wk-say"><span>Thornquist &amp; Vale</span><strong>${k.name}</strong><i>${k.words}</i><em>$${(k.price * 12).toLocaleString('en-US')} a year</em></span>
            <span class="wk-face" aria-hidden="true"><span></span><span></span></span>
          </label>`).join('\n          ')}
        </div>
        <div class="wk-what">
          ${NOTES.map((k) => `<article><h3>${k.name}</h3><p>${k.who}</p><ul>${k.list.map((l) => `<li>${icon('check')}${l}</li>`).join('')}</ul><a class="wk-btn" href="#">Open ${/^[AEIOU]/.test(k.name) ? 'an' : 'a'} ${k.name} account</a></article>`).join('\n          ')}
        </div>
      </div>
    </section>`,
});
