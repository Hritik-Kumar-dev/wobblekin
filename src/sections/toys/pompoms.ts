import { head } from '../../lib/crowd.ts';
import { light } from '../../lib/color.ts';
import { add, hiddenInputs, mix, on } from '../kit.ts';
import { cols, colsCss, vivid } from './parts.ts';

// Everybody is still here at the end of the page. Press them one at a time and they hop off home.

/** Where each one sits on a 1440 wide floor: middle, bottom, size, face. Back rows come first. */
const CROWD: [x: number, y: number, size: number, face: number][] = [
  [160, 150, 170, 8], [345, 176, 178, 2], [540, 160, 172, 13], [735, 186, 186, 5], [930, 162, 172, 6], [1120, 180, 180, 0], [1300, 156, 172, 10],
  [66, 34, 196, 4], [252, 48, 206, 1], [446, 30, 196, 7], [640, 52, 210, 15], [836, 30, 198, 3], [1030, 50, 208, 9], [1218, 32, 198, 16], [1392, 46, 200, 12],
];

add({
  id: 'footer-crowd', kind: 'Footers', name: 'Pompoms going home', tags: 'fluffy faces links community big crowd pompom press game', height: 811, fonts: ['bagel'], toy: true,
  palette: { bg: '#14b8a4', ink: '#0a2b2a', accent: '#ff4f8b', soft: '#ffffff' },
  css: ({ p }) => `${colsCss}${hiddenInputs()}
    --q: max(100vw / 1440, 0.54px); position: relative; display: flex; flex-direction: column; box-sizing: border-box; overflow: hidden; min-height: max(50rem, 55.6vw); padding-top: 4.5rem; background: linear-gradient(${p.bg} 55%, ${mix(p.bg, '#ffffff', 0.22)}); color: ${p.ink}; isolation: isolate;
    .wk-top { position: relative; z-index: 2; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2.5rem 3rem; padding: 0 clamp(1.25rem, 6vw, 5.5rem); }
    h2 { display: grid; max-width: 9.5ch; font: 400 clamp(3.4rem, 8vw, 7.4rem)/0.88 'Bagel Fat One', sans-serif; letter-spacing: -0.03em; }
    h2 span { grid-area: 1 / 1; } h2 span + span { visibility: hidden; }
    .wk-left { position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem 1.5rem; padding: 1.5rem clamp(1.25rem, 6vw, 5.5rem) 0; font-size: 1.15rem; font-weight: 700; }
    .wk-back { min-height: 2.75rem; padding: 0 1.25rem; border: 2px solid currentColor; border-radius: 99px; background: transparent; color: inherit; font: inherit; cursor: pointer; visibility: hidden; }
    form { display: contents; }

    .wk-floor { position: relative; z-index: 1; flex: 1; min-height: calc(var(--q) * 400); margin-top: 1rem; }
    .wk-floor::after { content: ''; position: absolute; inset: auto 0 0; height: calc(var(--q) * 34); background: ${mix(p.bg, '#000000', 0.24)}; }
    .wk-floor label { position: absolute; z-index: var(--z); left: calc(50% + var(--q) * var(--x)); bottom: calc(var(--q) * var(--y)); width: calc(var(--q) * var(--s)); margin-left: calc(var(--q) * var(--s) / -2); cursor: pointer; -webkit-tap-highlight-color: transparent; border-radius: 50%; }
    .wk-floor svg { position: relative; display: block; overflow: visible; width: 100%; height: auto; transform-origin: 50% 100%; transition: transform 460ms cubic-bezier(0.34, 1.9, 0.5, 1); }
    .wk-floor label::before { content: ''; position: absolute; inset: auto 12% -5%; height: 14%; border-radius: 50%; background: rgb(0 30 30 / 0.34); filter: blur(4px); }
    @media (hover: hover) { .wk-floor label:hover svg { transform: translateY(-9%) rotate(-4deg) scale(1.04); } }
    .wk-floor label:active svg { transform: scale(1.12, 0.8); transition-duration: 80ms; }
    .wk-in:focus-visible + label { outline: 4px solid ${p.ink}; outline-offset: 2px; }
    .wk-in:checked + label { visibility: hidden; pointer-events: none; animation: wk-home 1250ms cubic-bezier(0.3, 0, 0.6, 1); }
    .wk-in:checked + label::before { opacity: 0; }
    &:has(.wk-in:checked) .wk-back { visibility: visible; }
    &:not(:has(.wk-in:not(:checked))) { h2 span { visibility: hidden; } h2 span + span { visibility: visible; } }
    .wk-say { display: grid; } .wk-say span { grid-area: 1 / 1; } .wk-say span:nth-child(n + 2) { visibility: hidden; }
    &:has(.wk-in:checked) .wk-say { span:nth-child(1) { visibility: hidden; } span:nth-child(2) { visibility: visible; } }
    &:not(:has(.wk-in:not(:checked))) .wk-say { span:nth-child(2) { visibility: hidden; } span:nth-child(3) { visibility: visible; } }
    .wk-legal { position: relative; z-index: 2; padding: 0.9rem clamp(1.25rem, 6vw, 5.5rem); background: ${mix(p.bg, '#000000', 0.24)}; color: ${on(mix(p.bg, '#000000', 0.24))}; font-size: 0.95rem; }
    @media (max-width: 48rem) { min-height: 0; .wk-floor { min-height: calc(var(--q) * 460); } }
    @media (prefers-reduced-motion: reduce) { .wk-in:checked + label { animation: none; } .wk-floor svg { transition: none; } }`,
  after: '@keyframes wk-home { 0% { visibility: visible; transform: none; } 8% { transform: scale(1.15, 0.72); transform-origin: 50% 100%; } 16% { transform: translateY(-18%) scale(0.92, 1.1); } 42% { transform: translate(18%, -150%) rotate(40deg); animation-timing-function: cubic-bezier(0.5, 0, 0.8, 0.5); } 100% { visibility: visible; transform: translate(70%, 420%) rotate(200deg); } }',
  html: ({ p }) => {
    // A pompom has a coat you can see a face on, whatever the page is wearing.
    const lead = vivid(p.accent) > 0.35 && light(p.accent) > 0.25 ? p.accent : '#ff4f8b';
    const pale = light(p.soft) > 0.6 ? p.soft : '#ffffff';
    const coats = [pale, lead, '#ffd23f', mix(lead, '#ffffff', 0.55), '#ff8a3d', pale, '#bfe9ff'];
    return `
    <footer class="wk-footer-crowd">
      <form>
      <div class="wk-top">
        <h2><span>Is everybody still here?</span><span>That was everybody.</span></h2>
        <nav class="wk-cols" aria-label="Footer">
          ${cols([['Clubs', 'Near you', 'Online', 'Start one'], ['Fluffle', 'About', 'Hosts', 'Press'], ['Say hi', 'Email', 'Instagram', 'Discord']])}
        </nav>
      </div>
      <div class="wk-left"><div class="wk-say" aria-live="polite"><span>Press somebody to send them home.</span><span>Mind the step. Who is next?</span><span>Last one out gets the lights.</span></div><button class="wk-back" type="reset">Call them back</button></div>
      <div class="wk-floor">
        ${CROWD.map(([x, y, size, face], i) => {
          const fill = coats[(i * 3 + (i > 6 ? 1 : 0)) % coats.length];
          return `<input class="wk-in" type="checkbox" id="wk-pom-${i}" aria-label="Send pompom ${i + 1} home"><label for="wk-pom-${i}" style="--x:${x - 720};--y:${y};--s:${size};--z:${i > 6 ? 2 : 1}">${head({ face, seed: i + 3, ink: '#17131f', fill, accent: fill === lead ? '#ffd23f' : lead, eye: '#2456e6' })}</label>`;
        }).join('\n        ')}
      </div>
      </form>
      <p class="wk-legal">© Fluffle. Be nice to each other.</p>
    </footer>`;
  },
});
