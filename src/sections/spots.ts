import { actions, add, btnCss, isWide, mix, nav, navCss, on } from './kit.ts';
import type { Palette, SectionContext } from './kit.ts';

/**
 * The places a drawing goes on a page. Each takes one drawing, a single character or a wide scene,
 * and sizes it to suit.
 */
const base = (p: Palette) => `${btnCss('12px')}
    h1, h2 { font-family: 'Familjen Grotesk', sans-serif; font-weight: 700; letter-spacing: -0.035em; line-height: 1; }
    .wk-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .wk-main { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (hover: hover) { .wk-main:hover { background: ${mix(p.accent, '#000000', 0.12)}; } .wk-btn:not(.wk-main):hover { background: var(--ink); color: var(--bg); } }`;
const side = 'clamp(1.25rem, 6vw, 5.5rem)';
/** A wide scene spans the section, and keeps its size on a phone. A character stands in the middle. */
const horizon = ({ cast }: SectionContext, tall = '26rem') => (isWide(cast[0])
  ? `
    .wk-art { width: max(100%, 56rem); margin-left: 50%; transform: translateX(-50%); }`
  : `
    .wk-art { display: grid; justify-items: center; padding: 0 1.25rem; }
    .wk-art svg { width: auto; max-width: 100%; height: ${tall}; }`);
const field = (label: string, type: string, name: string) => `<label>${label}<input type="${type}" name="${name}" autocomplete="${name}"></label>`;

add({
  id: 'hero-horizon', kind: 'Heroes', name: 'Hero with a wide scene', tags: 'wide full width landscape people centered big', height: 940, fonts: ['familjen'],
  palette: { bg: '#cfe9fb', ink: '#17131f', accent: '#17131f', soft: '#ffffff' }, style: 'flat', cast: ['hero-town'],
  css: (c) => `${navCss}${base(c.p)}
    .wk-copy { position: relative; z-index: 1; display: grid; justify-items: center; gap: 1.5rem; padding: 2.75rem 1.25rem 0; text-align: center; }
    h1 { max-width: 14ch; font-size: clamp(2.9rem, 6.4vw, 6rem); }
    .wk-copy p { max-width: 44ch; font-size: 1.25rem; }
    .wk-actions { justify-content: center; }${horizon(c, '30rem')}
    .wk-art { margin-top: ${isWide(c.cast[0]) ? '-1rem' : '2rem'}; }`,
  html: ({ art }) => `
    <section class="wk-hero-horizon">
      ${nav('Commonplace', ['Groups', 'Events', 'About'], 'Sign in')}
      <div class="wk-copy">
        <h1>Meet the people next door</h1>
        <p>Walks, book swaps and loud guitar nights, all within ten minutes of home.</p>
        ${actions('Find your group', 'See what is on')}
      </div>
      <div class="wk-art">${art(0)}</div>
    </section>`,
});

add({
  id: 'hero-simple', kind: 'Heroes', name: 'Hero with one drawing', tags: 'split simple saas app startup clean', height: 780, fonts: ['familjen'],
  palette: { bg: '#fff3d6', ink: '#17131f', accent: '#17131f', soft: '#ffffff' }, style: 'flat', cast: ['maker'],
  css: ({ p, cast }) => `${navCss}${base(p)}
    .wk-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, ${isWide(cast[0]) ? '1.5fr' : '0.9fr'}); align-items: center; gap: 2.5rem clamp(1.5rem, 5vw, 5rem); padding: 1.5rem ${side} 4.5rem; }
    .wk-copy { display: grid; justify-items: start; gap: 1.6rem; }
    h1 { font-size: clamp(2.9rem, 6.2vw, 5.9rem); }
    .wk-copy p { max-width: 40ch; font-size: 1.25rem; }
    .wk-art svg { max-height: 36rem; }
    @media (max-width: 56rem) { .wk-split { grid-template-columns: minmax(0, 1fr); } .wk-art { max-width: 24rem; } }`,
  html: ({ art }) => `
    <section class="wk-hero-simple">
      ${nav('Tinker', ['Product', 'Pricing', 'Help'], 'Sign in')}
      <div class="wk-split">
        <div class="wk-copy">
          <h1>Good tools for small teams</h1>
          <p>Plan the week, share the work and see what is done, without another meeting.</p>
          ${actions('Start for free', 'Watch the tour')}
        </div>
        <div class="wk-art">${art(0)}</div>
      </div>
    </section>`,
});

add({
  id: 'feature-spot', kind: 'Features', name: 'Feature with a drawing', tags: 'text image row about simple', height: 620, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#1d5cff', soft: '#dff1ff' }, style: 'flat', cast: ['reader'],
  css: ({ p }) => `${base(p)}
    padding: clamp(3rem, 6vw, 5rem) ${side};
    .wk-row { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); align-items: center; gap: 2.5rem clamp(2rem, 6vw, 6rem); }
    .wk-art { display: grid; place-items: center; height: 29rem; overflow: hidden; padding: 2rem; border-radius: 28px; background: var(--soft); }
    .wk-art svg { width: 100%; height: 100%; }
    .wk-copy { display: grid; justify-items: start; gap: 1.4rem; }
    h2 { font-size: clamp(2.3rem, 4.2vw, 3.9rem); }
    .wk-copy p { max-width: 42ch; font-size: 1.2rem; }
    @media (max-width: 56rem) { .wk-row { grid-template-columns: minmax(0, 1fr); } .wk-art { height: 20rem; } }`,
  html: ({ art }) => `
    <section class="wk-feature-spot">
      <div class="wk-row">
        <div class="wk-art">${art(0)}</div>
        <div class="wk-copy">
          <h2>Everything in one calm place</h2>
          <p>Notes, files and decisions stay together, so nobody has to ask where the latest version is.</p>
          ${actions('See how it works')}
        </div>
      </div>
    </section>`,
});

add({
  id: 'band-wide', kind: 'Features', name: 'Section with a wide scene', tags: 'wide full width divider main middle three columns', height: 800, fonts: ['familjen'],
  palette: { bg: '#ffe9c9', ink: '#17131f', accent: '#17131f', soft: '#ffffff' }, style: 'flat', cast: ['section-long-dog'],
  css: (c) => `${base(c.p)}
    padding-top: clamp(3.5rem, 7vw, 6rem);
    .wk-copy { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); align-items: end; gap: 1.5rem 4rem; padding: 0 ${side}; }
    h2 { font-size: clamp(2.6rem, 5.4vw, 5rem); }
    .wk-copy p { max-width: 42ch; font-size: 1.2rem; }${horizon(c)}
    .wk-art { margin-top: 2.5rem; }
    @media (max-width: 56rem) { .wk-copy { grid-template-columns: minmax(0, 1fr); } }`,
  html: ({ art }) => `
    <section class="wk-band-wide">
      <div class="wk-copy">
        <h2>There is room for everyone on this one</h2>
        <p>One plan covers the whole team. Add as many people as you like and the price stays where it is.</p>
      </div>
      <div class="wk-art">${art(0)}</div>
    </section>`,
});

add({
  id: 'cta-spot', kind: 'Calls to action', name: 'Banner with a drawing', tags: 'banner strip simple sign up', height: 460, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#17131f', soft: '#ffd84d' }, style: 'flat', cast: ['runner'],
  css: ({ p }) => `${base(p)}
    padding: 3rem ${side};
    .wk-panel { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); align-items: end; gap: 1.5rem 3rem; overflow: hidden; border-radius: 28px; background: var(--soft); color: ${on(p.soft)}; }
    .wk-copy { display: grid; justify-items: start; gap: 1.4rem; align-self: center; padding: clamp(2rem, 5vw, 4rem); }
    h2 { font-size: clamp(2.3rem, 4.4vw, 4.1rem); }
    .wk-art { display: grid; place-items: end center; height: 22rem; padding: 2rem 2rem 0; }
    .wk-art svg { height: 100%; }
    @media (max-width: 56rem) { .wk-panel { grid-template-columns: minmax(0, 1fr); } .wk-copy { padding-bottom: 0; } .wk-art { height: 16rem; } }`,
  html: ({ art }) => `
    <section class="wk-cta-spot">
      <div class="wk-panel">
        <div class="wk-copy">
          <h2>Be up and running by lunch</h2>
          ${actions('Create an account')}
        </div>
        <div class="wk-art">${art(0)}</div>
      </div>
    </section>`,
});

add({
  id: 'cta-horizon', kind: 'Calls to action', name: 'Launch list with a wide scene', tags: 'coming soon waitlist newsletter email wide launch', height: 900, fonts: ['familjen'],
  palette: { bg: '#1e2a5a', ink: '#ffffff', accent: '#ffd23f', soft: '#2f3c78' }, style: 'flat', cast: ['hero-launch'],
  css: (c) => `${base(c.p)}
    padding-top: clamp(3rem, 5vw, 4.5rem);
    .wk-copy { position: relative; z-index: 1; display: grid; justify-items: center; gap: 1.25rem; padding: 0 1.25rem; text-align: center; }
    h2 { font-size: clamp(2.6rem, 5vw, 4.6rem); }
    .wk-copy p { max-width: 42ch; font-size: 1.2rem; }
    form { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.6rem; width: 100%; }
    input { flex: 0 1 20rem; min-width: 0; min-height: 3.5rem; padding: 0 1.1rem; border: 0; border-radius: 12px; background: #ffffff; color: #17131f; font: inherit; }
    input::placeholder { color: #5d596b; }${horizon(c)}
    .wk-art { margin-top: ${isWide(c.cast[0]) ? '0.5rem' : '2.5rem'}; }`,
  html: ({ art }) => `
    <section class="wk-cta-horizon">
      <div class="wk-copy">
        <h2>We take off in March</h2>
        <p>Leave your email and you will hear from us once, on launch day.</p>
        <form action="#"><input type="email" name="email" aria-label="Email" placeholder="you@example.com" autocomplete="email" required><button class="wk-btn wk-main">Keep me posted</button></form>
      </div>
      <div class="wk-art">${art(0)}</div>
    </section>`,
});

const lists: [string, string[]][] = [['Product', ['Overview', 'Pricing', 'Updates']], ['Company', ['About', 'Careers', 'Contact']], ['Help', ['Guides', 'Community', 'Status']]];
const columns = `<nav class="wk-cols" aria-label="Footer">${lists.map(([head, items]) => `<div><b>${head}</b>${items.map((i) => `<a href="#">${i}</a>`).join('')}</div>`).join('')}</nav>`;
const footCss = `
    .wk-top { position: relative; z-index: 1; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2.5rem 4rem; padding: 0 ${side}; }
    h2 { max-width: 13ch; font-size: clamp(2.4rem, 4.6vw, 4.2rem); }
    .wk-cols { display: flex; flex-wrap: wrap; gap: 2rem clamp(2rem, 5vw, 5rem); }
    .wk-cols div { display: grid; align-content: start; }
    .wk-cols b { padding-bottom: 0.4rem; }
    .wk-cols a { padding: 0.35rem 0; text-decoration: underline transparent; text-underline-offset: 5px; transition: text-decoration-color 160ms; }
    .wk-cols a:hover { text-decoration-color: currentColor; }`;
add({
  id: 'footer-horizon', kind: 'Footers', name: 'Footer with a wide scene', tags: 'wide full width landscape cat big links', height: 680, fonts: ['familjen'],
  palette: { bg: '#d9ecff', ink: '#17131f', accent: '#17131f', soft: '#ffffff' }, style: 'flat', cast: ['footer-long-cat'],
  css: (c) => `${base(c.p)}${footCss}
    padding-top: clamp(3.5rem, 6vw, 5rem);${horizon(c, '18rem')}
    .wk-art { margin-top: 1.5rem; }`,
  html: ({ art }) => `
    <footer class="wk-footer-horizon">
      <div class="wk-top">
        <h2>That is the end of the page</h2>
        ${columns}
      </div>
      <div class="wk-art">${art(0)}</div>
    </footer>`,
});

add({
  id: 'footer-spot', kind: 'Footers', name: 'Footer with a character', tags: 'simple links standing mascot', height: 480, fonts: ['familjen'],
  palette: { bg: '#17131f', ink: '#ffffff', accent: '#ffd23f', soft: '#2c2738' }, style: 'flat', cast: ['greeter'],
  css: ({ p, cast }) => `${base(p)}${footCss}
    padding-top: clamp(3rem, 5vw, 4.5rem);
    .wk-top { align-items: start; }
    .wk-base { display: flex; align-items: end; justify-content: space-between; gap: 2rem; margin-top: 1rem; padding: 0 ${side}; border-bottom: 0.75rem solid var(--accent); }
    .wk-base p { padding-bottom: 1.5rem; }
    .wk-art { flex: 0 1 ${isWide(cast[0]) ? '44rem' : '15rem'}; }
    .wk-art svg { max-height: 16rem; }`,
  html: ({ art }) => `
    <footer class="wk-footer-spot">
      <div class="wk-top">
        <h2>Come back soon</h2>
        ${columns}
      </div>
      <div class="wk-base"><p>© 2026 Your company</p><div class="wk-art">${art(0)}</div></div>
    </footer>`,
});

add({
  id: 'page-missing', kind: 'Page moments', name: 'Page not found', tags: '404 error lost missing', height: 860, fonts: ['familjen'],
  palette: { bg: '#e7e0ff', ink: '#17131f', accent: '#17131f', soft: '#ffffff' }, style: 'flat', cast: ['ghost'],
  css: (c) => `${base(c.p)}
    display: grid; align-content: ${isWide(c.cast[0]) ? 'space-between' : 'center'}; min-height: max(54rem, 100vh); padding-top: clamp(3rem, 6vw, 5rem);
    .wk-copy { display: grid; justify-items: center; gap: 1.4rem; padding: 0 1.25rem; text-align: center; }
    h1 { font-size: clamp(2.8rem, 6vw, 5.4rem); }
    .wk-copy p { max-width: 40ch; font-size: 1.25rem; }
    .wk-actions { justify-content: center; }${horizon(c, '24rem')}
    .wk-art { ${isWide(c.cast[0]) ? 'align-self: end;' : 'order: -1; margin-bottom: 2.5rem;'} }
    @media (max-width: 48rem) { min-height: 44rem; }`,
  html: ({ art }) => `
    <main class="wk-page-missing">
      <div class="wk-copy">
        <h1>This page has wandered off</h1>
        <p>The link may be old, or the page has moved. Everything else is where you left it.</p>
        ${actions('Go to the home page', 'Search')}
      </div>
      <div class="wk-art">${art(0)}</div>
    </main>`,
});

add({
  id: 'empty-state', kind: 'Page moments', name: 'Empty screen in an app', tags: 'empty inbox zero nothing dashboard onboarding', height: 620, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#1d5cff', soft: '#eef4ff' }, style: 'flat', cast: ['sleepy-cat'],
  css: ({ p, cast }) => `${base(p)}
    padding: 2rem;
    .wk-box { display: grid; justify-items: center; align-content: center; gap: 1rem; min-height: max(34rem, 100vh - 4rem); padding: 2.5rem 1.5rem; border-radius: 24px; background: var(--soft); color: ${on(p.soft)}; text-align: center; }
    .wk-art { width: min(100%, ${isWide(cast[0]) ? '46rem' : '17rem'}); margin-bottom: 0.75rem; }
    .wk-art svg { max-height: 17rem; }
    h2 { font-size: clamp(1.9rem, 2.8vw, 2.5rem); }
    p { max-width: 38ch; margin-bottom: 0.5rem; }`,
  html: ({ art }) => `
    <section class="wk-empty-state">
      <div class="wk-box">
        <div class="wk-art">${art(0)}</div>
        <h2>Nothing to do right now</h2>
        <p>New tasks land here. Add the first one, or enjoy the quiet.</p>
        ${actions('Add a task')}
      </div>
    </section>`,
});

add({
  id: 'sign-up-spot', kind: 'Page moments', name: 'Sign-up page', tags: 'login register account form auth', height: 860, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#17131f', soft: '#ffd5e2' }, style: 'flat', cast: ['heart-hands'],
  css: ({ p }) => `${base(p)}
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); min-height: max(54rem, 100vh);
    form { display: grid; align-content: center; gap: 1.1rem; width: min(100%, 31rem); margin: 0 auto; padding: 3rem 2rem; }
    h1 { margin-bottom: 0.75rem; font-size: clamp(2.4rem, 4vw, 3.6rem); }
    label { display: grid; gap: 0.4rem; font-weight: 600; }
    input { min-height: 3.5rem; padding: 0 1rem; border: 1.5px solid ${mix(p.ink, p.bg, 0.45)}; border-radius: 12px; background: transparent; color: inherit; font: inherit; }
    .wk-btn { margin-top: 0.5rem; }
    .wk-art { display: grid; place-items: center; overflow: hidden; padding: clamp(2rem, 6vw, 6rem); background: var(--soft); }
    .wk-art svg { max-height: 34rem; }
    @media (max-width: 56rem) { grid-template-columns: minmax(0, 1fr); .wk-art { order: -1; height: 16rem; padding: 1.5rem; } .wk-art svg { height: 100%; } }`,
  html: ({ art }) => `
    <main class="wk-sign-up-spot">
      <form action="#">
        <h1>Make an account</h1>
        ${field('Name', 'text', 'name')}
        ${field('Email', 'email', 'email')}
        ${field('Password', 'password', 'new-password')}
        <button class="wk-btn wk-main">Sign up</button>
      </form>
      <div class="wk-art">${art(0)}</div>
    </main>`,
});

add({
  id: 'notice-spot', kind: 'Page moments', name: 'Cookie notice', tags: 'cookie popup toast card corner message', height: 300, fonts: ['familjen'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#17131f', soft: '#ffe9c9' }, style: 'flat', cast: ['cookie'],
  css: ({ p, cast }) => `${base(p)}
    display: grid; grid-template-columns: ${isWide(cast[0]) ? '15rem' : '10rem'} minmax(0, 1fr); width: min(100% - 2rem, 40rem); margin: 1rem; border-radius: 24px; box-shadow: 0 0 0 1px rgb(23 19 31 / 0.1), 0 24px 48px -16px rgb(23 19 31 / 0.35);
    .wk-art { display: grid; place-items: center; padding: 1.25rem; background: var(--soft); }
    .wk-art svg { max-height: 11rem; }
    .wk-copy { display: grid; align-content: center; gap: 0.75rem; padding: 1.5rem; }
    h2 { font-size: 1.6rem; }
    p { font-size: 1rem; }
    .wk-btn { min-height: 2.75rem; padding: 0 1.1rem; font-size: 1rem; }
    @media (max-width: 34rem) { grid-template-columns: 7rem minmax(0, 1fr); }`,
  html: ({ art }) => `
    <aside class="wk-notice-spot" aria-label="Cookies">
      <div class="wk-art">${art(0)}</div>
      <div class="wk-copy">
        <h2>A few cookies?</h2>
        <p>We use them to count visits. They are not very tasty.</p>
        ${actions('That is fine', 'No thanks')}
      </div>
    </aside>`,
});
