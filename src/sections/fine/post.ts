import { add, contrast } from '../kit.ts';
import { base, grain, mix, twice } from './parts.ts';
import { rng } from '../../lib/geometry.ts';

/* ── What customers say, as letters that came by air. The portrait is the stamp, and its value is what they gained ── */

interface Letter { name: string; role: string; firm: string; town: string; date: string; words: string; worth: [string, string] }
const LETTERS: Letter[] = [
  { name: 'Hana Rahimi', role: 'Head of operations', firm: 'Tidewater Clinics', town: 'Tromsø', date: '24 11 26', worth: ['0', 'calls'], words: 'We stopped chasing each other for dates. The plan is right on Monday, and it is still right on Friday.' },
  { name: 'Robin Achterberg', role: 'Workshop lead', firm: 'Oak and Anvil', town: 'Utrecht', date: '02 12 26', worth: ['1', 'lunch'], words: 'I had a drawer of notebooks for this. My apprentice set it up over lunch, and the drawer has been empty since.' },
  { name: 'Teo Marchetti', role: 'Flight planning', firm: 'Lowland Air', town: 'Ostend', date: '09 12 26', worth: ['9', 'days'], words: 'It told us about the clash nine days early. That is one call to a supplier, not a weekend for forty people.' },
];
const random = rng('sorted');
/** The bars a sorting machine prints along the bottom edge. */
const BARS = `M${Array.from({ length: 46 }, (_, i) => (random() < 0.62 ? `${i * 7} 0v18` : '')).filter(Boolean).join('M')}`;
const WAVES = Array.from({ length: 6 }, (_, i) => `M196 ${62 + i * 15}q17-13 34 0t34 0 34 0 34 0 34 0 34 0`).join('');
const postmark = ({ town, date }: Letter) => `<svg class="wk-mark" viewBox="0 0 400 200" fill="none" stroke="currentColor" stroke-width="3.4" aria-hidden="true"><g filter="url(#wk-worn)"><circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="60" stroke-width="2.2"/><path d="M47 83H153M47 117H153" stroke-width="2.2"/><path d="${WAVES}"/><g fill="currentColor" stroke="none" text-anchor="middle"><text font-size="24"><textPath href="#wk-round" startOffset="50%">${town}</textPath></text><text font-size="17"><textPath href="#wk-under" startOffset="50%">Air mail</textPath></text><text x="100" y="108" font-size="23">${date}</text></g></g></svg>`;

add({
  id: 'quotes-airmail', kind: 'Customers', fine: true, name: 'Customer letters by air mail', tags: 'testimonial review quote customer portrait stamp envelope letter post serif editorial', height: 860, body: 'geist', fonts: ['news'], cast: ['greeter', 'reader', 'stargazer'], style: 'lino',
  palette: { bg: '#dce7f2', ink: '#1a2a55', accent: '#dd3a2c', soft: '#f6b73c' },
  after: '@keyframes wk-stick { from { opacity: 0; translate: 1.5rem -2rem; rotate: 16deg; scale: 1.22; } }\n@keyframes wk-thump { from { opacity: 0; scale: 1.5; } 55% { opacity: 1; scale: 0.96; } }\n@keyframes wk-said { from { opacity: 0; } }',
  css: ({ p, dark }) => {
    const [deep, pale] = dark ? [mix(p.bg, '#000000', 0.3), mix(p.ink, '#ffffff', 0.5)] : [p.ink, '#fdfcf8'];
    const print = dark ? p.ink : mix(p.ink, '#000000', 0.45);
    const stripes = dark ? [p.accent, p.ink, mix(p.soft, p.ink, 0.12)] : [p.accent, '#ffffff', p.ink];
    const some = (rule: (i: number) => string) => [1, 2, 3].map(rule).join(', ');
    return `${base(p, true)}
    --edge: clamp(0.8rem, 1.7vw, 1.5rem);
    box-sizing: border-box; min-height: 53.75rem; padding: calc(var(--edge) + 3.6rem) var(--side) calc(var(--edge) + 3rem);
    &::before { content: ''; position: absolute; inset: 0; padding: var(--edge); background: repeating-linear-gradient(-45deg, ${stripes[0]} 0 1.55rem, ${stripes[1]} 0 3.1rem, ${stripes[2]} 0 4.65rem, ${stripes[1]} 0 6.2rem); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }
    &::after { content: ''; position: absolute; inset: var(--edge); ${grain(dark ? 0.25 : 0.5)} }
    > input { position: absolute; opacity: 0; pointer-events: none; }
    .wk-defs { position: absolute; width: 0; height: 0; }
    .wk-letters { display: grid; }
    .wk-letter { grid-area: 1 / 1; display: grid; grid-template: auto 1fr / minmax(0, 1fr) auto; column-gap: 3rem; visibility: hidden; }
    address { font-style: normal; font-size: 1.0625rem; line-height: 1.45; } address b { display: block; font-weight: 600; }
    blockquote { margin: 0; align-self: end; padding-top: 3rem; }
    blockquote p { max-width: min(19ch, 100% - 7rem); font: 400 clamp(2.15rem, 4.75vw, 4.25rem)/1.05 Newsreader, Georgia, serif; letter-spacing: -0.032em; text-wrap: pretty; }
    .wk-post { position: relative; grid-row: 1 / 3; grid-column: 2; align-self: start; }
    .wk-stamp { --u: 1rem; position: relative; width: calc(var(--u) * 20); height: calc(var(--u) * 25); rotate: 2.5deg; filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.35)) drop-shadow(0 0.5rem 0.7rem rgb(0 0 0 / 0.16)); }
    .wk-paper { position: absolute; inset: 0; background: linear-gradient(150deg, #ffffff, #f3efe6); color: ${deep}; mask: radial-gradient(circle calc(var(--u) * 0.31), #0000 94%, #000) calc(var(--u) / -2) calc(var(--u) / -2) / var(--u) var(--u), linear-gradient(#000 0 0) center / calc(100% - var(--u)) calc(100% - var(--u)) no-repeat; }
    .wk-field { position: absolute; inset: calc(var(--u) * 1.25) calc(var(--u) * 1.25) calc(var(--u) * 3.35); overflow: hidden; background: repeating-linear-gradient(rgb(255 255 255 / 0.2) 0 1px, transparent 1px calc(var(--u) * 0.27)) var(--field); }
    .wk-field svg { position: absolute; left: 50%; bottom: calc(var(--u) * -1.4); width: auto; height: 92%; max-width: none; translate: -50%; }
    .wk-worth { position: absolute; left: calc(var(--u) * 2.1); top: calc(var(--u) * 1.75); display: flex; align-items: baseline; gap: calc(var(--u) * 0.35); color: var(--worth); font: 600 calc(var(--u) * 3.6)/1 Geist, system-ui, sans-serif; letter-spacing: -0.05em; } .wk-worth small { font-size: calc(var(--u) * 1.3); letter-spacing: -0.01em; }
    .wk-firm { position: absolute; left: calc(var(--u) * 1.25); right: calc(var(--u) * 1.25); bottom: calc(var(--u) * 1.35); display: flex; justify-content: space-between; align-items: baseline; font-size: calc(var(--u) * 1.18); font-weight: 600; line-height: 1; letter-spacing: -0.015em; white-space: nowrap; } .wk-firm small { font-size: calc(var(--u) * 0.72); font-weight: 450; }
    .wk-mark { position: absolute; left: -9.6rem; top: 11.4rem; width: 27rem; rotate: -9deg; transform-origin: 25% 50%; color: ${print}; opacity: 0.86; mix-blend-mode: ${dark ? 'normal' : 'multiply'}; overflow: visible; }
    .wk-mark text { font-family: Geist, system-ui, sans-serif; font-weight: 600; letter-spacing: 0.03em; }
${[p.accent, dark ? mix(p.accent, p.bg, 0.45) : mix(p.ink, '#7fb2d9', 0.5), p.soft].map((field, i) => `    .wk-letter:nth-child(${i + 1}), .wk-picks label:nth-child(${i + 1}) { --field: ${field}; --worth: ${contrast(field, pale) >= 2.8 ? pale : deep}; }`).join('\n')}
    ${some((i) => `#wk-letter-${i}:checked ~ .wk-letters .wk-letter:nth-child(${i})`)} { visibility: visible; address, blockquote { animation: wk-said 420ms backwards; } .wk-stamp { animation: wk-stick 460ms cubic-bezier(0.2, 0.9, 0.3, 1) backwards; } .wk-mark { animation: wk-thump 300ms 520ms cubic-bezier(0.3, 0, 0.2, 1) backwards; } }
    .wk-foot { display: flex; align-items: end; justify-content: space-between; gap: 2rem; margin-top: 3.25rem; }
    .wk-picks { --pad: 0.6rem; display: flex; gap: 0.35rem; margin-left: calc(var(--pad) * -1); }
    .wk-picks label { position: relative; display: grid; padding: var(--pad); border-radius: 10px; cursor: pointer; transition: translate 260ms var(--out); }
    .wk-picks .wk-stamp { --u: 0.25rem; rotate: none; filter: drop-shadow(0 1px 1.5px rgb(0 0 0 / 0.4)); } .wk-picks .wk-field { inset: calc(var(--u) * 1.6); }
    @media (hover: hover) { .wk-picks label:hover { translate: 0 -4px; } }
    .wk-picks label::after { content: ''; position: absolute; left: var(--pad); right: var(--pad); bottom: 0; height: 3px; border-radius: 9px; background: var(--ink); scale: 0 1; transition: scale 320ms var(--out); }
    ${some((i) => `#wk-letter-${i}:checked ~ .wk-foot label:nth-child(${i})::after`)} { scale: 1; }
    ${some((i) => `#wk-letter-${i}:focus-visible ~ .wk-foot label:nth-child(${i})`)} { outline: 2px solid var(--ink); outline-offset: 1px; }
    .wk-sorted { display: grid; justify-items: end; gap: 1.5rem; }
    .wk-air { padding: 0.5rem 1.5rem 0.55rem; background: var(--ink); color: ${dark ? p.bg : '#ffffff'}; clip-path: polygon(0.8rem 0, 100% 0, calc(100% - 0.8rem) 100%, 0 100%); font-size: 1.0625rem; font-weight: 600; line-height: 1.2; font-style: italic; white-space: nowrap; } .wk-air span { display: block; font-weight: 450; font-size: 0.875rem; }
    .wk-sorted svg { width: 20rem; stroke: ${mix(p.accent, '#ff8a3c', 0.55)}; stroke-width: 3; opacity: 0.8; }
    @media (max-width: 64rem) { min-height: 0; .wk-letters .wk-stamp { --u: 0.75rem; } .wk-mark { left: -7rem; top: 8.4rem; width: 20rem; } }
    @media (max-width: 40rem) { padding-inline: calc(var(--edge) + 1.1rem); .wk-letter { grid-template-columns: minmax(0, 1fr) auto; column-gap: 1rem; } .wk-letters .wk-stamp { --u: 0.4375rem; } .wk-mark { left: -4.4rem; top: 5rem; width: 12.5rem; } .wk-post { grid-row: 1; } address { font-size: 0.9375rem; padding-right: 2.5rem; } blockquote { grid-column: 1 / -1; align-self: start; padding-top: 4rem; } blockquote p { max-width: 19ch; } .wk-foot { margin-top: 2.25rem; } .wk-sorted svg { display: none; } .wk-picks { --pad: 0.4rem; gap: 0; } .wk-picks .wk-stamp { --u: 0.1875rem; } .wk-foot { gap: 0.5rem; } .wk-air { padding-inline: 1.2rem; font-size: 1rem; } }`;
  },
  html: ({ p, art, dark }) => {
    const ink = dark ? mix(p.bg, '#000000', 0.3) : p.ink;
    const faces = LETTERS.map((_, i) => twice(art(i, { ink: contrast(ink, '#ffffff') > 3 ? ink : '#1b1b22' }).trim(), `wk-sender-${i + 1}`));
    const stamp = (face: string, l?: Letter) => `<div class="wk-stamp"><div class="wk-paper"><div class="wk-field">${face}</div>${l ? `<b class="wk-worth">${l.worth[0]}<small>${l.worth[1]}</small></b><span class="wk-firm">${l.firm}<small>2026</small></span>` : ''}</div></div>`;
    return `
    <section class="wk-quotes-airmail">
      <h2 class="wk-seen">Letters from customers</h2>
      <svg class="wk-defs" aria-hidden="true"><defs><path id="wk-round" d="M27 100a73 73 0 0 1 146 0"/><path id="wk-under" d="M18 100a82 82 0 0 0 164 0"/><filter id="wk-worn" x="-2%" y="-4%" width="104%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" result="d"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -8 6.5"/><feComposite in="d" operator="in"/></filter></defs></svg>
      ${LETTERS.map(({ name }, i) => `<input type="radio" name="wk-letter" id="wk-letter-${i + 1}" aria-label="${name}"${i ? '' : ' checked'}>`).join('')}
      <div class="wk-letters">
        ${LETTERS.map((l, i) => `<article class="wk-letter">
          <address><b>${l.name}</b>${l.role}<br>${l.firm}<br>${l.town}</address>
          <blockquote><p>${l.words}</p></blockquote>
          <div class="wk-post" aria-hidden="true">${stamp(faces[i][0], l)}${postmark(l)}</div>
        </article>`).join('\n        ')}
      </div>
      <div class="wk-foot">
        <div class="wk-picks">${LETTERS.map(({ name }, i) => `<label for="wk-letter-${i + 1}" title="${name}">${stamp(faces[i][1])}</label>`).join('')}</div>
        <div class="wk-sorted" aria-hidden="true"><div class="wk-air">Par avion<span>By air mail</span></div><svg viewBox="0 0 322 18" fill="none"><path d="${BARS}"/></svg></div>
      </div>
    </section>`;
  },
});
