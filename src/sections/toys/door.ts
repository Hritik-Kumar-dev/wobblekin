import { add, btnCss, eyesOf, hiddenInputs, mix, on } from '../kit.ts';

// Signing in is knocking on a door. Someone looks out through the slot, shuts it while you type the
// password, and lets you in when both answers are there.

/** A face seen through an opening `wide` rem across: big enough to fill it with a pair of eyes, or with one in profile. */
const face = (id: string, style: Parameters<typeof eyesOf>[1], wide: number) => {
  const e = eyesOf(id, style);
  const size = Math.min(34, (wide * 0.62) / Math.max(e.wide, 0.24));
  return `width: ${size.toFixed(1)}rem; --ex: ${(-e.x * 100).toFixed(1)}%; --ey: ${(-e.y * 100).toFixed(1)}%;`;
};

/** Bricks laid half over each other: joints in shadow, with a thin lit edge below. */
export const bricks = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='116' height='92' fill='none'%3E%3Cpath stroke='%23fff' stroke-opacity='.09'%20stroke-width='2' d='M0 4h116M0 50h116M32 2v44M90 48v44'/%3E%3Cpath stroke='%23000' stroke-opacity='.3'%20stroke-width='4' d='M0 1h116M0 47h116M29 0v46M87 46v46'/%3E%3C/svg%3E") 50% 0`;

add({
  id: 'signin-peek', kind: 'App screens', name: 'Sign-in at the door', tags: 'login sign in form auth password speakeasy door club night', height: 900, fonts: ['capra'], toy: true,
  palette: { bg: '#1b343b', ink: '#fdf3df', accent: '#c2323a', soft: '#fbf1dc' }, style: 'doodle', cast: ['monster', 'flamingo', 'bear'],
  css: ({ p, cast, style, dark }) => {
    const lit = mix(p.accent, '#ffffff', 0.16);
    const low = mix(p.accent, '#0a0508', 0.42);
    const rivet = `radial-gradient(circle at 42% 38%, ${lit} 0 0.1rem, var(--accent) 0.16rem 0.28rem, ${low} 0.32rem 0.38rem, transparent 0.44rem)`;
    const steel = 'linear-gradient(#f3f6f7, #b9c3c8 28%, #8a969d 52%, #c5ced2 78%, #7f8b92)';
    const words = on(p.soft);
    return `${btnCss('0.7rem')}${hiddenInputs('.wk-none')}
    display: grid; justify-items: center; align-content: end; min-height: 56.25rem; isolation: isolate;
    background: linear-gradient(transparent calc(100% - 5.5rem), color-mix(in srgb, var(--bg) 40%, #05070a) 0), conic-gradient(from 142deg at 50% 5rem, transparent, rgb(255 236 186 / ${dark ? 0.26 : 0.5}) 8deg 68deg, transparent 76deg), radial-gradient(34rem 30rem at 50% 24%, rgb(255 232 178 / ${dark ? 0.24 : 0.5}), transparent 72%), ${bricks}, var(--bg);
    &::before { content: ''; position: absolute; z-index: -1; inset: 0 0 5.5rem; background: linear-gradient(90deg, rgb(0 0 0 / 0.5), transparent 26% 74%, rgb(0 0 0 / 0.5)); }

    .wk-lamp { position: absolute; z-index: 3; top: 0; left: 50%; width: 11rem; translate: -50% 0; }
    .wk-sign { position: absolute; z-index: 1; left: calc(50% - 32rem); top: 13rem; width: 12rem; transform-origin: 50% 0; animation: wk-creak 5s ease-in-out infinite alternate; }
    .wk-sign::before { content: ''; position: absolute; left: 12%; right: 12%; top: -2.2rem; height: 2.3rem; border: solid #20262a; border-width: 0 0.22rem; }
    .wk-sign::after { content: ''; position: absolute; left: -1rem; right: -3rem; top: -2.7rem; height: 0.7rem; border-radius: 1rem; background: linear-gradient(#5d696f, #20262a); }
    .wk-sign a { display: block; padding: 1.1rem 0.5rem 1.2rem; border: 0.35rem solid ${mix(p.accent, '#ffffff', 0.05)}; border-radius: 1rem; background: var(--soft); color: ${words}; font: 400 2.1rem/0.95 Caprasimo, serif; text-align: center; box-shadow: 0 1.4rem 1.6rem -0.8rem rgb(0 0 0 / 0.6); }

    .wk-way { position: relative; width: min(31rem, 100vw - 1.5rem); margin-top: 9rem; padding: 1.1rem 1.1rem 0; border-radius: 0.6rem 0.6rem 0 0; background: linear-gradient(90deg, ${mix(p.bg, '#000000', 0.72)}, ${mix(p.bg, '#000000', 0.5)} 4%, ${mix(p.bg, '#000000', 0.78)} 97%); box-shadow: 0 0 0 0.12rem rgb(255 255 255 / 0.12), 0 0 0 1.2rem color-mix(in srgb, var(--bg) 70%, #000); }
    .wk-inside { position: absolute; inset: 1.1rem 1.1rem 0; overflow: hidden; background: radial-gradient(90% 60% at 100% 45%, #fffbe2, #ffd66b 40%, #e07a1f 100%); }
    .wk-inside div { position: absolute; bottom: 0; right: -8rem; width: 15rem; transition: transform 700ms cubic-bezier(0.34, 1.56, 0.64, 1) 260ms; transform: translateX(60%); }
    .wk-inside div:first-child { right: -5rem; bottom: 15rem; width: 12rem; transition-delay: 380ms; }

    .wk-door { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.7rem; padding: 2.4rem 1.75rem 3.4rem; border-radius: 0.3rem 0.3rem 0 0; transform: perspective(70rem) rotateY(0); transform-origin: 0 50%; transition: transform 700ms cubic-bezier(0.3, 1.3, 0.5, 1);
      background: ${['0.35rem 0.3rem', '0.35rem calc(100% - 0.5rem)'].map((at) => `${rivet} ${at} / 2.72rem 1.2rem repeat-x`).join(', ')}, linear-gradient(100deg, rgb(255 255 255 / 0.22), transparent 24% 70%, rgb(0 0 0 / 0.3)), var(--accent);
      box-shadow: inset 0 0 0 0.12rem rgb(255 255 255 / 0.16), inset 0 -3rem 3rem -1rem rgb(0 0 0 / 0.42); }
    .wk-door::before { content: ''; position: absolute; left: -0.5rem; top: 5.5rem; bottom: 6rem; width: 1rem; background: ${steel} top / 100% 5rem no-repeat, ${steel} bottom / 100% 5rem no-repeat; border-radius: 0.2rem; }
    .wk-door::after { content: ''; position: absolute; right: 0.35rem; top: 58%; width: 1.05rem; height: 7rem; border-radius: 1rem; background: linear-gradient(90deg, #7a4c0c, #ffe08a 38%, #d9961f 66%, #6c420a); box-shadow: 0.2rem 0.5rem 0.7rem rgb(0 0 0 / 0.55); transition: translate 260ms; }

    .wk-slot { position: relative; justify-self: center; width: 17.5rem; max-width: 100%; height: 6.75rem; margin-top: 0.4rem; border-radius: 0.55rem; background: #0b0608; box-shadow: 0 0 0 0.5rem #8a969d, 0 0 0 0.62rem #eef2f3, 0 0.9rem 0 0.4rem rgb(0 0 0 / 0.32); overflow: hidden; }
    .wk-who { position: absolute; left: 50%; top: 52%; ${face(cast[0], style, 17.5)} translate: var(--ex) var(--ey); transition: translate 360ms cubic-bezier(0.23, 1, 0.32, 1); }
    .wk-who > div { animation: wk-watch 7s ease-in-out infinite; }
    .wk-lid { position: absolute; inset: 0; background: linear-gradient(rgb(0 0 0 / 0.62), transparent 26% 80%, rgb(0 0 0 / 0.4)); }
    .wk-shut { position: absolute; inset: 0; background: radial-gradient(circle at 1.1rem 50%, #fff6cf 0 0.2rem, #d9961f 0.5rem, #7a4c0c 0.62rem, transparent 0.68rem), repeating-linear-gradient(90deg, rgb(255 255 255 / 0.12) 0 1px, transparent 1px 5px), ${steel}; box-shadow: -0.5rem 0 1rem rgb(0 0 0 / 0.5); translate: 87% 0; transition: translate 480ms cubic-bezier(0.3, 1.25, 0.5, 1); }

    form { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.05rem; padding: 1.6rem 1.5rem 1.4rem; border-radius: 0.9rem; background: linear-gradient(165deg, rgb(255 255 255 / 0.5), transparent 45%), var(--soft); color: ${words}; box-shadow: 0 0 0 0.16rem rgb(0 0 0 / 0.18), 0 0.7rem 1.4rem -0.4rem rgb(0 0 0 / 0.6); }
    h1 { font: 400 2.5rem/1 Caprasimo, serif; letter-spacing: -0.02em; }
    label { display: grid; gap: 0.35rem; font-weight: 600; }
    input { width: 100%; min-height: 3.1rem; padding: 0 0.95rem; border: 2px solid color-mix(in srgb, currentColor 48%, transparent); border-radius: 0.7rem; background: #ffffff; color: #17131f; font: inherit; font-weight: 400; }
    input:focus-visible { outline: 3px solid var(--accent); outline-offset: 1px; border-color: transparent; }
    .wk-btn { min-height: 3.25rem; background: ${words}; border-color: ${words}; color: var(--soft); }
    form > a { justify-self: center; padding: 0.25rem; text-decoration: underline; text-underline-offset: 4px; }

    .wk-step { position: relative; z-index: 2; width: min(37rem, 100vw); height: 5.5rem; }
    .wk-step::before { content: ''; position: absolute; inset: 0 0 auto; height: 1.5rem; background: linear-gradient(rgb(255 255 255 / 0.34), rgb(255 255 255 / 0.08)), color-mix(in srgb, var(--bg) 70%, #000); }
    .wk-mat { position: absolute; left: 50%; top: 1.7rem; width: 21rem; padding: 1.05rem 0; translate: -50% 0; transform: perspective(26rem) rotateX(48deg); background: repeating-linear-gradient(90deg, rgb(0 0 0 / 0.16) 0 2px, transparent 2px 5px), #c08a3e; color: #2b1604; font: 400 1.7rem/1 Caprasimo, serif; text-align: center; border-radius: 0.3rem; }

    &:has([type='email']:focus) .wk-who { translate: var(--ex) calc(var(--ey) - 5%); }
    &:has([type='password']:focus) .wk-shut { translate: 0 0; }
    &:has(:user-invalid) .wk-lid { background: linear-gradient(#0b0608 34%, rgb(0 0 0 / 0.2) 40%, transparent 70%, #0b0608 82%); }
    &:has(form:valid .wk-btn:is(:hover, :focus-visible, :active)) {
      .wk-door { transform: perspective(70rem) rotateY(20deg); }
      .wk-door::after { translate: 0 0.5rem; }
      .wk-inside div { transform: none; }
    }
    @media (max-width: 68rem) { .wk-sign { display: none; } }
    @media (max-width: 30rem) { .wk-door::before, .wk-door::after { display: none; } .wk-door { padding-inline: 1rem; } form { padding-inline: 1.1rem; } }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition-duration: 1ms !important; transition-delay: 0s !important; } }`;
  },
  after: `@keyframes wk-watch { 0%, 22%, 100% { transform: none; } 27%, 44% { transform: translateX(-3.5%); } 50%, 70% { transform: translateX(3.5%); } 76% { transform: none; } }
@keyframes wk-creak { from { transform: rotate(-1.4deg); } to { transform: rotate(1.4deg); } }`,
  html: ({ art }) => `
    <main class="wk-signin-peek">
      <svg class="wk-lamp" viewBox="0 0 176 130" aria-hidden="true"><path fill="none" stroke="#20262a" stroke-width="9" d="M88 0v34"/><path fill="#fff7d8" d="M54 88a34 26 0 0 0 68 0z"/><path fill="#2b3338" d="M88 26c40 0 66 26 70 62H18c4-36 30-62 70-62z"/><path fill="#5d6a71" d="M80 34C48 40 34 60 32 82h12c2-22 14-40 36-48z"/><path fill="#14181b" d="M12 86h152v8H12z"/></svg>
      <div class="wk-sign"><a href="#">Side Door</a></div>
      <div class="wk-way">
        <div class="wk-inside" aria-hidden="true"><div>${art(1)}</div><div>${art(2)}</div></div>
        <div class="wk-door">
          <div class="wk-slot" aria-hidden="true"><div class="wk-who"><div>${art(0)}</div></div><i class="wk-lid"></i><i class="wk-shut"></i></div>
          <form>
            <h1>Who is knocking?</h1>
            <label>Email<input type="email" name="email" autocomplete="email" required></label>
            <label>Password<input type="password" name="password" autocomplete="current-password" required></label>
            <button class="wk-btn" type="submit">Let me in</button>
            <a href="#">I forgot the password</a>
          </form>
        </div>
      </div>
      <div class="wk-step" aria-hidden="true"><div class="wk-mat">Wipe your paws</div></div>
    </main>`,
});
