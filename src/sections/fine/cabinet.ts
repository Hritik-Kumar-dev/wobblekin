import { add, contrast } from '../kit.ts';
import { base, button, mix } from './parts.ts';
import { light } from '../../lib/color.ts';

/* ── Questions as the drawers of a filing cabinet. Pull one and the answer stands up in it ── */

const ASKED: [question: string, answer: string, by: string][] = [
  ['Can we bring our old plans with us?', 'Yes. Drop in a spreadsheet or a calendar file and we match the columns for you. Most teams are moved over in under an hour.', 'Ines, who moves people in'],
  ['What happens when a date slips?', 'Everything that depends on it moves by the same amount, and the people involved get one message. You can undo it in one click.', 'Joel, who built it'],
  ['Who can see our work?', 'Only the people you invite. Guests see the plans you share with them and nothing else, not even the names of the others.', 'Marta, security'],
  ['Where is our data kept?', 'In the region you choose when you sign up, and nowhere else. On the Company plan you can move it later.', 'Marta, security'],
  ['Can we leave?', 'Any day, without asking. Export every plan as a spreadsheet, and we delete the rest within 30 days.', 'Ines, who also moves people out'],
];
const CHROME = 'linear-gradient(#fdfefe, #c3c9ce 38%, #7f878d 52%, #e6eaed 74%, #a2a9af)';

add({
  id: 'faq-drawers', kind: 'Pricing and questions', fine: true, name: 'Questions in a filing cabinet', tags: 'faq accordion help support drawer cabinet office red steel', height: 888, body: 'geist', fonts: [],
  palette: { bg: '#c5281c', ink: '#fff5f0', accent: '#ffc9a8', soft: '#dc3c2c' },
  css: ({ p }) => {
    const dark = light(p.bg) < 0.45;
    const steel = p.soft;
    const [lit, low, hole] = [mix(steel, '#ffffff', dark ? 0.1 : 0.45), mix(steel, '#0c0406', 0.13), mix(steel, '#0c0406', dark ? 0.62 : 0.55)];
    const floor = mix(p.bg, dark ? '#0c0406' : '#1a1d24', dark ? 0.17 : 0.07);
    const folders = [mix(p.accent, '#ffffff', 0.25), mix(p.accent, steel, 0.3), mix(p.accent, '#ffffff', 0.55)];
    return `${base(p)}${button('var(--ink)', 'var(--bg)')}
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 42.5rem); gap: 3.5rem clamp(2rem, 7vw, 7rem); box-sizing: border-box; min-height: 55.5rem; padding: 6rem var(--side) 4.5rem;
    background: linear-gradient(transparent calc(100% - 8.5rem), ${floor} 0), radial-gradient(70rem 44rem at 72% 30%, ${mix(p.bg, '#ffffff', dark ? 0.09 : 0.5)}, transparent) var(--bg);
    .wk-ask { display: grid; justify-items: start; align-content: start; gap: 1.6rem; }
    h2 { max-width: 9ch; font-size: clamp(2.75rem, 5.6vw, 5rem); letter-spacing: -0.05em; line-height: 0.95; }
    .wk-ask p { max-width: 27ch; font-size: 1.125rem; color: color-mix(in oklab, var(--ink) 86%, var(--bg)); }
    .wk-cabinet { position: relative; align-self: end; padding: 0.9rem; border-radius: 0 0 6px 6px; background: linear-gradient(90deg, ${low}, ${steel} 1.2rem calc(100% - 1.2rem), ${low}); box-shadow: inset 0 1px 0 ${lit}, 0 3rem 3rem -1.6rem rgb(0 0 0 / ${dark ? 0.5 : 0.28}); }
    .wk-cabinet::before { content: ''; position: absolute; left: 0; right: 0; bottom: 100%; height: 1.6rem; background: linear-gradient(${steel}, ${lit}); clip-path: polygon(2.6% 0, 97.4% 0, 100% 100%, 0 100%); }
    .wk-cabinet::after { content: ''; position: absolute; left: 0.9rem; right: 0.9rem; top: 100%; height: 0.8rem; background: ${mix(steel, '#0c0406', 0.8)}; border-radius: 0 0 3px 3px; }
    details { --front: 5.25rem; position: relative; interpolate-size: allow-keywords; padding-bottom: var(--front); background: ${hole}; box-shadow: 0 0 0 2px ${hole}; }
    details + details { margin-top: 0.6rem; }
    details[open] { z-index: 1; }
    details::details-content { height: 0; overflow: clip; overflow-clip-margin: 0; transition: height 620ms cubic-bezier(0.3, 1.18, 0.4, 1), content-visibility 620ms allow-discrete; }
    details[open]::details-content { height: auto; }
    summary { position: absolute; inset: auto 0 0; display: flex; align-items: center; justify-content: space-between; gap: 1rem; height: var(--front); padding: 0 1.5rem; border-radius: 3px; background: linear-gradient(${mix(steel, '#ffffff', dark ? 0.07 : 0.4)}, ${steel} 30%, ${low}); box-shadow: inset 0 1px 0 ${lit}, inset 0 -1px 0 rgb(0 0 0 / 0.28), 0 2px 3px rgb(0 0 0 / 0.35); list-style: none; cursor: pointer; transition: left 620ms cubic-bezier(0.3, 1.18, 0.4, 1), right 620ms cubic-bezier(0.3, 1.18, 0.4, 1), box-shadow 420ms; }
    summary::-webkit-details-marker { display: none; }
    details[open] summary { left: -1.15rem; right: -1.15rem; box-shadow: inset 0 1px 0 ${lit}, inset 0 -1px 0 rgb(0 0 0 / 0.28), 0 1px 0 ${mix(steel, '#0c0406', 0.5)}, 0 1.6rem 1.6rem -0.5rem rgb(0 0 0 / ${dark ? 0.6 : 0.35}); }
    .wk-label { flex: 0 1 25rem; min-width: 0; padding: 4px; border-radius: 4px; background: ${CHROME}; box-shadow: 0 2px 3px rgb(0 0 0 / 0.4), inset 0 0 0 0.5px rgb(0 0 0 / 0.4); }
    .wk-label span { display: flex; align-items: center; min-height: 2.6rem; padding: 0.25rem 0.9rem; border-radius: 1.5px; background: linear-gradient(#e9e9e6, #fdfdfb 0.5rem); color: #191713; font-size: 1.0625rem; font-weight: 550; line-height: 1.2; letter-spacing: -0.015em; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.35); }
    .wk-pull { position: relative; flex: none; width: 6rem; height: 1.9rem; border-radius: 0.3rem 0.3rem 1.5rem 1.5rem / 0.3rem 0.3rem 1.35rem 1.35rem; background: ${CHROME}; box-shadow: inset 0 0 0 0.5px rgb(0 0 0 / 0.45), inset 0 -0.3rem 0.4rem rgb(0 0 0 / 0.3), 0 0.55rem 0.6rem -0.1rem rgb(0 0 0 / 0.5); transition: translate 260ms var(--out); }
    .wk-pull::before { content: ''; position: absolute; inset: -0.2rem -0.45rem auto; height: 0.5rem; border-radius: 2px; background: linear-gradient(#fff, #b9c0c5 60%, #868e94); box-shadow: 0 1px 2px rgb(0 0 0 / 0.5); }
    @media (hover: hover) { details:not([open]) summary:hover .wk-pull { translate: 0 0.2rem; } details:not([open]) summary:hover { left: -0.25rem; right: -0.25rem; } }
    summary:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
    .wk-inside { position: relative; padding: 2.6rem 1.5rem 0; background: linear-gradient(${mix(hole, '#000000', 0.45)}, ${hole} 3rem, ${mix(hole, steel, 0.4)}); }
    .wk-inside::before, .wk-inside::after { content: ''; position: absolute; top: 0; bottom: 0; width: 1.15rem; background: linear-gradient(${mix(steel, '#0c0406', 0.5)}, ${steel}); }
    .wk-inside::before { left: 0; clip-path: polygon(0 0, 0 0, 45% 100%, 0 100%); } .wk-inside::after { right: 0; clip-path: polygon(100% 0, 100% 0, 100% 100%, 55% 100%); }
    .wk-folder { position: absolute; left: 1.5rem; right: 1.5rem; bottom: 0; }
${folders.map((c, i) => `    .wk-folder:nth-child(${i + 1}) { top: ${0.8 + i * 0.62}rem; background: ${c}; clip-path: polygon(0 0.7rem, ${8 + i * 26}% 0.7rem, ${9.5 + i * 26}% 0, ${27 + i * 26}% 0, ${28.5 + i * 26}% 0.7rem, 100% 0.7rem, 100% 100%, 0 100%); filter: brightness(${0.78 + i * 0.09}); }`).join('\n')}
    .wk-sheet { position: relative; display: grid; gap: 0.9rem; padding: 1.5rem 1.6rem 1.9rem; border-radius: 2px 2px 0 0; background: linear-gradient(#fffefb 70%, #dedbd4); color: #1b1916; box-shadow: 0 -2px 8px rgb(0 0 0 / 0.3); transition: translate 720ms 60ms cubic-bezier(0.3, 1.2, 0.4, 1); }
    details:not([open]) .wk-sheet { translate: 0 60%; }
    .wk-sheet p { max-width: 52ch; font-size: 1.0625rem; line-height: 1.5; text-wrap: pretty; }
    .wk-sheet small { font-size: 0.875rem; color: ${contrast('#fffefb', p.bg) >= 4.5 ? p.bg : '#5f5a52'}; font-weight: 500; }
    @media (max-width: 64rem) { grid-template-columns: minmax(0, 1fr); min-height: 0; padding-top: 4rem; .wk-ask p { max-width: 36ch; } h2 { max-width: none; } .wk-cabinet { margin: 1.6rem 0.25rem 0; } }
    @media (max-width: 40rem) { details { --front: 5.5rem; } summary { padding: 0 0.8rem; } .wk-pull { width: 3.6rem; } .wk-label { flex: 1; } .wk-label span { font-size: 1rem; min-height: 3rem; padding-inline: 0.7rem; } .wk-inside { padding-inline: 0.8rem; } .wk-folder { left: 0.8rem; right: 0.8rem; } .wk-sheet { padding: 1.2rem 1.1rem 1.7rem; } details[open] summary { left: -0.8rem; right: -0.8rem; } }`;
  },
  html: () => `
    <section class="wk-faq-drawers">
      <div class="wk-ask"><h2>Everything is on file</h2><p>If yours is not in here, write to us. A person answers, usually the same day.</p><a class="wk-btn" href="#">Write to us</a></div>
      <div class="wk-cabinet">
        ${ASKED.map(([q, a, by], i) => `<details name="wk-file"${i === 1 ? ' open' : ''}><summary><b class="wk-label"><span>${q}</span></b><i class="wk-pull"></i></summary><div class="wk-inside"><i class="wk-folder"></i><i class="wk-folder"></i><i class="wk-folder"></i><div class="wk-sheet"><p>${a}</p><small>${by}</small></div></div></details>`).join('\n        ')}
      </div>
    </section>`,
});
