import { add, hiddenInputs, mix, navCss, on } from '../kit.ts';
import { menu, menuCss, spring } from './parts.ts';

// Pigeon post. Close the notice and the bird that brought it takes it away again.

const LINKS = ['Inbox', 'Teams', 'Pricing', 'Changelog'];
const TILE = 28;
/** A roof ridge with chimneys and an aerial, as wide as any screen. */
const roofs = (red: string, dim: string) => `<path d="M0 78h2400v60H0z" fill="${red}"/>${[0, 1, 2].map((row) => `<path d="${Array.from({ length: 2400 / TILE + 1 }, (_, i) => `M${i * TILE - (row % 2) * (TILE / 2)} ${84 + row * 17}q${TILE / 2} 17 ${TILE} 0`).join('')}" fill="none" stroke="${dim}" stroke-width="3.500"/>`).join('')}<path d="M0 74h2400v8H0z" fill="${mix(red, '#ffffff', 0.22)}"/>${[[1010, 1], [1520, 0], [1900, 1], [520, 0]].map(([x, two]) => `<g transform="translate(${x} 0)"><path d="M0 76V34h${two ? 74 : 46}v42z" fill="${mix(red, '#3a1208', 0.3)}"/><path d="M-5 28h${two ? 84 : 56}v10H-5z" fill="${mix(red, '#ffffff', 0.3)}"/><path d="M9 28l3-18h20l3 18z" fill="#d9764a"/>${two ? '<path d="M40 28l3-18h20l3 18z" fill="#d9764a"/>' : ''}</g>`).join('')}<path d="M1690 76V6M1666 14h48M1672 24h36M1678 34h24" stroke="#4a5568" stroke-width="4" fill="none"/>`;
const wing = 'M4 40C10 8 44-6 92 2 84 12 78 16 70 19 84 22 90 22 98 20 88 34 76 38 64 39 72 44 78 45 84 45 60 62 20 64 4 40z';

add({
  id: 'header-notice', kind: 'Headers', name: 'Pigeon post', tags: 'nav announcement banner bar news pigeon letter dismiss close fly', height: 330, spill: true, toy: true,
  palette: { bg: '#fffaf0', ink: '#1c2a44', accent: '#d9432b', soft: '#bfe4f4' }, style: 'flat', cast: ['pigeon'],
  css: ({ p }) => `${navCss}${menuCss}${hiddenInputs()}
    .wk-post { position: relative; height: 8.4rem; overflow: hidden; background: linear-gradient(${p.soft}, ${mix(p.soft, '#ffffff', 0.5)}); transition: height 700ms cubic-bezier(0.6, 0, 0.2, 1); }
    .wk-roofs { position: absolute; left: 50%; bottom: 0; width: 2400px; height: 138px; margin-left: -1200px; transform: scale(0.82); transform-origin: 50% 100%; }
    &:has(.wk-in:checked) .wk-post { height: 0; transition-delay: 1150ms; }

    .wk-flight { position: absolute; z-index: 4; left: clamp(0.75rem, 7vw, 6.5rem); top: 0.55rem; height: 4.5rem; animation: wk-arrive 1500ms cubic-bezier(0.2, 0.7, 0.3, 1) both; }
    .wk-bird { position: absolute; z-index: 2; left: 0; bottom: -0.35rem; display: grid; place-items: end center; width: 5.5rem; }
    .wk-bird > svg { width: auto; max-width: 100%; height: 5rem; }
    .wk-wing { position: absolute; z-index: -1; left: 50%; bottom: 42%; width: 4.6rem; height: 3rem; margin: 0; scale: var(--side) 1; transform-origin: 0 70%; animation: wk-flap 150ms ease-in-out infinite alternate; }
    .wk-wing svg { height: 100%; overflow: visible; }
    .wk-wings { position: absolute; inset: 0; z-index: -1; visibility: hidden; animation: wk-tuck 1300ms steps(1) both; }
    .wk-note { position: absolute; left: 5.4rem; top: 0.7rem; display: flex; align-items: center; gap: 0.4rem 1rem; width: max-content; max-width: calc(100vw - 8rem); min-height: 3.3rem; padding: 0.55rem 0.6rem 0.6rem 1.5rem; background: linear-gradient(#fffdf6, #fffdf6) padding-box, repeating-linear-gradient(115deg, #d9432b 0 14px, #fffdf6 14px 24px, #2f62b5 24px 38px, #fffdf6 38px 48px) border-box; border: 7px solid transparent; border-radius: 4px; color: #1c2a44; font-weight: 600; line-height: 1.3; box-shadow: 0 10px 16px -8px rgb(20 40 70 / 0.5); transform-origin: -1rem 30%; animation: wk-unfold 900ms 1150ms ${spring(4, 1.7, 20)} both; }
    .wk-note::before { content: ''; position: absolute; right: calc(100% + 6px); top: 38%; width: 1.3rem; border-top: 3px solid #8a5a34; }
    .wk-note a { font-weight: 700; text-decoration: underline; text-underline-offset: 4px; white-space: nowrap; }
    .wk-close { display: grid; place-items: center; flex: none; width: 2.6rem; height: 2.6rem; border-radius: 50%; cursor: pointer; transition: background-color 160ms; }
    .wk-close svg { width: 1rem; }
    .wk-close:hover { background: rgb(28 42 68 / 0.1); }
    .wk-in:focus-visible ~ .wk-flight .wk-close { outline: 3px solid ${p.accent}; }
    @media (hover: hover) { .wk-flight:has(.wk-close:hover) .wk-bird > svg { transform: scale(1.06, 0.92); transform-origin: 50% 100%; transition: transform 200ms; } }
    &:has(.wk-in:checked) { .wk-flight { animation: wk-leave 2500ms linear both; } .wk-wings { visibility: visible; animation: none; } .wk-note { animation: wk-dangle 2500ms linear both; pointer-events: none; } .wk-feather { animation: wk-feather 3.6s 420ms linear both; } }
    .wk-feather { position: absolute; z-index: 3; left: clamp(3rem, 12vw, 11rem); top: 4rem; width: 2rem; opacity: 0; pointer-events: none; }

    .wk-nav { background: var(--bg); }
    .wk-brand { font-size: 1.8rem; font-weight: 800; letter-spacing: -0.05em; }
    .wk-right { display: flex; align-items: center; gap: 0.5rem; }
    .wk-whistle { display: inline-flex; align-items: center; min-height: 3rem; padding: 0 1.3rem; border-radius: 99px; background: var(--accent); color: ${on(p.accent)}; font-weight: 700; cursor: pointer; visibility: hidden; opacity: 0; transition: opacity 240ms, visibility 0s; }
    &:has(.wk-in:checked) .wk-whistle { visibility: visible; opacity: 1; transition-delay: 1900ms; }
    @media (max-width: 52rem) { .wk-flight { left: 0; } .wk-bird { width: 4.6rem; } .wk-bird > svg { height: 4.4rem; } .wk-note { left: 4.4rem; max-width: calc(100vw - 5.4rem); padding: 0.4rem 0.2rem 0.45rem 0.8rem; font-size: 0.95rem; } .wk-note p { flex: 1; } .wk-note a { display: none; } .wk-post { height: 8.9rem; } }
    @media (prefers-reduced-motion: reduce) { .wk-flight, .wk-note, .wk-wings, .wk-wing, .wk-feather { animation: none !important; } &:has(.wk-in:checked) :is(.wk-flight, .wk-wings) { visibility: hidden; } .wk-post, .wk-whistle { transition: none; } }`,
  after: `@keyframes wk-arrive { 0% { transform: translate(-22rem, -7rem) rotate(8deg); } 60% { transform: translate(-3rem, -1.4rem) rotate(-7deg); } 84% { transform: translate(0, 0.25rem); } 100% { transform: none; } }
@keyframes wk-tuck { 0% { visibility: visible; } 100% { visibility: hidden; } }
@keyframes wk-unfold { from { transform: scaleX(0.02) rotate(6deg); } to { transform: none; } }
@keyframes wk-flap { from { transform: rotate(-46deg) scaleY(1.05); } to { transform: rotate(38deg) scaleY(0.8); } }
@keyframes wk-leave { 0% { transform: none; } 7% { transform: translateY(0.5rem); } 22% { transform: translate(1rem, -1rem) rotate(-6deg); } 40% { transform: translate(11vw, 2.6rem) rotate(5deg); } 60% { transform: translate(38vw, 6rem) rotate(2deg); } 80% { transform: translate(72vw, 3rem) rotate(-10deg); } 99% { transform: translate(118vw, -3rem) rotate(-16deg); visibility: visible; } 100% { transform: translate(118vw, -3rem); visibility: hidden; } }
@keyframes wk-dangle { 0%, 7% { transform: none; } 24% { transform: rotate(40deg); } 38% { transform: rotate(16deg); } 54% { transform: rotate(34deg); } 72% { transform: rotate(27deg); } 100% { transform: rotate(48deg); } }
@keyframes wk-feather { 0% { opacity: 1; transform: none; } 20% { transform: translate(3.4rem, 1.4rem) rotate(50deg); } 40% { transform: translate(0.4rem, 3rem) rotate(-20deg); } 60% { transform: translate(3rem, 4.8rem) rotate(46deg); } 80% { opacity: 1; transform: translate(1rem, 6.6rem) rotate(-14deg); } 100% { opacity: 0; transform: translate(2.4rem, 8.4rem) rotate(24deg); } }`,
  html: ({ art, p }) => {
    const red = mix(p.accent, '#c25a3c', 0.55);
    return `
    <header class="wk-header-notice">
      <input class="wk-in" type="checkbox" id="wk-gone" aria-label="Send the notice away">
      <div class="wk-post" aria-hidden="true"><svg class="wk-roofs" viewBox="0 0 2400 138">${roofs(red, mix(red, '#3a1208', 0.24))}</svg></div>
      <div class="wk-flight">
        <div class="wk-bird" aria-hidden="true">${art(0)}<div class="wk-wings">${[1, -1].map((s) => `<i class="wk-wing" style="--side:${s};display:block"><svg viewBox="0 0 100 64"><path d="${wing}" fill="#eef1f8" stroke="#7c88a3" stroke-width="3" stroke-linejoin="round"/></svg></i>`).join('')}</div></div>
        <div class="wk-note">
          <p>Fresh off the roof: shared inboxes are here.</p>
          <a href="#">Read the note</a>
          <label class="wk-close" for="wk-gone" title="Send it away"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg></label>
        </div>
      </div>
      <svg class="wk-feather" viewBox="0 0 40 24" aria-hidden="true"><path d="M2 20C8 4 26 0 38 4 34 16 18 22 2 20z" fill="#eef1f8" stroke="#7c88a3" stroke-width="2"/><path d="M2 20Q18 12 34 6" fill="none" stroke="#7c88a3" stroke-width="2"/></svg>
      <div class="wk-nav">
        <a class="wk-brand" href="#">Coo</a>
        <nav aria-label="Main">${LINKS.map((l) => `<a href="#">${l}</a>`).join('')}</nav>
        <div class="wk-right"><label class="wk-whistle" for="wk-gone">Whistle for it</label>${menu(LINKS)}</div>
      </div>
    </header>`;
  },
});
