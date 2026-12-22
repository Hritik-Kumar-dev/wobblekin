import { actions, add, btnCss, mix, on } from './kit.ts';
import type { Palette } from './kit.ts';

const main = (p: Palette) => `
    .wk-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .wk-main { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (hover: hover) { .wk-main:hover { background: ${mix(p.accent, '#000000', 0.1)}; } }`;
const edge = 'clamp(1.25rem, 6vw, 5.5rem)';

/* ── Calls to action ── */

add({
  id: 'cta-parade', kind: 'Calls to action', name: 'Centred call to action', tags: 'sign up banner row characters centered', height: 560, fonts: ['bagel'],
  palette: { bg: '#c9f26b', ink: '#17131f', accent: '#17131f', soft: '#17131f' }, style: 'sticker', cast: ['elephant', 'lion', 'frog', 'bear', 'flamingo', 'panda', 'turtle', 'bunny'],
  css: ({ p }) => `${btnCss()}${main(p)}
    padding-top: 5rem; text-align: center;
    h2 { max-width: 15ch; margin: 0 auto; padding: 0 1.25rem; font: 400 clamp(2.9rem, 6.6vw, 6rem)/0.93 'Bagel Fat One', sans-serif; letter-spacing: -0.025em; }
    .wk-actions { justify-content: center; margin: 2rem 1.25rem 2.5rem; }
    .wk-parade { display: flex; align-items: end; justify-content: center; gap: clamp(0.25rem, 1.4vw, 1.5rem); width: max(100%, 58rem); margin-left: 50%; translate: -50%; padding: 0 1rem 0.9rem; border-bottom: 1.1rem solid var(--soft); }
    .wk-parade div { flex: 1 1 0; max-width: 11rem; animation: wk-step 900ms ease-in-out infinite alternate; }
    .wk-parade div:nth-child(even) { animation-delay: -900ms; }
    @media (prefers-reduced-motion: reduce) { .wk-parade div { animation: none; } }`,
  after: '@keyframes wk-step { from { transform: rotate(-3deg); } to { transform: rotate(3deg) translateY(-5px); } }',
  html: ({ art }) => `
    <section class="wk-cta-parade">
      <h2>The gang is waiting for you.</h2>
      ${actions('Join for free')}
      <div class="wk-parade" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<div>${art(i)}</div>`).join('')}</div>
    </section>`,
});

add({
  id: 'cta-letter', kind: 'Calls to action', name: 'Newsletter signup', tags: 'newsletter email form subscribe', height: 520, fonts: ['rozha'],
  palette: { bg: '#ff5a36', ink: '#17131f', accent: '#17131f', soft: '#ffffff' }, style: 'doodle', cast: ['duck', 'envelope'],
  css: ({ p }) => `${btnCss()}
    display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); align-items: center; gap: 2rem; padding: 4rem ${edge};
    h2 { font: 400 clamp(3rem, 6.4vw, 6rem)/0.94 'Rozha One', serif; letter-spacing: -0.025em; }
    p { max-width: 40ch; margin: 1.25rem 0 2rem; font-size: 1.25rem; }
    label { display: block; margin-bottom: 0.5rem; font-weight: 700; }
    .wk-field { display: flex; gap: 0.5rem; max-width: 34rem; }
    input { flex: 1; min-width: 0; min-height: 3.5rem; padding: 0 1.5rem; border: 2px solid var(--ink); border-radius: 999px; background: var(--soft); color: #17131f; font: inherit; }
    input::placeholder { color: #6b6474; }
    .wk-btn { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    .wk-art { position: relative; }
    .wk-duck { width: 74%; margin-left: 24%; }
    .wk-mail { position: absolute; left: -2%; top: 24%; width: 34%; rotate: -11deg; }
    @media (max-width: 56rem) { grid-template-columns: minmax(0, 1fr); .wk-art { max-width: 22rem; } }
    @media (max-width: 30rem) { .wk-field { flex-direction: column; } input { flex: none; } }`,
  html: ({ art }) => `
    <section class="wk-cta-letter">
      <div>
        <h2>One good letter, every Sunday.</h2>
        <p>Three small ideas, one drawing and nothing to buy. Written by a person, carried by a duck.</p>
        <form>
          <label for="wk-email">Email address</label>
          <div class="wk-field"><input id="wk-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required><button class="wk-btn" type="submit">Send me one</button></div>
        </form>
      </div>
      <div class="wk-art" aria-hidden="true"><div class="wk-duck">${art(0)}</div><div class="wk-mail">${art(1)}</div></div>
    </section>`,
});

add({
  id: 'cta-maker', kind: 'Calls to action', name: 'Boxed call to action', tags: 'developer laptop trial split card', height: 600, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#ffd23f', soft: '#d9f3ef' }, style: 'flat', cast: ['maker'],
  css: ({ p }) => `${btnCss('14px')}${main(p)}
    padding: 3rem clamp(0.75rem, 4vw, 3.5rem);
    .wk-panel { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); align-items: end; background: var(--soft); border-radius: 2.5rem; }
    .wk-copy { display: grid; gap: 1.5rem; align-self: center; justify-items: start; padding: clamp(2rem, 5vw, 4.5rem); }
    h2 { font: 700 clamp(2.6rem, 5vw, 4.6rem)/1 'Familjen Grotesk', sans-serif; letter-spacing: -0.035em; }
    p { max-width: 36ch; font-size: 1.2rem; }
    .wk-art { max-width: 33rem; margin: -4.5rem auto 0; padding: 0 1.5rem 1.5rem; }
    @media (max-width: 56rem) { .wk-panel { grid-template-columns: minmax(0, 1fr); } .wk-art { margin-top: 0; } }`,
  html: ({ art }) => `
    <section class="wk-cta-maker">
      <div class="wk-panel">
        <div class="wk-copy">
          <h2>Ship it before the coffee goes cold.</h2>
          <p>Connect a repository, pick a branch, and get a link you can send to anyone. No card needed.</p>
          ${actions('Deploy something')}
        </div>
        <div class="wk-art">${art(0)}</div>
      </div>
    </section>`,
});

/* ── Page blocks ── */

add({
  id: 'features-bento', kind: 'Features', name: 'Feature grid', tags: 'bento grid product benefits', height: 900, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#ff3d8b', soft: '#ffe04a' }, style: 'doodle', cast: ['octopus', 'snail', 'magnifier', 'hedgehog'],
  css: ({ p }) => `
    padding: 5rem ${edge};
    h2 { max-width: 16ch; margin-bottom: 2.5rem; font: 700 clamp(2.6rem, 5vw, 4.6rem)/1 'Familjen Grotesk', sans-serif; letter-spacing: -0.035em; }
    .wk-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 1rem; }
    article { position: relative; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; min-height: 18.5rem; padding: 1.75rem; border-radius: 1.75rem; }
    article:nth-child(1) { grid-column: span 7; background: var(--soft); color: ${on(p.soft)}; }
    article:nth-child(2) { grid-column: span 5; background: #bfe8ff; color: #17131f; }
    article:nth-child(3) { grid-column: span 5; background: #17131f; color: #ffffff; }
    article:nth-child(4) { grid-column: span 7; background: var(--accent); color: ${on(p.accent)}; }
    h3 { font: 700 1.9rem/1.1 'Familjen Grotesk', sans-serif; letter-spacing: -0.02em; }
    p { max-width: 30ch; margin-top: 0.6rem; }
    article > svg { position: absolute; right: 1.5rem; bottom: 1.25rem; width: 42%; max-width: 15rem; }
    article:nth-child(3) > svg { width: 36%; }
    article:nth-child(1) > svg { width: 48%; max-width: 21rem; right: 0.5rem; bottom: -2.5rem; }
    @media (max-width: 62rem) { article:nth-child(n) { grid-column: 1 / -1; padding-bottom: 12rem; } article:nth-child(n) > svg { width: 11rem; } }`,
  html: ({ art }) => `
    <section class="wk-features-bento">
      <h2>Does the boring bits. Keeps the fun ones for you.</h2>
      <div class="wk-grid">
        <article><div><h3>Eight arms of help</h3><p>Files, comments, approvals and invoices, all handled in the same place.</p></div>${art(0)}</article>
        <article><div><h3>No rush</h3><p>Schedule work around how people really spend a week.</p></div>${art(1)}</article>
        <article><div><h3>Finds anything</h3><p>Search inside drawings, not just their names.</p></div>${art(2)}</article>
        <article><div><h3>Prickly about privacy</h3><p>Your work is encrypted, exportable and never used to train anything.</p></div>${art(3)}</article>
      </div>
    </section>`,
});

add({
  id: 'steps-trail', kind: 'Features', name: 'Three steps', tags: 'how it works process timeline onboarding', height: 660, fonts: ['capra'],
  palette: { bg: '#eaf6e3', ink: '#17342a', accent: '#ff7a3d', soft: '#ffffff' }, style: 'crayon', cast: ['snail', 'fox', 'rocket'],
  css: () => `
    padding: 5rem ${edge};
    h2 { font: 400 clamp(2.6rem, 5.4vw, 5rem)/1 Caprasimo, serif; letter-spacing: -0.025em; text-align: center; }
    ol { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2rem clamp(1.5rem, 5vw, 5rem); margin-top: 2.5rem; padding: 0; list-style: none; }
    ol > svg { position: absolute; top: 0; left: 8%; width: 84%; height: 15rem; }
    li { position: relative; text-align: center; }
    li:nth-of-type(2) { padding-top: 3rem; }
    li div { width: 12rem; margin: 0 auto 1.25rem; }
    h3 { font: 400 1.7rem/1.15 Caprasimo, serif; }
    li p { max-width: 28ch; margin: 0.5rem auto 0; }
    @media (max-width: 48rem) { ol { grid-template-columns: minmax(0, 1fr); } ol > svg { display: none; } li:nth-of-type(2) { padding-top: 0; } }`,
  html: ({ p, art }) => `
    <section class="wk-steps-trail">
      <h2>From slow idea to lift-off</h2>
      <ol>
        <svg viewBox="0 0 1000 240" preserveAspectRatio="none" fill="none" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 18" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M60 90c120-120 220 110 340 90s120 40 220 0 180-170 320-70"/></svg>
        <li><div>${art(0)}</div><h3>Take your time</h3><p>Write one messy paragraph about what you want to make.</p></li>
        <li><div>${art(1)}</div><h3>Get clever</h3><p>We turn it into a plan with dates, costs and a first sketch.</p></li>
        <li><div>${art(2)}</div><h3>Go</h3><p>Approve it and your crew starts the same week.</p></li>
      </ol>
    </section>`,
});

add({
  id: 'pricing-sizes', kind: 'Pricing and questions', name: 'Three-tier pricing', tags: 'plans tiers cost compare', height: 860, fonts: ['capra'],
  palette: { bg: '#fff3f7', ink: '#2b1030', accent: '#ff3d8b', soft: '#ffffff' }, style: 'candy', cast: ['mouse', 'bear', 'elephant'],
  css: ({ p }) => `${btnCss()}
    padding: 5rem ${edge};
    h2 { font: 400 clamp(2.8rem, 5.6vw, 5.2rem)/1 Caprasimo, serif; letter-spacing: -0.025em; text-align: center; }
    .wk-plans { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: end; gap: 1.25rem; margin-top: 2rem; }
    .wk-plan > svg { width: var(--s); margin: 0 auto -0.4rem; }
    .wk-plan > div { display: grid; gap: 1.1rem; padding: 2rem; border-radius: 1.75rem; background: var(--soft); }
    .wk-plan:nth-child(2) > div { background: var(--ink); color: ${on(p.ink)}; }
    h3 { font: 400 1.9rem/1 Caprasimo, serif; }
    .wk-price { font-size: 1.1rem; }
    .wk-price b { font-size: 3rem; font-weight: 700; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
    li { padding: 0.55rem 0; border-top: 1px solid color-mix(in srgb, currentColor 18%, transparent); }
    .wk-btn { border-color: currentColor; }
    .wk-plan:nth-child(2) .wk-btn { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (max-width: 56rem) { .wk-plans { grid-template-columns: minmax(0, 1fr); gap: 2.5rem; } }`,
  html: ({ art }) => `
    <section class="wk-pricing-sizes">
      <h2>Pick your animal</h2>
      <div class="wk-plans">
        ${([['Mouse', '$0', 'for one person', ['3 projects', '1 GB of files', 'Community help'], '32%', 'Start small'], ['Bear', '$12', 'per person, monthly', ['Unlimited projects', '100 GB of files', 'Replies in a day'], '50%', 'Choose Bear'], ['Elephant', '$49', 'per person, monthly', ['Everything in Bear', 'Never forgets: full history', 'A person to call'], '78%', 'Choose Elephant']] as [name: string, price: string, unit: string, list: string[], size: string, cta: string][]).map(([name, price, unit, list, size, cta], i) => `<div class="wk-plan" style="--s:${size}">${art(i)}<div><h3>${name}</h3><p class="wk-price"><b>${price}</b> ${unit}</p><ul>${list.map((l) => `<li>${l}</li>`).join('')}</ul><a class="wk-btn" href="#">${cta}</a></div></div>`).join('\n        ')}
      </div>
    </section>`,
});

add({
  id: 'faq-owl', kind: 'Pricing and questions', name: 'Questions and answers', tags: 'faq help accordion support', height: 680, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#2456e6', soft: '#dfe8ff' }, style: 'lino', cast: ['owl'],
  css: () => `
    display: grid; grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); gap: 3rem clamp(2rem, 6vw, 6rem); align-items: center; padding: 5rem ${edge};
    .wk-perch { padding: 2.5rem 2.5rem 0; background: var(--soft); border-radius: 50% 50% 1.75rem 1.75rem / 42% 42% 1.75rem 1.75rem; }
    .wk-perch svg { width: 78%; margin: 0 auto; }
    h2 { margin-bottom: 1.75rem; font: 700 clamp(2.6rem, 5vw, 4.6rem)/1 'Familjen Grotesk', sans-serif; letter-spacing: -0.035em; }
    details { border-top: 2px solid var(--ink); }
    details:last-child { border-bottom: 2px solid var(--ink); }
    summary { display: flex; justify-content: space-between; gap: 1rem; align-items: center; min-height: 4.25rem; font-size: 1.3rem; font-weight: 600; cursor: pointer; list-style: none; }
    summary::-webkit-details-marker { display: none; }
    summary svg { flex: none; width: 1.1rem; transition: rotate 180ms; }
    details[open] summary svg { rotate: 45deg; }
    details p { max-width: 58ch; padding: 0 2rem 1.5rem 0; }
    @media (max-width: 56rem) { grid-template-columns: minmax(0, 1fr); .wk-perch { max-width: 20rem; } }`,
  html: ({ p, art }) => `
    <section class="wk-faq-owl">
      <div class="wk-perch" aria-hidden="true">${art(0, { ink: p.accent })}</div>
      <div>
        <h2>Go on, ask</h2>
        ${[['Can I change plans later?', 'Any time, in either direction. We work out the difference to the day.'], ['Who owns what I make?', 'You do. Export everything in open formats whenever you like.'], ['Do you offer refunds?', 'Yes. Write to us within thirty days and we will send it straight back.'], ['Is there a student price?', 'Half price with a school email address, for as long as you study.']]
          .map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M10 2v16M2 10h16"/></svg></summary><p>${a}</p></details>`).join('\n        ')}
      </div>
    </section>`,
});

add({
  id: 'lost-404', kind: 'App screens', name: 'Page not found', tags: '404 error not found ghost', height: 720, fonts: ['bagel'],
  palette: { bg: '#9b7bff', ink: '#17131f', accent: '#17131f', soft: '#ffffff' }, style: 'doodle', cast: ['ghost'],
  css: ({ p }) => `${btnCss()}${main(p)}
    display: grid; place-content: center; justify-items: center; gap: 1.25rem; min-height: 45rem; padding: 3rem 1.25rem; text-align: center;
    .wk-404 { display: flex; align-items: center; justify-content: center; font: 400 clamp(9rem, 29vw, 25rem)/0.78 'Bagel Fat One', sans-serif; letter-spacing: -0.04em; color: var(--soft); }
    .wk-404 div { width: 0.8em; margin: 0 -0.03em; animation: wk-float 3.6s ease-in-out infinite alternate; }
    h1 { margin-top: 1.5rem; font-size: clamp(1.9rem, 3.4vw, 3rem); font-weight: 700; line-height: 1.1; letter-spacing: -0.03em; }
    p { max-width: 40ch; }
    @media (prefers-reduced-motion: reduce) { .wk-404 div { animation: none; } }`,
  after: '@keyframes wk-float { from { transform: translateY(4%); } to { transform: translateY(-6%) rotate(4deg); } }',
  html: ({ art }) => `
    <section class="wk-lost-404">
      <div class="wk-404" aria-hidden="true">4<div>${art(0)}</div>4</div>
      <h1>This page passed away</h1>
      <p>The link is old or mistyped. Everything else is still alive and well.</p>
      ${actions('Back to the homepage')}
    </section>`,
});

add({
  id: 'signin-peek', kind: 'App screens', name: 'Sign-in form', tags: 'login sign in form auth password', height: 780, fonts: ['familjen'],
  palette: { bg: '#bfe8ff', ink: '#17131f', accent: '#17131f', soft: '#ffffff' }, style: 'doodle', cast: ['frog', 'panda', 'cat'],
  css: ({ p }) => `${btnCss('12px')}
    display: grid; place-content: center; min-height: 48rem; padding: 3rem 1rem;
    .wk-box { width: min(27rem, calc(100vw - 2rem)); }
    .wk-peek { display: flex; justify-content: center; gap: 0.25rem; height: 7rem; overflow: hidden; padding: 0 1.5rem; }
    .wk-peek div { flex: 1; transition: transform 320ms cubic-bezier(0.23, 1, 0.32, 1); }
    .wk-peek div:nth-child(2) { transition-delay: 40ms; }
    .wk-peek div:nth-child(3) { transition-delay: 90ms; }
    .wk-box:has([type='password']:focus) .wk-peek div { transform: translateY(105%); }
    form { position: relative; display: grid; gap: 1.1rem; padding: 2.25rem 2rem 2rem; background: var(--soft); border-radius: 1.5rem; }
    h1 { font: 700 2.4rem/1 'Familjen Grotesk', sans-serif; letter-spacing: -0.03em; }
    label { display: grid; gap: 0.4rem; font-weight: 600; }
    input { min-height: 3.25rem; padding: 0 1rem; border: 2px solid color-mix(in srgb, var(--ink) 55%, transparent); border-radius: 12px; background: none; color: inherit; font: inherit; font-weight: 400; }
    input:focus-visible { outline: 3px solid #2456e6; outline-offset: 1px; border-color: transparent; }
    .wk-btn { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    form > a { justify-self: center; padding: 0.4rem; text-decoration: underline; text-underline-offset: 4px; }`,
  html: ({ art }) => `
    <section class="wk-signin-peek">
      <div class="wk-box">
        <div class="wk-peek" aria-hidden="true">${[0, 1, 2].map((i) => `<div>${art(i)}</div>`).join('')}</div>
        <form>
          <h1>Oh, it is you</h1>
          <label>Email<input type="email" name="email" autocomplete="email" required></label>
          <label>Password<input type="password" name="password" autocomplete="current-password" required></label>
          <button class="wk-btn" type="submit">Sign in</button>
          <a href="#">I forgot my password</a>
        </form>
      </div>
    </section>`,
});

add({
  id: 'empty-inbox', kind: 'App screens', name: 'Empty state', tags: 'empty state inbox zero blank app', height: 560, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#2456e6', soft: '#eef2ff' }, style: 'line', cast: ['sleepy-cat'],
  css: ({ p }) => `${btnCss('12px')}${main(p)}
    display: grid; justify-items: center; align-content: center; gap: 0.9rem; min-height: 35rem; padding: 3rem 1.25rem; text-align: center;
    .wk-spot { position: relative; width: min(21rem, 80vw); margin-bottom: 1rem; }
    .wk-spot::before { content: ''; position: absolute; inset: 34% -8% -12%; border-radius: 50%; background: var(--soft); }
    .wk-spot svg { position: relative; }
    h2 { font: 700 clamp(2rem, 3.4vw, 2.8rem)/1.05 'Familjen Grotesk', sans-serif; letter-spacing: -0.03em; }
    p { max-width: 38ch; margin-bottom: 0.75rem; }`,
  html: ({ p, art }) => `
    <section class="wk-empty-inbox">
      <div class="wk-spot" aria-hidden="true">${art(0, { ink: p.ink })}</div>
      <h2>All quiet in here</h2>
      <p>New messages will land on this page. Invite a teammate to get the first one started.</p>
      ${actions('Invite someone')}
    </section>`,
});
