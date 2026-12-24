import { add, hiddenInputs, isWide, mix, on, shapeOf } from '../kit.ts';
import { pairCss, placed, spring } from './parts.ts';

// An empty inbox is still a box, and an empty box has a cat in it. Post something and see who minds.

/** Where each envelope comes to rest: middle, height, turn, and whether it slips in behind the cat. The face stays clear. */
const MAIL: [x: number, y: number, turn: number, behind: boolean][] = [[498, 172, 19, false], [246, 104, -25, true], [548, 92, 34, true], [318, 112, -7, false], [430, 74, 11, false]];
const SAYS = ['All quiet in here', 'One new message', 'Two new messages', 'Three, and no reaction', 'Four. Still asleep', 'The cat is not getting up'];
const KRAFT = { lit: '#e3b67c', face: '#cf9a5b', low: '#b57f43', dark: '#6d4520', edge: '#f1cf9d' };

add({
  id: 'empty-inbox', kind: 'App screens', name: 'Cat in the inbox', tags: 'empty state inbox zero blank app mail cardboard box cat envelopes', height: 810, fonts: ['familjen'], toy: true,
  palette: { bg: '#cfe26d', ink: '#1d2a12', accent: '#1d2a12', soft: '#ffffff' }, style: 'flat', cast: ['sleepy-cat'],
  css: ({ p, dark }) => `${pairCss(p, '12px')}${hiddenInputs()}
    position: relative; box-sizing: border-box; overflow: hidden; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; align-content: center; min-height: 50.625rem; padding: 1.5rem 1.25rem 2.5rem; background: radial-gradient(60% 56% at 50% 40%, ${mix(p.bg, '#ffffff', dark ? 0.12 : 0.5)}, transparent), ${p.bg}; color: ${p.ink}; text-align: center; isolation: isolate;
    .wk-scene { position: relative; width: min(45.5rem, 122vw); cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .wk-scene svg { display: block; width: 100%; height: auto; overflow: visible; }
    .wk-press { position: absolute; inset: 0 12%; cursor: pointer; }
    .wk-mail { transition: transform 620ms cubic-bezier(0.5, 0, 0.9, 0.5), opacity 200ms 420ms; transform: translate(var(--away), -620px) rotate(200deg); opacity: 0; }
    .wk-cat { transform-box: fill-box; transform-origin: 50% 100%; }
    .wk-flap { transform-box: fill-box; transition: transform 500ms cubic-bezier(0.34, 1.6, 0.5, 1); }
    .wk-flap-l { transform-origin: 100% 60%; } .wk-flap-r { transform-origin: 0 60%; }
    @media (hover: hover) { .wk-scene:hover { .wk-flap-l { transform: rotate(5deg); } .wk-flap-r { transform: rotate(-5deg); } } }
    h2 { display: grid; margin: 1.25rem 0 0; font: 700 clamp(2.4rem, 4.4vw, 4rem)/1.02 'Familjen Grotesk', sans-serif; letter-spacing: -0.04em; }
    h2 span { grid-area: 1 / 1; align-self: center; visibility: hidden; }
    p { max-width: 40ch; margin: 0.9rem 0 1.6rem; font-size: 1.2rem; }
    .wk-actions { justify-content: center; }
    .wk-hit { display: none; }
    ${SAYS.map((_, i) => {
      const next = `.wk-hit:nth-of-type(${((i + 1) % SAYS.length) + 1}) { display: inline-flex; }`;
      const here = Array.from({ length: i }, (_, k) => `.wk-m${k}`).join(', ');
      const land = i ? `${here} { transform: none; opacity: 1; transition: transform 900ms ${spring(5.5, 2, 24)}, opacity 60ms; } .wk-cat { animation: wk-bump-${i % 2 ? 'a' : 'b'} 620ms 300ms; }` : '';
      return `&:has(#wk-post-${i}:checked) { ${next} h2 span:nth-child(${i + 1}) { visibility: visible; } ${land} }`;
    }).join('\n    ')}
    &:has(.wk-in:focus-visible) .wk-hit { outline: 3px solid ${p.ink}; outline-offset: 3px; }
    @media (max-width: 40rem) { min-height: 42rem; .wk-actions { flex-direction: column; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition-duration: 1ms !important; transition-delay: 0s !important; } }`,
  after: ['a', 'b'].map((k) => `@keyframes wk-bump-${k} { 0%, 100% { transform: none; } 22% { transform: scale(1.05, 0.9); } 50% { transform: scale(0.98, 1.04); } 74% { transform: scale(1.01, 0.99); } }`).join('\n'),
  html: ({ p, art, cast, style }) => {
    const s = shapeOf(cast[0], style);
    const w = isWide(cast[0]) ? 440 : s > 1.1 ? 392 : Math.min(330, 380 * s);
    // Long ones lie down in the box, tall ones sit in it with their head out.
    const y = s > 1.1 ? 306 - w / s : Math.max(-40, 330 - w / s);
    const stamp = on(p.accent) === '#ffffff' ? p.accent : p.ink;
    const envelope = `<g id="wk-letter"><path fill="#00000033" d="M-84-48H88V60H-84z"/><path fill="#ffffff" d="M-88-56H88V56H-88z"/><path fill="none" stroke="#c9ced6" stroke-width="3" d="M-86 54L-18-4M86 54L18-4"/><path fill="#f2f4f7" stroke="#c9ced6" stroke-width="3" stroke-linejoin="round" d="M-88-56L0 18 88-56z"/><path fill="#e8443a" d="M-88-56h18l-9 9h-9zM-52-56h18l-9 9h-18zM20-56h18l-9 9H11zM56-56h18l-9 9H47zM-88 56h9l9-9h-18zM-44 47h18l-9 9h-18zM28 47h18l-9 9H19zM64 47h18l-9 9H55z"/><path fill="#2a62c9" d="M-16-56H2l-9 9h-18zM-80 47h18l-9 9h-18zM-8 47h18l-9 9H-17z"/></g>`;
    const letters = (hidden: boolean) => MAIL.map(([x, my, turn, behind], i) => (behind === hidden ? `<g class="wk-mail wk-m${i}" style="--away:${[-260, 300, -320, 220, -160][i]}px"><use href="#wk-letter" transform="translate(${x} ${my + (s > 1.1 ? 0 : 40)})rotate(${turn})scale(0.86)"/></g>` : '')).join('');
    return `
    <section class="wk-empty-inbox">
      ${SAYS.map((says, i) => `<input class="wk-in" type="radio" name="wk-post" id="wk-post-${i}"${i ? '' : ' checked'} aria-label="${says}">`).join('')}
      <div class="wk-scene" aria-hidden="true">
        <svg viewBox="0 0 760 500">
          <defs>
            <linearGradient id="wk-face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${KRAFT.lit}"/><stop offset=".5" stop-color="${KRAFT.face}"/><stop offset="1" stop-color="${KRAFT.low}"/></linearGradient>
            <linearGradient id="wk-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${KRAFT.low}"/><stop offset="1" stop-color="${KRAFT.dark}"/></linearGradient>
            <radialGradient id="wk-floor"><stop offset="0" stop-color="#10180a" stop-opacity=".42"/><stop offset="1" stop-color="#10180a" stop-opacity="0"/></radialGradient>
            <clipPath id="wk-open"><path d="M-400-900H1160V262H628L132 262H-400z"/></clipPath>
            ${envelope}
          </defs>
          <ellipse fill="url(#wk-floor)" cx="392" cy="476" rx="372" ry="34"/>
          <path fill="${KRAFT.lit}" d="M176 158L214 62H548L584 158z"/><path fill="${KRAFT.edge}" d="M214 62H548L550 69H211z"/>
          <path fill="url(#wk-in)" d="M176 158H584L628 252H132z"/>
          <g clip-path="url(#wk-open)">
            ${letters(true)}
            <g class="wk-cat">${placed(art(0), 380 - w / 2, y, w, w / s)}</g>
            ${letters(false)}
          </g>
          <g class="wk-flap wk-flap-l"><path fill="${KRAFT.face}" d="M132 252L176 158 52 118 0 214z"/><path fill="${KRAFT.edge}" d="M52 118L0 214l5 3 53-97z"/></g>
          <g class="wk-flap wk-flap-r"><path fill="${KRAFT.low}" d="M628 252L584 158l126-40 50 96z"/><path fill="${KRAFT.lit}" d="M710 118l50 96-5 3-51-97z"/></g>
          <path fill="url(#wk-face)" d="M132 252H628L616 478H144z"/>
          <path fill="none" stroke="#7d4f22" stroke-opacity=".16" stroke-width="2" d="${Array.from({ length: 20 }, (_, i) => `M${156 + i * 24} 256L${165 + i * 23.1} 476`).join('')}"/>
          <path fill="#5a3614" fill-opacity=".3" d="M132 252H628L626 296 606 342H152L134 296z"/>
          <path fill="${KRAFT.lit}" d="M132 252H628L650 322H110z"/><path fill="${KRAFT.edge}" d="M110 322H650L648 330H112z"/><path fill="none" stroke="#7d4f22" stroke-opacity=".34" stroke-width="2.5" d="M134 254H626"/>
          <text x="380" y="428" fill="${mix(stamp, KRAFT.face, 0.14)}" font-family="'Familjen Grotesk', sans-serif" font-weight="700" font-size="82" letter-spacing="-3" text-anchor="middle">Inbox</text>
          <path fill="none" stroke="${mix(stamp, KRAFT.face, 0.14)}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M536 432v-44m-14 14l14-14 14 14M572 432v-44m-14 14l14-14 14 14M526 446h56"/>
        </svg>
        ${SAYS.map((_, i) => `<label class="wk-hit wk-press" for="wk-post-${i}"></label>`).join('')}
      </div>
      <h2 aria-live="polite">${SAYS.map((says) => `<span>${says}</span>`).join('')}</h2>
      <p>New messages will land on this page. Invite a teammate to get the first one started.</p>
      <div class="wk-actions"><a class="wk-btn wk-main" href="#">Invite someone</a>${SAYS.map((_, i) => `<label class="wk-btn wk-hit" for="wk-post-${i}">${i ? 'Post a letter' : 'Empty the box'}</label>`).join('')}</div>
    </section>`;
  },
});
