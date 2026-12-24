import { add, C, hiddenInputs, mix, nav, navCss, on, shapeOf } from '../kit.ts';
import { pairCss } from './parts.ts';

// Nine open tabs going round and round somebody's head. One button puts them in a neat pile on the desk.

const line = (x: number, y: number, w: number, h = 5) => `M${x} ${y}h${w}v${h}h-${w}z`;
/** What everybody has open. Each window is 170 wide and its picture 170 by 92. */
const TABS: [title: string, bar: string, picture: string][] = [
  ['how to fold a fitted sheet', '#ffd24a', `<path fill="#eef1f4" d="M10 10h150v18H10z"/><path fill="#8b96a1" d="${line(18, 16, 84)}"/><path fill="#2a62c9" d="${line(10, 38, 96)}${line(10, 64, 118)}"/><path fill="#c5cdd5" d="${line(10, 48, 140, 4)}${line(10, 74, 128, 4)}${line(10, 82, 90, 4)}"/>`],
  ['Budget_final_FINAL_3', '#1f9d61', `<path fill="none" stroke="#c9d3da" stroke-width="1.5" d="M0 18h170M0 36h170M0 54h170M0 72h170M40 0v92M83 0v92M126 0v92"/><path fill="#bfe8cf" d="M41 19h41v16H41zM84 55h41v16H84z"/><path fill="#5d6b76" d="${line(6, 7, 24)}${line(48, 25, 26)}${line(91, 43, 22)}${line(134, 61, 28)}${line(6, 61, 26)}"/><path fill="#e5432f" d="${line(134, 79, 28)}"/>`],
  ['Is cereal a soup?', '#ff6a3d', `<circle fill="#ffd24a" cx="20" cy="20" r="10"/><path fill="#17212b" d="${line(38, 12, 100, 6)}${line(38, 23, 64, 6)}"/><path fill="#fff0e8" d="M10 42h150v40H10z"/><path fill="#ff6a3d" d="M20 66l10-14 10 14z"/><path fill="#c98c74" d="${line(50, 50, 96, 4)}${line(50, 59, 80, 4)}${line(50, 68, 60, 4)}"/>`],
  ['Untitled (14)', '#c9d3da', `<path fill="#17212b" d="M20 18h2v22h-2z"/><path fill="#e2e7eb" d="${line(20, 52, 128, 4)}${line(20, 63, 128, 4)}${line(20, 74, 70, 4)}"/>`],
  ['Flights to anywhere', '#38b6e8', `<path fill="#bfe9fb" d="M0 0h170v92H0z"/><path fill="#8fd69c" d="M0 58c20-18 44-8 52 8s-8 30-20 26H0zM112 0c-6 20 12 34 30 30s28 6 28 14V0z"/><path fill="none" stroke="#17212b" stroke-width="2.5" stroke-dasharray="3 6" stroke-linecap="round" d="M30 66C60 20 100 60 140 22"/><path fill="#e5432f" d="M140 24c-9-12-8-20 0-20s9 8 0 20z"/><circle fill="#17212b" cx="30" cy="66" r="4"/>`],
  ['Inbox (2,304)', '#e5432f', `${[0, 1, 2, 3].map((i) => `<circle fill="${['#ffd24a', '#38b6e8', '#ff9ec2', '#1f9d61'][i]}" cx="16" cy="${14 + i * 22}" r="7"/>`).join('')}<path fill="#17212b" d="${[0, 1, 2, 3].map((i) => line(30, 9 + i * 22, 50 + ((i * 17) % 30), 4)).join('')}"/><path fill="#c5cdd5" d="${[0, 1, 2, 3].map((i) => line(30, 17 + i * 22, 112 - ((i * 23) % 40), 3)).join('')}"/><path fill="#e5432f" d="M152 10h8v8h-8zM152 32h8v8h-8zM152 54h8v8h-8zM152 76h8v8h-8z"/>`],
  ['Still loading', '#8b96a1', '<path fill="none" stroke="#e2e7eb" stroke-width="8" d="M85 24a22 22 0 1 1-.1 0"/><path class="wk-spin" fill="none" stroke="#38b6e8" stroke-width="8" stroke-linecap="round" d="M85 24a22 22 0 0 1 22 22"/>'],
  ['Cat falls off shelf', '#17212b', '<path fill="#24303b" d="M0 0h170v92H0z"/><path fill="#c98c5a" d="M0 30h70v7H0z"/><path fill="#ff9d45" d="M82 40l4-10 7 6h8l7-6 3 10c3 10-2 18-14 18s-14-8-11-18z"/><path fill="#ff9d45" d="M76 74c-6-8 4-16 14-14l16 2c8 4 6 14 0 16z"/><path fill="none" stroke="#17212b" stroke-width="2" stroke-linecap="round" d="M90 42v3M101 42v3M93 49q3 3 6 0"/><path fill="#5a6772" d="M10 82h150v4H10z"/><path fill="#e5432f" d="M10 82h62v4H10z"/><circle fill="#e5432f" cx="72" cy="84" r="4.5"/>'],
  ['Team chat (99+)', '#1f5fe0', '<path fill="#e9eef2" d="M12 10h84a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H24l-12 8z"/><path fill="#1f5fe0" d="M158 42H82a8 8 0 0 0-8 8v8a8 8 0 0 0 8 8h64l12 8z"/><path fill="#8b96a1" d="M22 18h64v5H22z"/><path fill="#ffffff" d="M84 51h56v5H84z"/><path fill="#e9eef2" d="M12 76h60a6 6 0 0 1 6 6v10H12z"/>'],
];
/** Where in the round each one starts, which of the two rounds it is on, and its size. */
const ORBIT: [start: number, ring: 0 | 1, size: number][] = [[10, 0, 1], [205, 1, 0.92], [82, 0, 0.88], [330, 1, 1.02], [154, 0, 1.04], [96, 1, 0.9], [226, 0, 0.92], [270, 1, 1], [298, 0, 0.96]];

/** Round the thinker, without the four screens drawn behind: these ones move. */
const ALONE = 'polygon(48.6% 0.5%, 57.1% 0.8%, 64.6% 4.4%, 68.9% 9.8%, 70.9% 15.2%, 71% 20%, 70.4% 24.1%, 69.3% 27.8%, 68.6% 30.2%, 68.7% 33.3%, 68.1% 36.2%, 66.6% 39%, 63.7% 41.9%, 62.6% 46%, 62.9% 55.6%, 71.4% 61.3%, 73.7% 67.5%, 76% 73.3%, 75.9% 79%, 74% 82.9%, 74.4% 88.3%, 71.4% 89%, 89.3% 89.8%, 89.3% 97.6%, 12.1% 97.6%, 12.1% 90.2%, 29.3% 88.9%, 26.6% 85.1%, 25.6% 80%, 23.7% 73%, 25.6% 67.5%, 27.3% 63.2%, 28.6% 60.3%, 31.1% 57.3%, 34.6% 55.9%, 42.9% 51.7%, 38% 46.3%, 34.9% 41%, 33.1% 35.2%, 32.6% 32.2%, 31.3% 31.3%, 29.4% 27.9%, 27.6% 23%, 27.1% 18.7%, 27.4% 15.1%, 28.9% 11.1%, 32.3% 6.7%, 38.6% 2.4%)';

add({
  id: 'hero-thinker', kind: 'Heroes', name: 'Tabs round your head', tags: 'split saas agency product work browser tabs windows orbit focus calm desk', height: 832, fonts: ['familjen'], toy: true,
  palette: { bg: '#36b577', ink: '#0b2016', accent: '#ffd84a', soft: '#ffffff' }, style: 'flat', cast: ['thinker'],
  css: ({ p, cast, style, dark }) => `${navCss}${pairCss(p, '14px')}${hiddenInputs()}
    position: relative; overflow: hidden; min-height: 52rem; background: radial-gradient(40rem 34rem at 73% 50%, ${mix(p.bg, '#ffffff', dark ? 0.16 : 0.32)}, transparent), ${p.bg}; color: ${p.ink};
    .wk-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); align-items: center; padding: 0 0 0 clamp(1.25rem, 6vw, 5.5rem); }
    .wk-copy { position: relative; z-index: 2; display: grid; gap: 1.75rem; justify-items: start; padding-bottom: 3rem; }
    h1 { font: 700 clamp(3rem, 6.6vw, 6.2rem)/0.92 'Familjen Grotesk', sans-serif; letter-spacing: -0.05em; }
    .wk-copy p { max-width: 38ch; font-size: 1.25rem; }
    .wk-swap { display: grid; }
    .wk-swap > * { grid-area: 1 / 1; }
    .wk-swap > :last-child { visibility: hidden; }
    .wk-tally { font-weight: 700; }

    .wk-room { container-type: inline-size; }
    .wk-mind { --u: calc(100cqw / 780); position: relative; height: calc(var(--u) * 730); perspective: calc(var(--u) * 1500); perspective-origin: 50% 36%; transform-style: preserve-3d; animation: wk-round 46s linear infinite; }
    .wk-who { position: absolute; left: 50%; bottom: calc(var(--u) * 70); width: calc(var(--u) * ${Math.round(Math.min(560, 500 * shapeOf(cast[0], style)))}); transform: translateX(-50%); }
    .wk-who svg { display: block; width: 100%; height: auto;${cast[0] === 'thinker' && style === 'flat' ? ` clip-path: ${ALONE};` : ''} }
    .wk-desk { position: absolute; left: 6%; right: 5%; bottom: calc(var(--u) * 26); height: calc(var(--u) * 104); border-radius: 50%; background: repeating-radial-gradient(120% 60% at 30% 40%, transparent 0 3%, rgb(120 62 14 / 0.12) 3.4% 4%, transparent 4.4% 7%), linear-gradient(100deg, #ffcf8f, #eba85f 60%, #d98f45); box-shadow: 0 calc(var(--u) * 16) 0 #9c5a22, 0 calc(var(--u) * 40) calc(var(--u) * 30) rgb(5 20 12 / 0.3); transform: translateZ(-1px); }
    .wk-tab { --a: calc((var(--wk-spin) * var(--way) + var(--from)) * 1deg); --c: cos(var(--a)); --s: sin(var(--a)); --hop: sin(var(--wk-tidy) * 180deg);
      position: absolute; left: 50%; top: 42%; width: calc(var(--u) * 176); margin-left: calc(var(--u) * -88); overflow: hidden; border: calc(var(--u) * 3) solid #17212b; border-radius: calc(var(--u) * 11); background: #ffffff; color: #17212b; box-shadow: 0 calc(var(--u) * 5) 0 rgb(8 20 14 / 0.3); backface-visibility: visible;
      transform: translate3d(calc(var(--u) * ((1 - var(--wk-tidy)) * 288 * var(--c) + var(--wk-tidy) * var(--px))), calc(var(--u) * ((1 - var(--wk-tidy)) * (var(--high) + 168 * var(--s) + var(--lean) * var(--c)) + var(--wk-tidy) * var(--py) - 150 * var(--hop))), calc(var(--u) * ((1 - var(--wk-tidy)) * 280 * var(--s) + var(--wk-tidy) * 60))) rotateX(calc(var(--wk-tidy) * 72deg)) rotateY(calc((1 - var(--wk-tidy)) * -16deg * var(--c))) rotateZ(calc((1 - var(--wk-tidy)) * var(--tilt) + var(--wk-tidy) * var(--turn))) scale(var(--size));
      transition: --wk-tidy 900ms cubic-bezier(0.5, 0, 0.25, 1) calc(var(--i) * 60ms); }
    .wk-tab b { display: flex; align-items: center; gap: calc(var(--u) * 6); height: calc(var(--u) * 24); padding: 0 calc(var(--u) * 8); border-bottom: calc(var(--u) * 3) solid #17212b; font-size: calc(var(--u) * 11.5); font-weight: 700; line-height: 1; white-space: nowrap; }
    .wk-tab b::before { content: ''; flex: none; width: calc(var(--u) * 8); aspect-ratio: 1; border-radius: 50%; background: currentColor; opacity: 0.75; }
    .wk-tab svg { display: block; width: 100%; height: auto; }
    .wk-spin { transform-origin: 85px 46px; animation: wk-turn 1.1s linear infinite; }
    .wk-cup { position: absolute; left: 50%; top: 42%; width: calc(var(--u) * 92); transform: translate3d(calc(var(--u) * 182), calc(var(--u) * 20), calc(var(--u) * 66)); opacity: 0; transition: transform 400ms, opacity 200ms; }
    .wk-steam { animation: wk-steam 3s ease-in-out infinite; }
    &:has(#wk-clear:checked) { .wk-tab { --wk-tidy: 1; } .wk-swap > :first-child { visibility: hidden; } .wk-swap > :last-child { visibility: visible; } .wk-cup { opacity: 1; transform: translate3d(calc(var(--u) * 182), calc(var(--u) * 100), calc(var(--u) * 66)); transition: transform 480ms cubic-bezier(0.4, 0, 0.6, 1.5) 1350ms, opacity 100ms 1350ms; } }
    .wk-in:focus-visible ~ .wk-split .wk-main { outline: 3px solid ${p.ink}; outline-offset: 3px; }
    @media (hover: hover) { .wk-mind:hover { animation-play-state: paused; } }
    @media (max-width: 56rem) { min-height: 0; .wk-split { grid-template-columns: minmax(0, 1fr); padding: 0 0 1.5rem; } .wk-copy { padding: 1.5rem clamp(1.25rem, 6vw, 5.5rem) 0; } .wk-mind { --u: calc(100cqw / 640); } }
    @media (prefers-reduced-motion: reduce) { .wk-mind, .wk-spin, .wk-steam { animation: none; } .wk-tab, .wk-cup { transition: none !important; } }`,
  after: `@property --wk-spin { syntax: '<number>'; inherits: true; initial-value: 0; }
@property --wk-tidy { syntax: '<number>'; inherits: true; initial-value: 0; }
@keyframes wk-round { to { --wk-spin: 360; } }
@keyframes wk-turn { to { transform: rotate(360deg); } }
@keyframes wk-steam { 0%, 100% { transform: translateX(-2px) scaleY(0.94); opacity: 0.55; } 50% { transform: translateX(3px) scaleY(1.06); opacity: 0.95; } }`,
  html: ({ p, art }) => `
    <section class="wk-hero-thinker">
      ${nav('Overthink', ['Product', 'Teams', 'Pricing'], 'Log in')}
      <input class="wk-in" type="checkbox" id="wk-clear" aria-label="Clear my desk">
      <div class="wk-split">
        <div class="wk-copy">
          <h1>Too many tabs in your head?</h1>
          <p>Overthink puts every brief, chart and half-finished idea on one desk, so your team can stop juggling and start deciding.</p>
          <div class="wk-actions"><label class="wk-btn wk-main wk-swap" for="wk-clear"><span>Clear my desk</span><span>Bring it all back</span></label><a class="wk-btn" href="#">See how it works</a></div>
          <p class="wk-tally wk-swap" aria-live="polite"><span>Nine tabs open, one of them playing music.</span><span>All in one pile. Hear that? Nothing.</span></p>
        </div>
        <div class="wk-room" aria-hidden="true">
          <div class="wk-mind">
            <div class="wk-desk"></div>
            <div class="wk-who">${art(0, { map: { [C.orange]: p.accent } })}</div>
            ${TABS.map(([title, bar, picture], i) => {
              const [from, ring, size] = ORBIT[i];
              return `<div class="wk-tab" style="--i:${i};--from:${from};--way:${ring ? -0.8 : 1};--high:${ring ? 40 : -70};--lean:${ring ? 54 : -46};--tilt:${((i * 7) % 9) - 4}deg;--size:${size};--px:${220 + ((i * 5) % 11)};--py:${214 - i * 9};--turn:${((i * 11) % 17) - 8}deg"><b style="background:${bar};color:${on(bar)}">${title}</b><svg viewBox="0 0 170 92">${picture}</svg></div>`;
            }).join('\n            ')}
            <svg class="wk-cup" viewBox="0 0 92 110"><g class="wk-steam" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"><path d="M28 40c-8-10 8-16 0-28M46 36c-8-10 8-16 0-28"/></g><path fill="none" stroke="#17212b" stroke-width="13" d="M68 64c22-6 22 30-2 26"/><path fill="none" stroke="#ffffff" stroke-width="7" d="M68 64c22-6 22 30-2 26"/><path fill="#ffffff" stroke="#17212b" stroke-width="3" stroke-linejoin="round" d="M6 52h66l-5 42c-1 8-6 12-14 12H25c-8 0-13-4-14-12z"/><path fill="${p.accent}" stroke="#17212b" stroke-width="3" d="M8 66h62l-2 14H10z"/></svg>
          </div>
        </div>
      </div>
    </section>`,
});
