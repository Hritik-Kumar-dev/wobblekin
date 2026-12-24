import { add, eyesOf, hiddenInputs, mix, on, shapeOf } from '../kit.ts';
import { twice } from '../fine/parts.ts';
import { spring, steel } from './parts.ts';

// A busy board: one piece of birch ply with four things to fiddle with. Each feature is a toy that does what it says.

const edge = 'clamp(1.25rem, 6vw, 5.5rem)';
const r = Math.round;
const JOBS = ['Files', 'Comments', 'Approvals', 'Invoices'];
const DAYS = [['Mon', 'Monday? Bold.'], ['Tue', 'Tuesday is taken.'], ['Wed', 'Wednesday works.'], ['Thu', 'Thursday. Lovely.'], ['Fri', 'Friday, before lunch.'], ['Sat', 'Saturday? No.'], ['Sun', 'Sunday is for snails.']];
/** What the octopus can hold up, on springs that fan out from behind its head. */
const HELD = [
  '<path fill="#ffffff" d="M-24-31h32l18 18v44h-50z"/><path fill="#b9d5e4" d="M8-31v18h18z"/><path fill="#7a98ab" d="M-14-6h28v5h-28zM-14 6h28v5h-28zM-14 18h18v5h-18z"/>',
  '<path fill="#ffd45c" d="M-24-26h48a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10H-6l-16 14V16h-2a10 10 0 0 1-10-10v-22a10 10 0 0 1 10-10z"/><path fill="#7a5205" d="M-17-9h34v5h-34zM-17 1h22v5h-22z"/>',
  '<circle fill="#38b36b" r="31"/><path fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d="M-13 1l9 10L14-10"/>',
  '<path fill="#fff4e2" d="M-24-32h48v64l-8-7-8 7-8-7-8 7-8-7-8 7z"/><path fill="#e0503c" d="M-15-22h18v7h-18z"/><path fill="#c9a877" d="M-15-7h30v4h-30zM-15 2h30v4h-30zM-3 11h18v5H-3z"/>',
];
const FAN = [-158, -118, -62, -22];
const COIL = `M20 0${Array.from({ length: 9 }, (_, i) => `q4 ${i % 2 ? 15 : -15} 8 0`).join('')}h14`;

/** A picture with a great deal in it. Three of the cast are hiding there, very small. */
const TOWN = { w: 440, h: 160 };
const GLYPHS = [
  'M-9 9V-2L0-10 9-2V9z', 'M0-12L9 3H4L10 11H-10L-4 3H-9z', 'M0-10L2.9-3.5 10-3.1 4.6 1.6 6.2 8.5 0 4.7-6.2 8.5-4.6 1.6-10-3.1-2.9-3.5z',
  'M-11 0q7-9 15 0l6-5v10l-6-5q-8 9-15 0z', 'M-10 6a6 6 0 0 1 2-11 8 8 0 0 1 14 0 6 6 0 0 1 2 11z', 'M0 9C-14 0-9-10-3-8L0-5 3-8C9-10 14 0 0 9z', 'M-9 0a9 9 0 0 1 18 0H3v8h-6V0z', 'M-2-10h4v8h8v4H2v8h-4V2h-8v-4h8z',
];
const INKS = ['#e0503c', '#17616b', '#e2a11c', '#4f8f4a', '#2f6fb5', '#c65b8a'];
const HIDING: [cast: number, col: number, row: number][] = [[1, 8, 1], [3, 2, 2], [0, 10, 2]];
const spot = (col: number, row: number): [number, number] => [r(22 + col * 36 + (row % 2) * 14), 24 + row * 38];
const ZOOM = 2.5;
const LENS = 58;

add({
  id: 'features-bento', kind: 'Features', name: 'Busy board', tags: 'bento grid product benefits features toy wooden switches calendar search privacy', height: 1094, fonts: ['familjen'], toy: true,
  palette: { bg: '#b4d0ad', ink: '#1a2c22', accent: '#e8472f', soft: '#ffcf4d' }, style: 'flat', cast: ['octopus', 'snail', 'magnifier', 'hedgehog'],
  css: ({ p, cast, style, dark }) => {
    const teal = '#17616b';
    // Whoever lives behind the door stands on tiptoe until it opens, with their eyes at the round window.
    const who = shapeOf(cast[3], style);
    const [wide, eyes] = [Math.min(13, 13.4 * who), eyesOf(cast[3], style)];
    const [aside, up] = [(0.5 - eyes.x) * wide, Math.max(0, 7.9 - (1 - eyes.y) * (wide / who))].map((v) => +v.toFixed(2));
    const seek = (x: number, y: number) => `--lx: ${x}; --ly: ${y};`;
    return `${hiddenInputs()}
    padding: 3.5rem ${edge} 4.5rem; background: radial-gradient(70% 60% at 30% 0, ${mix(p.bg, '#ffffff', dark ? 0.1 : 0.3)}, transparent), ${p.bg}; color: ${p.ink};
    h2 { max-width: 24ch; margin-bottom: 1.9rem; font: 700 clamp(2.6rem, 4.8vw, 4.4rem)/0.98 'Familjen Grotesk', sans-serif; letter-spacing: -0.045em; }
    .wk-board { position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 1.25rem; padding: 2rem; border-radius: 2rem; background: repeating-linear-gradient(91.5deg, rgb(140 84 30 / 0.09) 0 2px, transparent 2px 9px, rgb(140 84 30 / 0.05) 9px 10px, transparent 10px 23px), linear-gradient(120deg, #f3d9ab, #e8c491 55%, #dcb27c); box-shadow: inset 0 2px 0 #fff4dc, 0 3px 0 #a87840, 0 6px 0 #f0d6a8, 0 9px 0 #a87840, 0 12px 0 #ecd0a0, 0 15px 0 #9c6d38, 0 50px 60px -18px rgb(12 26 18 / 0.55); }
    .wk-screw { position: absolute; width: 1.05rem; aspect-ratio: 1; border-radius: 50%; background: linear-gradient(var(--t), transparent 42%, #4c555b 42% 58%, transparent 58%), radial-gradient(circle at 35% 30%, #ffffff, #b9c3c8 45%, #6f7b82); box-shadow: 0 2px 3px rgb(60 30 0 / 0.5); }
    article { position: relative; display: grid; overflow: hidden; min-height: 18.5rem; border-radius: 1.25rem; box-shadow: inset 0 7px 16px rgb(30 12 0 / 0.5), inset 0 0 0 3px rgb(30 12 0 / 0.16), 0 2px 0 #fff2d6; }
    article:nth-of-type(odd) { grid-column: span 7; } article:nth-of-type(even) { grid-column: span 5; }
    article:nth-of-type(3) { grid-column: span 5; } article:nth-of-type(4) { grid-column: span 7; }
    .wk-say { position: relative; z-index: 2; padding: 1.75rem 0 0 1.75rem; }
    h3 { font: 700 2rem/1.05 'Familjen Grotesk', sans-serif; letter-spacing: -0.03em; }
    .wk-say p { max-width: 30ch; margin-top: 0.6rem; line-height: 1.45; }

    .wk-arms { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); background: ${teal}; color: #ffffff; }
    .wk-jobs { display: grid; grid-template-columns: auto auto; justify-content: start; gap: 0.35rem 1.25rem; margin-top: 1rem; }
    .wk-jobs label { display: flex; align-items: center; gap: 0.7rem; min-height: 2.75rem; font-weight: 600; cursor: pointer; }
    .wk-jobs label::before { content: ''; flex: none; width: 3.1rem; height: 1.7rem; border-radius: 99px; background: radial-gradient(circle at 0.85rem 45%, #ffffff 0 0.5rem, #d5dde1 0.52rem 0.66rem, transparent 0.68rem) 0 0 / 200% 100% no-repeat, #0c3a42; box-shadow: inset 0 3px 5px rgb(0 0 0 / 0.5), 0 1px 0 rgb(255 255 255 / 0.25); transition: background-position 260ms cubic-bezier(0.34, 1.6, 0.5, 1), background-color 200ms; }
    .wk-arms svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .wk-pop { transform: scale(0.16); transition: transform 260ms cubic-bezier(0.5, 0, 0.8, 0.4); }
    .wk-thing { filter: drop-shadow(0 4px 3px rgb(0 0 0 / 0.35)); }
    ${JOBS.map((_, i) => `&:has(#wk-job-${i}:checked) { .wk-pop-${i} { transform: none; transition: transform 1100ms ${spring(5, 3, 24)}; } label[for="wk-job-${i}"]::before { background-color: ${mix(p.accent, '#ffffff', 0.05)}; background-position: 1.4rem 0; } }`).join('\n    ')}

    .wk-week { align-content: space-between; background: ${p.soft}; color: ${on(p.soft)}; }
    .wk-says { display: grid; margin-top: 0.5rem; font-weight: 700; }
    .wk-says span { grid-area: 1 / 1; visibility: hidden; }
    .wk-rail { --day: 2; position: relative; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); margin: 0 1.25rem 1.1rem; padding-top: 7.25rem; }
    .wk-rail::before { content: ''; position: absolute; left: 0; right: 0; top: 5.9rem; height: 0.85rem; border-radius: 99px; background: linear-gradient(#8a5a2c, #c9925a 40%, #b57f47); box-shadow: 0 4px 5px rgb(60 30 0 / 0.4), inset 0 2px 2px rgb(255 255 255 / 0.4); }
    .wk-slime { position: absolute; left: 0; top: 5.85rem; width: calc((var(--day) + 0.4) / 7 * 100%); height: 0.42rem; border-radius: 99px; background: linear-gradient(90deg, rgb(255 255 255 / 0), #ffffff 80%); opacity: 0.85; transition: width 2600ms cubic-bezier(0.4, 0, 0.35, 1); }
    .wk-snail { position: absolute; left: calc((var(--day) + 0.5) / 7 * 100%); top: 0; display: grid; align-items: end; width: 8.5rem; height: 6.05rem; margin-left: -4.25rem; transition: left 2600ms cubic-bezier(0.4, 0, 0.35, 1); pointer-events: none; }
    .wk-snail svg { display: block; width: 100%; height: ${shapeOf(cast[1], style) > 1.25 ? 'auto' : '6.05rem'}; transform-origin: 50% 100%; }
    .wk-rail label { display: grid; justify-items: center; gap: 0.3rem; padding: 0.35rem 0 0.4rem; font-weight: 700; cursor: pointer; }
    .wk-rail label::before { content: ''; width: 0.8rem; aspect-ratio: 1; border-radius: 50%; background: currentColor; opacity: 0.28; transition: scale 200ms, opacity 200ms; }
    ${DAYS.map((_, i) => `&:has(#wk-day-${i}:checked) { .wk-rail { --day: ${i}; } .wk-says span:nth-child(${i + 1}) { visibility: visible; } label[for="wk-day-${i}"]::before { opacity: 1; scale: 1.35; } } &:has(#wk-day-${i}:checked:focus) .wk-snail svg { animation: wk-crawl-${i} 650ms ease-in-out 4; }`).join('\n    ')}

    .wk-look { align-content: space-between; background: ${mix('#fff6e2', p.bg, 0.12)}; color: #1a2c22; }
    .wk-find { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.7rem; }
    .wk-find label { display: inline-flex; align-items: center; min-height: 2.25rem; padding: 0 0.95rem; border: 2px solid currentColor; border-radius: 99px; font-weight: 700; font-size: 0.95rem; cursor: pointer; }
    .wk-town { ${seek(...spot(HIDING[0][1], HIDING[0][2]))} position: relative; margin: 0.9rem 1.1rem 1.1rem; border-radius: 0.8rem; background: #fffdf6; box-shadow: inset 0 4px 9px rgb(60 30 0 / 0.35); }
    .wk-town > svg { display: block; width: 100%; height: auto; overflow: visible; }
    .wk-glass { transform: translate(calc(var(--lx) * 1px), calc(var(--ly) * 1px)); transition: transform 700ms cubic-bezier(0.5, 0, 0.2, 1); }
    .wk-large { transform: translate(calc(var(--lx) * -${ZOOM}px), calc(var(--ly) * -${ZOOM}px)) scale(${ZOOM}); transition: transform 700ms cubic-bezier(0.5, 0, 0.2, 1); }
    .wk-cells { position: absolute; inset: 0; display: grid; grid-template: repeat(4, 1fr) / repeat(12, 1fr); }
    ${[1, 3].map((row) => `.wk-cells i:nth-child(n + ${row * 12 + 1}):nth-child(-n + ${row * 12 + 12})`).join(', ')} { translate: 38%; }
    ${HIDING.map(([, col, row], i) => `&:has(:where(#wk-find-${i}):checked) { .wk-town { ${seek(...spot(col, row))} } label[for="wk-find-${i}"] { background: #1a2c22; border-color: #1a2c22; color: #ffffff; } }`).join('\n    ')}
    ${Array.from({ length: 12 }, (_, col) => `.wk-town.wk-town:has(i:nth-child(12n + ${col + 1}):hover) { --lx: calc(${spot(col, 0)[0]} + var(--shift)); }`).join('\n    ')}
    ${[0, 1, 2, 3].map((row) => `.wk-town.wk-town:has(i:nth-child(n + ${row * 12 + 1}):nth-child(-n + ${row * 12 + 12}):hover) { --ly: ${spot(0, row)[1]}; --shift: ${row % 2 ? 14 : 0}; }`).join('\n    ')}
    .wk-town:hover :is(.wk-glass, .wk-large) { transition-duration: 260ms; transition-timing-function: ease-out; }

    .wk-home { grid-template-columns: minmax(0, 1fr) auto; background: ${p.accent}; color: ${on(p.accent)}; }
    .wk-den { position: relative; align-self: end; width: 17rem; height: 16.5rem; margin: 2rem 2.75rem 0 1rem; border: 0.9rem solid #c9925a; border-bottom: 0; border-radius: 9rem 9rem 0 0; background: radial-gradient(70% 60% at 50% 70%, #6d4326, #2a1408); box-shadow: 0 6px 12px rgb(40 0 0 / 0.45), inset 0 0 0 3px #7a4c22; perspective: 60rem; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .wk-in-den { position: absolute; left: 50%; bottom: 0.4rem; width: ${wide.toFixed(1)}rem; transform: translate(calc(-50% + ${aside}rem), -${up}rem); transition: transform 500ms 250ms cubic-bezier(0.34, 1.6, 0.5, 1); }
    .wk-in-den svg { display: block; width: 100%; height: auto; }
    .wk-door { position: absolute; inset: 0; border-radius: 8.1rem 8.1rem 0 0; transform-origin: 0 50%; transition: transform 700ms cubic-bezier(0.5, 0, 0.3, 1); transform-style: preserve-3d; }
    .wk-door::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(circle at 50% 47%, transparent 0 3.05rem, #f0d9a8 3.08rem 3.3rem, #a8732f 3.33rem 3.65rem, transparent 3.68rem), repeating-linear-gradient(90deg, transparent 0 calc(20% - 3px), rgb(0 0 0 / 0.28) calc(20% - 3px) 20%), linear-gradient(100deg, ${mix(teal, '#ffffff', 0.18)}, ${teal} 60%, ${mix(teal, '#000000', 0.2)}); -webkit-mask: radial-gradient(circle at 50% 47%, transparent 3rem, #000000 3.05rem); mask: radial-gradient(circle at 50% 47%, transparent 3rem, #000000 3.05rem); box-shadow: inset 0 0 0 4px rgb(0 0 0 / 0.2); }
    .wk-sign { position: absolute; left: 50%; bottom: 1.4rem; padding: 0.3rem 0.9rem; border-radius: 0.4rem; background: #f0d9a8; color: #3a200c; font-weight: 700; transform: translateX(-50%) rotate(-3deg); box-shadow: 0 3px 4px rgb(0 0 0 / 0.4); backface-visibility: hidden; }
    .wk-bolt { position: absolute; right: -1.9rem; bottom: 5.2rem; width: 4.6rem; height: 1.15rem; border-radius: 99px; background: ${steel}; box-shadow: 0 4px 5px rgb(0 0 0 / 0.5); transition: transform 240ms 560ms cubic-bezier(0.5, 0, 0.3, 1.3); }
    .wk-bolt::after { content: ''; position: absolute; left: 0.7rem; top: -0.55rem; width: 0.95rem; height: 1.4rem; border-radius: 99px; background: ${steel}; box-shadow: 0 3px 4px rgb(0 0 0 / 0.5); }
    .wk-keys { display: grid; margin-top: 1.1rem; font-weight: 700; }
    .wk-keys span { grid-area: 1 / 1; } .wk-keys span + span { visibility: hidden; }
    @media (hover: hover) { .wk-den:hover .wk-door { transform: rotateY(-7deg); } }
    &:has(#wk-open:checked) { .wk-door { transform: rotateY(-112deg); transition-delay: 220ms; } .wk-bolt { transform: translateX(1.6rem); transition-delay: 0ms; } .wk-in-den { transform: translateX(-50%); transition-delay: 600ms; } .wk-keys span { visibility: hidden; } .wk-keys span + span { visibility: visible; } }
    ${[...JOBS.map((_, i) => `#wk-job-${i}`), ...DAYS.map((_, i) => `#wk-day-${i}`), ...HIDING.map((_, i) => `#wk-find-${i}`), '#wk-open'].map((id) => `&:has(${id}:focus-visible) label[for="${id.slice(1)}"]`).join(', ')} { outline: 3px dashed currentColor; outline-offset: 3px; }
    @media (max-width: 66rem) {
      article:nth-of-type(n) { grid-column: 1 / -1; }
    }
    @media (max-width: 40rem) {
      .wk-board { gap: 0.9rem; padding: 1.4rem 1rem; border-radius: 1.5rem; }
      .wk-say { padding: 1.4rem 1.25rem 0; }
      .wk-arms, .wk-home { grid-template-columns: minmax(0, 1fr); }
      .wk-arms > svg { height: 14rem; }
      .wk-jobs { grid-template-columns: auto; gap: 0; } .wk-rail { margin: 0 0.6rem 0.8rem; font-size: 0.88rem; }
      .wk-snail { width: 6.5rem; margin-left: -3.25rem; }
      .wk-den { justify-self: center; margin: 1.75rem 0 0; }
    }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition-duration: 1ms !important; transition-delay: 0s !important; } }`;
  },
  after: DAYS.map((_, i) => `@keyframes wk-crawl-${i} { 0%, 100% { transform: none; } 50% { transform: scale(1.09, 0.94); } }`).join('\n'),
  html: ({ art, cast, style }) => {
    const drawn = [0, 1, 3].map((i) => twice(art(i), `wk-toy-${i}`));
    const [octopus, snail, hedgehog] = drawn.map(([first]) => first);
    const small = (i: number, x: number, y: number) => {
      const id = cast[i];
      const s = shapeOf(id, style);
      const w = Math.min(34, 34 * s);
      const [, box] = drawn[i === 3 ? 2 : i][0].match(/viewBox="([^"]+)"/)!;
      return `<svg x="${r(x - w / 2)}" y="${r(y - w / s / 2)}" width="${r(w)}" height="${r(w / s)}" viewBox="${box}"><use href="#wk-toy-${i}"/></svg>`;
    };
    const town = Array.from({ length: 48 }, (_, i) => {
      const [col, row] = [i % 12, Math.floor(i / 12)];
      const [x, y] = spot(col, row);
      const here = HIDING.find(([, c, w]) => c === col && w === row);
      if (here) return small(here[0], x, y);
      const k = (i * 7 + row * 3) % GLYPHS.length;
      return `<use href="#wk-g${k}" fill="${INKS[(i * 5 + row) % INKS.length]}" transform="translate(${x + ((i * 11) % 7) - 3} ${y + ((i * 13) % 9) - 4})rotate(${((i * 29) % 50) - 25})"/>`;
    }).join('');
    const names = HIDING.map(([i]) => cast[i].replace(/-/g, ' '));
    const s = shapeOf(cast[0], style);
    const [w, h] = s > 1 ? [184, 184 / s] : [184 * s, 184];
    const body = octopus.replace(/^<svg[^>]*>/, (tag) => `<svg x="${r(215 - w / 2)}" y="${r(300 - h)}" width="${r(w)}" height="${r(h)}" viewBox="${tag.match(/viewBox="([^"]+)"/)![1]}">`);
    return `
    <section class="wk-features-bento">
      <h2>Does the boring bits. Keeps the fun ones for you.</h2>
      <div class="wk-board">
        ${['8deg', '64deg', '120deg', '31deg'].map((t, i) => `<i class="wk-screw" style="--t:${t};${i % 2 ? 'right' : 'left'}:.55rem;${i < 2 ? 'top' : 'bottom'}:.55rem"></i>`).join('')}
        <article class="wk-arms">
          <div class="wk-say"><h3>Eight arms of help</h3><p>Everything that piles up, handled in the same place.</p>
            <div class="wk-jobs">${JOBS.map((job, i) => `<input class="wk-in" type="checkbox" id="wk-job-${i}"${i === 1 ? ' checked' : ''}><label for="wk-job-${i}">${job}</label>`).join('')}</div>
          </div>
          <svg viewBox="0 0 430 296" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${FAN.map((a, i) => `<g transform="translate(215 200)rotate(${a})"><g class="wk-pop wk-pop-${i}"><path fill="none" stroke="#dfe7ea" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" transform="translate(48 0)" d="${COIL}"/><g class="wk-thing" transform="translate(166 0)rotate(${-a + (i - 1.5) * 9})">${HELD[i]}</g></g></g>`).join('')}${body}</svg>
        </article>
        <article class="wk-week">
          <div class="wk-say"><h3>No rush</h3><p>Schedule work around how people really spend a week.</p><p class="wk-says" aria-live="polite">${DAYS.map(([, says]) => `<span>${says}</span>`).join('')}</p></div>
          <div class="wk-rail"><i class="wk-slime"></i><div class="wk-snail" aria-hidden="true">${snail}</div>${DAYS.map(([day], i) => `<input class="wk-in" type="radio" name="wk-day" id="wk-day-${i}"${i === 2 ? ' checked' : ''}><label for="wk-day-${i}">${day}</label>`).join('')}</div>
        </article>
        <article class="wk-look">
          <div class="wk-say"><h3>Finds anything</h3><p>Search inside drawings, not just their names.</p>
            <div class="wk-find">${names.map((name, i) => `<input class="wk-in" type="radio" name="wk-find" id="wk-find-${i}"${i ? '' : ' checked'}><label for="wk-find-${i}">${name}</label>`).join('')}</div>
          </div>
          <div class="wk-town" aria-hidden="true">
            <svg viewBox="0 0 ${TOWN.w} ${TOWN.h}"><defs>${GLYPHS.map((d, i) => `<path id="wk-g${i}" d="${d}"/>`).join('')}<clipPath id="wk-eye"><circle r="${LENS}"/></clipPath><linearGradient id="wk-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".5" stop-color="#c78a1f"/><stop offset="1" stop-color="#7a4c0c"/></linearGradient></defs>
              <g id="wk-map">${town}</g>
              <g class="wk-glass"><path stroke="#5a2f12" stroke-width="17" stroke-linecap="round" d="M50 50L92 92"/><path stroke="#a4622c" stroke-width="7" stroke-linecap="round" d="M52 48L90 86"/><circle fill="#1a1005" fill-opacity=".28" cx="4" cy="7" r="${LENS + 5}"/><circle fill="#fffdf6" r="${LENS}"/><g clip-path="url(#wk-eye)"><g class="wk-large"><use href="#wk-map"/></g><circle fill="#8fd0ea" fill-opacity=".16" r="${LENS}"/></g><circle fill="none" stroke="url(#wk-ring)" stroke-width="9" r="${LENS + 2}"/><path fill="none" stroke="#ffffff" stroke-opacity=".85" stroke-width="6" stroke-linecap="round" d="M-42-14A45 45 0 0 1-14-42"/></g>
            </svg>
            <div class="wk-cells">${'<i></i>'.repeat(48)}</div>
          </div>
        </article>
        <article class="wk-home">
          <div class="wk-say"><h3>Prickly about privacy</h3><p>Your work is encrypted, exportable and never used to train anything.</p><p class="wk-keys" aria-live="polite"><span>Bolted from the inside.</span><span>Only you get to open it.</span></p></div>
          <input class="wk-in" type="checkbox" id="wk-open" aria-label="Open the little door">
          <label class="wk-den" for="wk-open"><span class="wk-in-den">${hedgehog}</span><span class="wk-door"><span class="wk-sign">Private</span><i class="wk-bolt"></i></span></label>
        </article>
      </div>
    </section>`;
  },
});
