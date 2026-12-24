import { light } from '../../lib/color.ts';
import { add, btnCss, contrast, mix, on, shapeOf } from '../kit.ts';
import type { Palette } from '../kit.ts';
import { twice } from '../fine/parts.ts';

// A letter that comes by duck. It waits on the far side, sets off when you start on your address, and reaches
// your letterbox the moment the address is right.

const r = Math.round;
/** A strip of water with waves along the top. It drifts by one wave and starts again. */
const wave = (high: number, long: number) => `M0 ${high}${Array.from({ length: Math.ceil(3200 / long) }, () => `q${long / 4}-${high} ${long / 2} 0t${long / 2} 0`).join('')}V400H0z`;
const REED = (x: number, tall: number, lean: number) => `<g class="wk-reed" style="--d:${(x % 7) * -0.6}s"><path fill="none" stroke="#2f5d3a" stroke-width="7" stroke-linecap="round" d="M${x} 330Q${x + lean * 0.3} ${330 - tall * 0.6} ${x + lean} ${330 - tall}"/><rect fill="#6a3b1f" x="${x + lean - 10}" y="${330 - tall - 62}" width="20" height="74" rx="10" transform="rotate(${r(lean / 5)} ${x + lean} ${330 - tall})"/><path fill="none" stroke="#c9905c" stroke-opacity=".6" stroke-width="4" stroke-linecap="round" d="M${x + lean - 4} ${330 - tall - 48}v40"/></g>`;
const LEAF = (x: number, tall: number, lean: number) => `<path fill="#3f7a49" d="M${x - 9} 330Q${x + lean * 0.2} ${330 - tall * 0.6} ${x + lean} ${330 - tall} ${x + lean * 0.5 + 12} ${330 - tall * 0.5} ${x + 11} 330z"/>`;
const PAD = (x: number, y: number, s: number, bloom = false) => `<g transform="translate(${x} ${y})scale(${s})"><ellipse fill="#0a3540" fill-opacity=".35" cx="4" cy="9" rx="62" ry="17"/><path fill="#58a05c" d="M0 0L52-9A60 17 0 1 1 26-15.5z"/><path fill="none" stroke="#a9d79a" stroke-width="3" stroke-linecap="round" d="M-46 1q14-8 32-10M-8 9q-16 2-28-2"/>${bloom ? '<path fill="#ff8fa8" d="M-22-6q-14-14-10-26 14 2 20 14 0-18 10-28 12 10 12 28 6-12 20-14 4 12-10 26z"/><path fill="#ffd1dc" d="M-14-6q-2-14 12-28 16 14 14 28z"/><path fill="#ffd45c" d="M-7-8h18l-4-9H-3z"/>' : ''}</g>`;
const sky = (p: Palette, dark: boolean) => {
  const sun = ['#fff0c2', '#ffb84d', '#ff8f5a'].find((c) => contrast(c, p.bg) > 1.3) ?? '#fff0c2';
  const water = mix('#17868d', p.bg, dark ? 0.35 : 0.08);
  return { sun, water, deep: mix(water, '#04212e', 0.62), hill: mix(p.bg, water, dark ? 0.3 : 0.42) };
};

add({
  id: 'cta-letter', kind: 'Calls to action', name: 'Post by duck', tags: 'newsletter email form subscribe duck pond letter mailbox sunday', height: 800, fonts: ['rozha'], toy: true,
  palette: { bg: '#ffc08a', ink: '#0d2c38', accent: '#d8322a', soft: '#ffffff' }, style: 'flat', cast: ['duck', 'envelope'],
  css: ({ p, cast, style, dark }) => {
    const { sun, water, deep } = sky(p, dark);
    const box = light(p.accent) < 0.8 ? p.accent : '#d8322a';
    const wide = Math.min(300, r(250 * Math.max(0.9, shapeOf(cast[0], style))));
    return `${btnCss()}
    --u: max(100vw / 1440, 0.62px); position: relative; overflow: hidden; container-type: inline-size; height: max(50rem, 55.6vw); background: linear-gradient(${p.bg}, ${mix(p.bg, sun, 0.5)} 62%); color: ${p.ink}; isolation: isolate;
    .wk-ask { position: relative; z-index: 6; width: min(54rem, 100%); box-sizing: border-box; padding: 4rem 0 0 clamp(1.25rem, 6vw, 5.5rem); }
    h2 { font: 400 clamp(3rem, 6.6vw, 6.4rem)/0.92 'Rozha One', serif; letter-spacing: -0.03em; }
    .wk-ask p { max-width: 42ch; margin: 1.4rem 0 1.75rem; font-size: 1.25rem; }
    .wk-ask label { display: block; margin-bottom: 0.5rem; font-weight: 700; }
    .wk-field { display: flex; gap: 0.5rem; max-width: 35rem; }
    input { flex: 1; min-width: 0; min-height: 3.5rem; padding: 0 1.5rem; border: 2px solid var(--ink); border-radius: 999px; background: #ffffff; color: #17131f; font: inherit; }
    input::placeholder { color: #6b6474; }
    .wk-btn { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (hover: hover) { .wk-btn:hover { background: ${mix(p.accent, '#000000', 0.12)}; border-color: ${mix(p.accent, '#000000', 0.12)}; } }
    .wk-ask .wk-news { display: grid; margin: 0.9rem 0 0; font-size: 1.05rem; font-weight: 600; }
    .wk-news span { grid-area: 1 / 1; visibility: hidden; }

    .wk-pond { position: absolute; z-index: 1; inset: auto 0 0; height: calc(var(--u) * 700); pointer-events: none; }
    .wk-pond > * { position: absolute; }
    .wk-sun { right: calc(var(--u) * 210); bottom: calc(var(--u) * 190); width: calc(var(--u) * 340); aspect-ratio: 1; border-radius: 50%; background: ${sun}; box-shadow: 0 0 calc(var(--u) * 120) ${sun}; }
    .wk-hills { left: 0; bottom: calc(var(--u) * 268); width: 100%; min-width: calc(var(--u) * 1440); height: calc(var(--u) * 150); }
    .wk-lake { inset: auto 0 0; height: calc(var(--u) * 290); background: linear-gradient(${mix(water, sun, 0.4)}, ${water} 22%, ${deep}); }
    .wk-path { right: calc(var(--u) * 190); bottom: calc(var(--u) * 20); width: calc(var(--u) * 380); height: calc(var(--u) * 260); color: ${sun}; }
    .wk-path path { transform-box: fill-box; transform-origin: 50% 50%; animation: wk-glint 3.4s ease-in-out infinite alternate; }
    .wk-path path:nth-child(even) { animation-delay: -1.7s; }
    .wk-wave { left: 0; bottom: 0; width: calc(var(--u) * 3200); animation: wk-drift linear infinite; }
    .wk-wave path { fill: var(--c); }
    .wk-w1 { --by: calc(var(--u) * -240); --c: ${mix(water, '#ffffff', 0.1)}; bottom: calc(var(--u) * -190); height: calc(var(--u) * 400); opacity: 0.7; animation-duration: 13s; }
    .wk-w2 { --by: calc(var(--u) * -200); --c: ${water}; bottom: calc(var(--u) * -278); height: calc(var(--u) * 400); opacity: 0.9; animation-duration: 8s; }
    .wk-w3 { --by: calc(var(--u) * -280); --c: ${deep}; bottom: calc(var(--u) * -342); height: calc(var(--u) * 400); opacity: 0.9; animation-duration: 10s; }

    .wk-boat { --gone: 0; left: 0; bottom: calc(var(--u) * 78); width: calc(var(--u) * ${wide}); transform: translateX(calc((100cqw - var(--u) * 470) * (1 - var(--gone)) + var(--u) * 340 * var(--gone))); transition: transform 2600ms cubic-bezier(0.45, 0.05, 0.35, 1); }
    .wk-bob { animation: wk-bob 3.2s ease-in-out infinite; transform-origin: 50% 80%; }
    .wk-bob svg { display: block; width: 100%; height: auto; }
    .wk-ghost { position: absolute; left: 0; top: 80%; width: 100%; opacity: 0.3; filter: blur(calc(var(--u) * 3)); transform: scaleY(-0.8); }
    .wk-ghost svg { display: block; width: 100%; height: auto; }
    .wk-wake { position: absolute; left: 60%; bottom: calc(var(--u) * -6); width: calc(var(--u) * 300); height: calc(var(--u) * 60); opacity: 0; color: #ffffff; }
    .wk-mail { position: absolute; left: 52%; top: 26%; width: calc(var(--u) * 104); rotate: -9deg; filter: drop-shadow(0 calc(var(--u) * 4) calc(var(--u) * 3) rgb(8 30 40 / 0.35)); }
    .wk-mail svg { display: block; width: 100%; height: auto; }

    .wk-jetty { left: calc(var(--u) * -20); bottom: 0; width: calc(var(--u) * 400); height: calc(var(--u) * 340); overflow: visible; }
    .wk-flag { transform-origin: 214px 80px; transform: rotate(90deg); transition: transform 500ms cubic-bezier(0.34, 1.8, 0.5, 1); }
    .wk-door { transform-origin: 262px 132px; transition: transform 300ms; }
    .wk-tin { transform-origin: 190px 250px; }
    .wk-bank { right: calc(var(--u) * -30); bottom: calc(var(--u) * -30); width: calc(var(--u) * 330); height: calc(var(--u) * 360); overflow: visible; }
    .wk-pads { left: 34%; bottom: calc(var(--u) * 26); width: calc(var(--u) * 520); height: calc(var(--u) * 130); overflow: visible; }
    .wk-reed { transform-origin: 50% 330px; animation: wk-sway 4.5s ease-in-out var(--d) infinite alternate; }

    &:not(:has(input:not(:placeholder-shown))) .wk-news span:nth-child(1), &:has(input:not(:placeholder-shown)):not(:has(input:valid)) .wk-news span:nth-child(2), &:has(input:valid) .wk-news span:nth-child(3) { visibility: visible; }
    &:has(input:not(:placeholder-shown)) { .wk-boat { --gone: 0.46; } .wk-wake { animation: wk-wake-a 2.6s; } }
    &:has(input:valid) { .wk-boat { --gone: 1; } .wk-wake { animation: wk-wake-b 2.6s; } .wk-mail { animation: wk-post 1100ms 2350ms cubic-bezier(0.4, 0, 0.5, 1) forwards; } .wk-door { animation: wk-door 1500ms 2100ms; } .wk-tin { animation: wk-gulp 700ms 3350ms; } .wk-flag { transform: none; transition-delay: 3500ms; } }
    @media (max-width: 56rem) { height: auto; min-height: 56rem; .wk-ask { width: 100%; padding-right: clamp(1.25rem, 6vw, 5.5rem); padding-bottom: calc(var(--u) * 560); } .wk-hills { left: auto; right: 0; } .wk-sun { right: 8%; } .wk-path { right: 2%; } .wk-jetty { left: calc(var(--u) * -110); } .wk-boat { transform: translateX(calc((100cqw - var(--u) * 300) * (1 - var(--gone)) + var(--u) * 240 * var(--gone))); } .wk-bank { right: calc(var(--u) * -170); } }
    @media (max-width: 30rem) { .wk-field { flex-direction: column; } input { flex: none; } }
    @media (prefers-reduced-motion: reduce) { * { animation-duration: 1ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: 1ms !important; transition-delay: 0s !important; } }
    --box: ${box};`;
  },
  after: `@keyframes wk-drift { to { transform: translateX(var(--by)); } }
@keyframes wk-glint { from { transform: scaleX(0.55); opacity: 0.5; } to { transform: scaleX(1); opacity: 0.95; } }
@keyframes wk-bob { 0%, 100% { transform: rotate(-2deg); } 50% { transform: translateY(5%) rotate(2.4deg); } }
@keyframes wk-sway { from { transform: rotate(-1.6deg); } to { transform: rotate(2deg); } }
${['a', 'b'].map((k) => `@keyframes wk-wake-${k} { 0% { opacity: 0; transform: scaleX(0.2); transform-origin: 0 50%; } 25%, 70% { opacity: 0.75; } 100% { opacity: 0; transform: scaleX(1.1); transform-origin: 0 50%; } }`).join('\n')}
@keyframes wk-post { 0% { transform: none; } 45% { transform: translate(calc(var(--u) * -120), calc(var(--u) * -190)) rotate(-60deg) scale(0.9); opacity: 1; } 92% { transform: translate(calc(var(--u) * -205), calc(var(--u) * -62)) rotate(-81deg) scale(0.62); opacity: 1; } 100% { transform: translate(calc(var(--u) * -245), calc(var(--u) * -56)) rotate(-81deg) scale(0.5); opacity: 0; } }
@keyframes wk-door { 0%, 100% { transform: none; } 14%, 86% { transform: rotate(78deg); } }
@keyframes wk-gulp { 0%, 100% { transform: none; } 30% { transform: scale(1.12, 0.92); } 60% { transform: scale(0.96, 1.05); } }`,
  html: ({ p, art, dark }) => {
    const { hill } = sky(p, dark);
    const [duck, ghost] = twice(art(0), 'wk-again');
    return `
    <section class="wk-cta-letter">
      <div class="wk-ask">
        <h2>One good letter, every Sunday.</h2>
        <p>Three small ideas, one drawing and nothing to buy. Written by a person, carried by a duck.</p>
        <form>
          <label for="wk-email">Where should it go?</label>
          <div class="wk-field"><input id="wk-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required><button class="wk-btn" type="submit">Send me one</button></div>
          <p class="wk-news" aria-live="polite"><span>The post is waiting on the far side.</span><span>Paddling. Keep typing.</span><span>It is here. Press the button for one a week.</span></p>
        </form>
      </div>
      <div class="wk-pond" aria-hidden="true">
        <div class="wk-sun"></div>
        <svg class="wk-hills" viewBox="0 0 1440 150" preserveAspectRatio="none"><path fill="${mix(hill, p.bg, 0.45)}" d="M0 96C180 30 300 70 470 60S760 10 930 44s330 30 510-20V150H0z"/><path fill="${hill}" d="M0 124C140 84 260 116 420 104S700 74 860 96s360 34 580-14V150H0z"/></svg>
        <div class="wk-lake"></div>
        <svg class="wk-path" viewBox="0 0 380 260" preserveAspectRatio="none" fill="currentColor">${Array.from({ length: 9 }, (_, i) => { const w = 300 - i * 24 + ((i * 53) % 60); return `<path d="M${r(190 - w / 2 + ((i * 37) % 40) - 20)} ${8 + i * 27}h${w}a5 5 0 0 1 0 10h-${w}a5 5 0 0 1 0-10z"/>`; }).join('')}</svg>
        <svg class="wk-wave wk-w1" viewBox="0 0 3200 400" preserveAspectRatio="none"><path d="${wave(16, 240)}"/></svg>
        <div class="wk-boat"><div class="wk-ghost">${ghost}</div><svg class="wk-wake" viewBox="0 0 300 60" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M10 26C90 8 180 6 290 4M10 34c80 10 170 14 280 20M60 30h150"/></svg><div class="wk-bob">${duck}<div class="wk-mail">${art(1)}</div></div></div>
        <svg class="wk-wave wk-w2" viewBox="0 0 3200 400" preserveAspectRatio="none"><path d="${wave(14, 200)}"/></svg>
        <svg class="wk-jetty" viewBox="0 0 400 340">
          <path fill="#5b3519" d="M36 232h22v110H36zM300 232h22v110h-22z"/>
          <g class="wk-tin">
            <path fill="#7c4a25" d="M178 160h26v90h-26z"/><path fill="#5b3519" d="M194 160h10v90h-10z"/>
            <path fill="var(--box)" d="M118 168V104a38 38 0 0 1 38-38h72a36 36 0 0 1 36 36v66z"/><path fill="#000000" fill-opacity=".2" d="M118 148h146v20H118z"/><path fill="#ffffff" fill-opacity=".34" d="M136 82c6-6 12-8 20-8h66c6 0 10 2 14 5H160c-10 0-18 6-24 14z"/>
            <path fill="#2a0c0a" d="M236 168v-64a18 34 0 0 1 28-28 36 36 0 0 1 0 28v64z" fill-opacity=".85"/>
            <path class="wk-door" fill="var(--box)" stroke="#000000" stroke-opacity=".22" stroke-width="3" d="M234 168v-66c0-20 6-34 15-34s15 14 15 34v66z"/>
            <g class="wk-flag"><path fill="#ffd45c" d="M209 24h40v26h-32v38h-8z"/><circle fill="#8a5a12" cx="213" cy="82" r="5"/></g>
          </g>
          <path fill="#b9824c" d="M0 226h352v24H0z"/><path fill="#8a5a2c" d="M0 250h352v12H0z"/><path fill="none" stroke="#6d431d" stroke-opacity=".55" stroke-width="3" d="M52 226v24M108 226v24M164 226v24M220 226v24M276 226v24M332 226v24"/><path fill="#ffffff" fill-opacity=".25" d="M0 226h352v5H0z"/>
        </svg>
        <svg class="wk-pads" viewBox="0 0 520 130">${PAD(330, 34, 0.8)}${PAD(80, 60, 1.05, true)}</svg>
        <svg class="wk-wave wk-w3" viewBox="0 0 3200 400" preserveAspectRatio="none"><path d="${wave(18, 280)}"/></svg>
        <svg class="wk-bank" viewBox="0 0 330 360">${LEAF(130, 150, -46)}${REED(160, 200, -20)}${LEAF(190, 230, 20)}${REED(222, 262, -8)}${LEAF(246, 190, -34)}${REED(280, 226, 20)}${LEAF(304, 260, 34)}${LEAF(326, 170, -26)}</svg>
      </div>
    </section>`;
  },
});
