import { add, btnCss, crowd, mix, navCss, on } from './kit.ts';

const links = (list: string[]) => list.map((l) => `<a href="#">${l}</a>`).join('');
const menu = (list: string[]) => `<details class="wk-menu"><summary aria-label="Menu"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M3 7h18M3 17h18"/></svg></summary><nav aria-label="Menu">${links(list)}</nav></details>`;
const menuCss = `
    .wk-menu { display: none; }
    .wk-menu summary { display: grid; place-items: center; width: 3rem; height: 3rem; list-style: none; cursor: pointer; }
    .wk-menu summary::-webkit-details-marker { display: none; }
    .wk-menu summary svg { width: 24px; }
    @media (max-width: 48rem) {
      .wk-menu { display: block; }
      .wk-menu nav { position: absolute; z-index: 5; inset: 100% 0.75rem auto; display: grid; padding: 0.75rem 1.5rem; background: var(--soft); color: var(--ink); border-radius: 1rem; box-shadow: 0 1rem 2.5rem rgb(0 0 0 / 0.16); }
    }`;

/* ── Headers ── */

add({
  id: 'header-hang', kind: 'Headers', name: 'Simple header', tags: 'nav bar sloth simple sticky', height: 300, spill: true,
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#1f9d63', soft: '#ffffff' }, style: 'doodle', cast: ['sloth'],
  css: ({ p }) => `${navCss}${menuCss}${btnCss()}
    border-bottom: 3px solid var(--ink);
    .wk-nav { padding-block: 1.1rem; }
    .wk-btn { min-height: 3rem; padding: 0 1.4rem; background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    .wk-hang { position: absolute; top: calc(100% - 1.6rem); right: clamp(9rem, 22vw, 22rem); width: 9.5rem; z-index: 2; transform-origin: 50% 0; animation: wk-sway 5s ease-in-out infinite alternate; pointer-events: none; }
    @media (max-width: 48rem) { .wk-hang { right: 6rem; width: 6.5rem; top: calc(100% - 1rem); } }
    @media (prefers-reduced-motion: reduce) { .wk-hang { animation: none; } }`,
  after: '@keyframes wk-sway { from { rotate: -2.5deg; } to { rotate: 2.5deg; } }',
  html: ({ art }) => `
    <header class="wk-header-hang">
      <div class="wk-nav">
        <a class="wk-brand" href="#">Slowpoke</a>
        <nav aria-label="Main">${links(['Coffee', 'Subscriptions', 'Cafés', 'Journal'])}</nav>
        <a class="wk-btn" href="#">Shop beans</a>
        ${menu(['Coffee', 'Subscriptions', 'Cafés', 'Journal'])}
      </div>
      <div class="wk-hang">${art(0)}</div>
    </header>`,
});

add({
  id: 'header-pill', kind: 'Headers', name: 'Floating header', tags: 'nav floating rounded mascot logo', height: 200, spill: true,
  palette: { bg: '#ffd84d', ink: '#17131f', accent: '#17131f', soft: '#ffffff' }, style: 'doodle', cast: ['chick'],
  css: ({ p }) => `${menuCss}${btnCss()}
    padding: 2.75rem clamp(0.75rem, 4vw, 3rem) 1.5rem;
    .wk-pill { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; max-width: 74rem; min-height: 5rem; margin: 0 auto; padding: 0.75rem 0.75rem 0.75rem 8.5rem; background: var(--soft); border-radius: 999px; }
    .wk-face { position: absolute; left: 1.5rem; bottom: 0; width: 6.25rem; height: 7.4rem; overflow: hidden; border-radius: 0 0 0 2.5rem; }
    .wk-face svg { transition: transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1); }
    @media (hover: hover) { .wk-pill:hover .wk-face svg { transform: translateY(-6px) rotate(-4deg); } }
    .wk-brand { font-size: 1.5rem; font-weight: 800; letter-spacing: -0.03em; }
    .wk-pill > nav { display: flex; gap: clamp(1rem, 2.5vw, 2.25rem); }
    .wk-pill > nav a { padding: 0.65rem 0; font-weight: 500; }
    .wk-btn { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (max-width: 48rem) { .wk-pill { padding-left: 6.5rem; } .wk-face { left: 0.9rem; width: 5rem; height: 5.9rem; } .wk-pill > nav, .wk-btn { display: none; } }`,
  html: ({ art }) => `
    <header class="wk-header-pill">
      <div class="wk-pill">
        <div class="wk-face">${art(0)}</div>
        <a class="wk-brand" href="#">Peep</a>
        <nav aria-label="Main">${links(['Features', 'Templates', 'Pricing', 'Help'])}</nav>
        <a class="wk-btn" href="#">Try it free</a>
        ${menu(['Features', 'Templates', 'Pricing', 'Help', 'Try it free'])}
      </div>
    </header>`,
});

add({
  id: 'header-notice', kind: 'Headers', name: 'Header with announcement', tags: 'nav announcement banner bar news pigeon', height: 190,
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#5b2ee5', soft: '#ffffff' }, style: 'doodle', cast: ['pigeon'],
  css: ({ p }) => `${navCss}${menuCss}
    overflow: visible;
    .wk-notice { position: relative; display: flex; align-items: center; justify-content: center; gap: 0.4rem 1rem; min-height: 3.5rem; padding: 0.75rem 1.25rem 0.75rem 7rem; background: var(--accent); color: ${on(p.accent)}; font-weight: 500; line-height: 1.3; }
    .wk-notice a { font-weight: 700; text-decoration: underline; text-underline-offset: 4px; white-space: nowrap; }
    .wk-bird { position: absolute; z-index: 4; left: clamp(0.5rem, 5vw, 5rem); top: 0.35rem; width: 5.75rem; }
    .wk-nav { padding-left: clamp(7rem, 14vw, 13rem); }
    @media (max-width: 48rem) { .wk-notice { flex-wrap: wrap; justify-content: start; } }`,
  html: ({ art }) => `
    <header class="wk-header-notice">
      <div class="wk-notice">
        <div class="wk-bird">${art(0)}</div>
        <p>Fresh off the roof: shared inboxes are here.</p>
        <a href="#">Read the note</a>
      </div>
      <div class="wk-nav">
        <a class="wk-brand" href="#">Coo</a>
        <nav aria-label="Main">${links(['Inbox', 'Teams', 'Pricing', 'Changelog'])}</nav>
        ${menu(['Inbox', 'Teams', 'Pricing', 'Changelog'])}
      </div>
    </header>`,
});

add({
  id: 'header-mega', kind: 'Headers', name: 'Header with menu panel', tags: 'nav dropdown mega menu shop categories', height: 520, spill: true, fonts: ['capra'],
  palette: { bg: '#123c2f', ink: '#ffffff', accent: '#ffb3cf', soft: '#1b5140' }, style: 'candy', cast: ['mushroom', 'cactus', 'flower', 'plant'],
  css: ({ p }) => `${navCss}
    .wk-brand { font: 400 1.9rem/1 Caprasimo, serif; }
    .wk-nav-cta { padding: 0.65rem 1.4rem; border-radius: 999px; background: var(--accent); color: ${on(p.accent)}; }
    .wk-nav nav { align-items: center; }
    details summary { padding: 0.65rem 0; cursor: pointer; list-style: none; }
    details summary::-webkit-details-marker { display: none; }
    details summary svg { display: inline; width: 0.8em; margin-left: 0.4em; transition: rotate 180ms; }
    details[open] summary svg { rotate: 180deg; }
    .wk-panel { position: absolute; z-index: 5; inset: calc(100% - 0.5rem) clamp(1.25rem, 6vw, 5.5rem) auto; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.75rem; padding: 0.75rem; background: var(--soft); border-radius: 1.75rem; }
    .wk-nav nav .wk-panel a { display: grid; gap: 1.25rem; justify-items: center; align-content: space-between; padding: 1.5rem 1rem 1.25rem; border-radius: 1.1rem; background: ${mix(p.bg, p.soft, 0.35)}; font-size: 1.2rem; font-weight: 600; text-decoration: none; }
    .wk-panel svg { width: auto; height: 10.5rem; max-width: 100%; transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1); }
    @media (hover: hover) { .wk-panel a:hover svg { transform: translateY(-6px); } }
    @media (max-width: 48rem) { .wk-nav { gap: 1rem; } .wk-nav nav { display: flex; } .wk-nav nav > a { display: none; } .wk-panel { grid-template-columns: repeat(2, minmax(0, 1fr)); } .wk-panel svg { height: 6rem; } }`,
  html: ({ art }) => `
    <header class="wk-header-mega">
      <div class="wk-nav">
        <a class="wk-brand" href="#">Potluck</a>
        <nav aria-label="Main">
          <details open>
            <summary>Plants<svg viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M1 1.5l5 5 5-5"/></svg></summary>
            <div class="wk-panel">
              ${['Shade lovers', 'Hard to kill', 'In flower', 'Leafy ones'].map((l, i) => `<a href="#">${art(i)}${l}</a>`).join('\n              ')}
            </div>
          </details>
          ${links(['Pots', 'Care guides', 'Gift cards'])}
        </nav>
        <a class="wk-nav-cta" href="#">Basket</a>
      </div>
    </header>`,
});

/* ── Footers ── */

const cols = (list: string[][]) => list.map(([title, ...items]) => `<div><h3>${title}</h3><ul>${items.map((l) => `<li><a href="#">${l}</a></li>`).join('')}</ul></div>`).join('\n          ');
const colsCss = `
    .wk-cols { display: flex; flex-wrap: wrap; gap: 2rem clamp(2.5rem, 6vw, 6rem); }
    .wk-cols h3 { margin-bottom: 0.5rem; font-size: 1.05rem; font-weight: 700; }
    .wk-cols a { display: inline-block; padding: 0.35rem 0; text-decoration: underline transparent; text-underline-offset: 5px; transition: text-decoration-color 160ms; }
    .wk-cols a:hover { text-decoration-color: currentColor; }`;

add({
  id: 'footer-crowd', kind: 'Footers', name: 'Footer with crowd', tags: 'fluffy faces links community big', height: 720, fonts: ['bagel'],
  palette: { bg: '#ffd21f', ink: '#17131f', accent: '#ff3d8b', soft: '#ffffff' },
  css: () => `${colsCss}
    padding-top: 5rem;
    .wk-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 3rem; padding: 0 clamp(1.25rem, 6vw, 5.5rem) 1rem; }
    h2 { max-width: 9ch; font: 400 clamp(3.2rem, 7.4vw, 6.9rem)/0.9 'Bagel Fat One', sans-serif; letter-spacing: -0.025em; }
    .wk-legal { padding: 1.5rem clamp(1.25rem, 6vw, 5.5rem) 0; }
    > svg { height: 23rem; margin-top: 1rem; }`,
  html: ({ p }) => `
    <footer class="wk-footer-crowd">
      <div class="wk-top">
        <h2>That was everybody.</h2>
        <nav class="wk-cols" aria-label="Footer">
          ${cols([['Clubs', 'Near you', 'Online', 'Start one'], ['Fluffle', 'About', 'Hosts', 'Press'], ['Say hi', 'Email', 'Instagram', 'Discord']])}
        </nav>
      </div>
      <p class="wk-legal">© Fluffle. Be nice to each other.</p>
      ${crowd({ height: 370, r: 78, seed: 9, ink: on(p.soft), fill: p.soft, accent: p.accent, rise: (x) => 0.25 + 0.75 * x })}
    </footer>`,
});

add({
  id: 'footer-sea', kind: 'Footers', name: 'Layered footer', tags: 'ocean waves fish whale blue water', height: 700, fonts: ['capra'],
  palette: { bg: '#e9f7ff', ink: '#ffffff', accent: '#ffd23f', soft: '#0b4f8a' }, style: 'candy', cast: ['whale', 'fish', 'jellyfish', 'octopus', 'crab'],
  css: ({ p }) => `${colsCss}
    .wk-waves { width: max(100%, 62rem); height: 17rem; }
    .wk-surface { position: absolute; top: 1rem; left: 29%; width: clamp(9rem, 17vw, 15.5rem); animation: wk-bob 5s ease-in-out infinite alternate; }
    .wk-waves, .wk-deep { position: relative; }
    .wk-deep { margin-top: -1px; padding: 1rem clamp(1.25rem, 6vw, 5.5rem) 2rem; background: linear-gradient(${p.soft}, ${mix(p.soft, '#000022', 0.55)}); }
    .wk-row { position: relative; z-index: 1; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2.5rem; }
    h2 { max-width: 12ch; font: 400 clamp(2.6rem, 5vw, 4.6rem)/1 Caprasimo, serif; letter-spacing: -0.02em; }
    .wk-floor { display: flex; align-items: end; justify-content: space-between; gap: 1rem; margin-top: 2rem; }
    .wk-floor > div { width: clamp(3.75rem, 11vw, 10rem); }
    .wk-floor > div:nth-child(2) { margin-bottom: 4rem; }
    .wk-floor > div:nth-child(3) { width: clamp(3rem, 8vw, 7rem); margin-bottom: 2rem; }
    .wk-legal { margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px solid rgb(255 255 255 / 0.3); }
    @media (prefers-reduced-motion: reduce) { .wk-surface { animation: none; } }`,
  after: '@keyframes wk-bob { from { transform: translateY(0) rotate(-2deg); } to { transform: translateY(16px) rotate(3deg); } }',
  html: ({ p, art }) => `
    <footer class="wk-footer-sea">
      <div class="wk-surface">${art(0)}</div>
      <svg class="wk-waves" viewBox="0 0 1440 176" preserveAspectRatio="none" aria-hidden="true"><path fill="${mix(p.soft, '#ffffff', 0.55)}" d="M0 104c120-44 240-44 360 0s240 44 360 0 240-44 360 0 240 44 360 0v72H0z"/><path fill="${mix(p.soft, '#ffffff', 0.28)}" d="M0 128c120 36 240 36 360 0s240-36 360 0 240 36 360 0 240-36 360 0v48H0z"/><path fill="${p.soft}" d="M0 150c120-26 240-26 360 0s240 26 360 0 240-26 360 0 240 26 360 0v26H0z"/></svg>
      <div class="wk-deep">
        <div class="wk-row">
          <h2>You made it to the bottom.</h2>
          <nav class="wk-cols" aria-label="Footer">
            ${cols([['Explore', 'Dive sites', 'Courses', 'Gear'], ['Tideline', 'Our crew', 'Reef fund', 'Contact']])}
          </nav>
        </div>
        <div class="wk-floor" aria-hidden="true"><div>${art(3)}</div><div>${art(1)}</div><div>${art(2)}</div><div>${art(4)}</div></div>
        <p class="wk-legal">© Tideline Diving. Leave only bubbles.</p>
      </div>
    </footer>`,
});

add({
  id: 'footer-night', kind: 'Footers', name: 'Dark footer', tags: 'dark sleep moon stars calm bedtime', height: 660, fonts: ['capra'],
  palette: { bg: '#1a1440', ink: '#ffffff', accent: '#ffd23f', soft: '#35297a' }, style: 'flat', cast: ['moon', 'sleepy-cat', 'owl'],
  css: () => `${colsCss}
    padding-top: 4.5rem;
    .wk-top { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1.3fr) auto; gap: 2.5rem; padding: 0 clamp(1.25rem, 6vw, 5.5rem); }
    h2 { font: 400 clamp(3rem, 7vw, 6.5rem)/0.95 Caprasimo, serif; letter-spacing: -0.025em; }
    .wk-top p { max-width: 38ch; margin-top: 1.25rem; font-size: 1.2rem; }
    .wk-stars { position: absolute; inset: 0; width: 100%; height: 100%; }
    .wk-hills { position: relative; height: 22rem; margin-top: 1rem; }
    .wk-hills > svg { position: absolute; bottom: 0; height: 100%; }
    .wk-hills div { position: absolute; }
    .wk-moon { right: 9%; top: 0; width: clamp(5rem, 10vw, 9rem); }
    .wk-cat { left: 17%; bottom: 8.4rem; width: clamp(8rem, 17vw, 15rem); }
    .wk-owl { right: 27%; bottom: 4.9rem; width: clamp(4rem, 8.4vw, 7.6rem); }
    .wk-legal { position: absolute; bottom: 1.25rem; left: clamp(1.25rem, 6vw, 5.5rem); }
    @media (max-width: 48rem) { .wk-top { grid-template-columns: minmax(0, 1fr); } .wk-cat { left: 8%; bottom: 8rem; } .wk-stars { top: auto; bottom: 0; height: 24rem; } }`,
  html: ({ p, art }) => `
    <footer class="wk-footer-night">
      <svg class="wk-stars" viewBox="0 0 1440 660" preserveAspectRatio="xMidYMin slice" fill="${p.accent}" aria-hidden="true">${[[60, 40], [330, 352], [640, 42], [690, 300], [850, 300], [905, 380], [1400, 240], [60, 380], [570, 400], [1080, 330]].map(([x, y], i) => `<path d="M${x} ${y - 9 - (i % 3) * 4}q2 ${7 + (i % 3) * 4} ${9 + (i % 3) * 4} ${9 + (i % 3) * 4}q-${7 + (i % 3) * 4} 2-${9 + (i % 3) * 4} ${9 + (i % 3) * 4}q-2-${7 + (i % 3) * 4}-${9 + (i % 3) * 4}-${9 + (i % 3) * 4}q${7 + (i % 3) * 4}-2 ${9 + (i % 3) * 4}-${9 + (i % 3) * 4}z"/>`).join('')}</svg>
      <div class="wk-top">
        <div><h2>Goodnight, internet.</h2><p>Lullaby plays the last twenty minutes of your day. Close the laptop. We will still be here tomorrow.</p></div>
        <nav class="wk-cols" aria-label="Footer">
          ${cols([['Lullaby', 'Sounds', 'Stories', 'For kids'], ['Help', 'Contact', 'Privacy', 'Terms']])}
        </nav>
      </div>
      <div class="wk-hills" aria-hidden="true">
        <div class="wk-moon">${art(0)}</div>
        <svg viewBox="0 0 1440 352" preserveAspectRatio="none"><path fill="${mix(p.soft, p.bg, 0.35)}" d="M0 210c180-110 420-110 640-20s520 90 800-50v212H0z"/><path fill="${p.soft}" d="M0 226c240-50 460-10 700 50s520 30 740-30v106H0z"/></svg>
        <div class="wk-cat">${art(1, { ink: mix(p.soft, '#ffffff', 0.35) })}</div>
        <div class="wk-owl">${art(2)}</div>
      </div>
      <p class="wk-legal">© Lullaby. Sleep well.</p>
    </footer>`,
});

add({
  id: 'footer-sit', kind: 'Footers', name: 'Footer with large name', tags: 'big logo type characters sitting bold', height: 620, fonts: ['bagel'],
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#ff5a36', soft: '#ffffff' }, style: 'doodle', cast: ['cat', 'robot', 'penguin', 'ghost'],
  css: ({ p }) => `${colsCss}
    padding-top: 3.5rem;
    .wk-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2.5rem; padding: 0 clamp(1.25rem, 6vw, 5.5rem); }
    .wk-top p { max-width: 30ch; font-size: 1.35rem; font-weight: 500; line-height: 1.4; }
    .wk-bench { display: flex; align-items: end; justify-content: space-around; margin: 2.5rem 0 0; padding: 0 9vw; }
    .wk-bench div { width: clamp(3.5rem, 11vw, 10rem); margin-bottom: -0.35rem; }
    @media (hover: hover) { .wk-bench svg { transition: transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1); } .wk-bench div:hover svg { transform: translateY(-14px); } }
    .wk-word { display: grid; place-items: center; height: 17.5vw; overflow: hidden; background: var(--accent); color: ${on(p.accent)}; font: 400 24.5vw/0.8 'Bagel Fat One', sans-serif; letter-spacing: -0.03em; white-space: nowrap; }
    .wk-word span { translate: 0 0.03em; }`,
  html: ({ art }) => `
    <footer class="wk-footer-sit">
      <div class="wk-top">
        <p>Tools for people who would rather be making things.</p>
        <nav class="wk-cols" aria-label="Footer">
          ${cols([['Product', 'Boards', 'Timelines', 'Pricing'], ['Learn', 'Guides', 'Templates', 'Status'], ['Company', 'Jobs', 'Contact', 'Legal']])}
        </nav>
      </div>
      <div class="wk-bench" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<div>${art(i)}</div>`).join('')}</div>
      <div class="wk-word" aria-hidden="true"><span>makers</span></div>
    </footer>`,
});
