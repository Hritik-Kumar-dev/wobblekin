import { add } from '../kit.ts';
import { bar, base, button, grain, icon, mark, mix, on } from './parts.ts';
import type { IconName } from './parts.ts';
import { hour, land, landAfter, landCss, landMoves, under } from './land.ts';
import { light } from '../../lib/color.ts';

/* ── Prices that roll over when you switch to yearly ── */

type Plan = [name: string, about: string, monthly: string, yearly: string, act: string, gives: string[]];
const PLANS: Plan[] = [
  ['Solo', 'For one person getting organised', '9', '7', 'Start with Solo', ['3 active plans', '10 GB of files', 'Calendar sync', 'Help by email']],
  ['Team', 'For groups who hand work to each other', '24', '19', 'Try Team for 14 days', ['Unlimited plans', '200 GB of files', 'Dates that move together', 'Guest access', 'Replies within a day']],
  ['Company', 'For many teams and a careful IT desk', '48', '39', 'Talk to us', ['Everything in Team', 'Single sign-on', 'Audit log, kept two years', 'Your own data region', 'A named contact']],
];
const roll = (monthly: string, yearly: string) => {
  const [a, b] = [monthly.padStart(2), yearly.padStart(2)];
  return `<span class="wk-roll" aria-hidden="true">${[0, 1].map((i) => `<i style="--i:${i}"><u>${a[i].trim()}</u><u>${b[i].trim()}</u></i>`).join('')}</span><span class="wk-seen wk-m">${monthly} dollars</span><span class="wk-seen wk-y">${yearly} dollars</span>`;
};
add({
  id: 'pricing-switch', kind: 'Pricing and questions', fine: true, name: 'Pricing with a yearly switch', tags: 'plans price toggle monthly yearly saas clean', height: 940, body: 'geist', fonts: [],
  palette: { bg: '#f5f6f7', ink: '#121417', accent: '#1c6b4f', soft: '#ffffff' },
  css: ({ p }) => `${base(p)}${button('var(--ink)', 'var(--bg)')}
    padding: 6.5rem var(--side);
    .wk-head { display: grid; justify-items: center; gap: 2rem; margin-bottom: 3rem; text-align: center; }
    h2 { max-width: 16ch; font-size: clamp(2.5rem, 4.9vw, 4.25rem); }
    .wk-switch { position: relative; display: grid; grid-template-columns: 1fr 1fr; padding: 4px; border-radius: 13px; background: color-mix(in oklab, var(--ink) 8%, transparent); font-size: 0.9375rem; font-weight: 550; }
    .wk-switch::before { content: ''; position: absolute; inset: 4px 50% 4px 4px; border-radius: 10px; background: var(--soft); box-shadow: 0 1px 3px rgb(0 0 0 / 0.16); transition: transform 420ms var(--out); }
    &:has(#wk-yearly:checked) .wk-switch::before { transform: translateX(100%); }
    .wk-switch input { position: absolute; opacity: 0; }
    .wk-switch label { position: relative; display: flex; align-items: center; justify-content: center; gap: 0.5rem; min-height: 2.5rem; padding: 0 1.25rem; border-radius: 10px; cursor: pointer; }
    .wk-switch small { color: color-mix(in oklab, var(--accent) 88%, var(--ink)); font-size: 0.8125rem; }
    .wk-switch label:has(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }
    .wk-plans { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: center; }
    .wk-plan { display: grid; grid-template-rows: auto auto auto 1fr; gap: 1.6rem; height: 29.5rem; padding: 2rem; background: var(--soft); color: ${on(p.soft, '#121417')}; box-shadow: 0 0 0 1px color-mix(in oklab, var(--ink) 9%, transparent); }
    .wk-plan:first-child { border-radius: 24px 0 0 24px; } .wk-plan:last-child { border-radius: 0 24px 24px 0; }
    .wk-plan:nth-child(2) { position: relative; z-index: 1; height: 32.5rem; padding-block: 2.5rem; border-radius: 26px; background: ${light(p.ink) < 0.5 ? 'var(--ink)' : 'var(--accent)'}; color: ${light(p.ink) < 0.5 ? 'var(--bg)' : on(p.accent)}; box-shadow: 0 40px 70px -30px rgb(0 0 0 / 0.5); }
    .wk-plan h3 { font-size: 1.375rem; font-weight: 550; letter-spacing: -0.03em; }
    .wk-plan h3 small { display: block; margin-top: 0.3rem; font-size: 0.9375rem; font-weight: 400; letter-spacing: -0.008em; opacity: 0.7; }
    .wk-price { display: flex; align-items: flex-start; font-size: 4.25rem; font-weight: 500; line-height: 1; letter-spacing: -0.05em; font-variant-numeric: tabular-nums; }
    .wk-price sup { margin: 0.35rem 0.15rem 0 0; font-size: 1.5rem; line-height: 1; letter-spacing: 0; vertical-align: 0; opacity: 0.6; }
    .wk-price small { align-self: end; margin: 0 0 0.5rem 0.6rem; font-size: 0.875rem; font-weight: 400; line-height: 1.35; letter-spacing: 0; opacity: 0.7; }
    .wk-roll { display: flex; height: 1em; overflow: hidden; }
    .wk-roll i { display: grid; height: 2em; font-style: normal; transition: transform 640ms calc(var(--i) * 50ms) cubic-bezier(0.3, 1.2, 0.4, 1); }
    .wk-roll u { height: 1em; text-decoration: none; }
    &:has(#wk-yearly:checked) .wk-roll i { transform: translateY(-50%); }
    &:has(#wk-yearly:checked) .wk-m, &:not(:has(#wk-yearly:checked)) .wk-y { display: none; }
    .wk-plan .wk-btn { background: color-mix(in oklab, currentColor 9%, transparent); color: inherit; box-shadow: none; }
    .wk-plan:nth-child(2) .wk-btn { background: ${light(p.ink) < 0.5 ? 'var(--bg)' : 'var(--ink)'}; color: ${light(p.ink) < 0.5 ? 'var(--ink)' : 'var(--bg)'}; }
    .wk-plan ul { display: grid; align-content: start; gap: 0.75rem; font-size: 0.9375rem; }
    .wk-plan li { display: flex; align-items: center; gap: 0.6rem; }
    .wk-plan li svg { flex: none; width: 1.05rem; opacity: 0.6; }
    @media (max-width: 60rem) { padding-block: 4rem; .wk-plans { grid-template-columns: minmax(0, 28rem); justify-content: center; gap: 0.75rem; } .wk-plan.wk-plan { height: auto; padding: 1.75rem; border-radius: 24px; } }`,
  html: () => `
    <section class="wk-pricing-switch">
      <div class="wk-head">
        <h2>Pay for the people who plan</h2>
        <div class="wk-switch" role="radiogroup" aria-label="Billing"><label><input type="radio" name="wk-billing" id="wk-monthly" checked>Monthly</label><label><input type="radio" name="wk-billing" id="wk-yearly">Yearly <small>Save 20%</small></label></div>
      </div>
      <div class="wk-plans">
        ${PLANS.map(([name, about, monthly, yearly, act, gives]) => `<article class="wk-plan">
          <h3>${name}<small>${about}</small></h3>
          <p class="wk-price"><sup>$</sup>${roll(monthly, yearly)}<small>per person<br>each month</small></p>
          <a class="wk-btn" href="#">${act}</a>
          <ul>${gives.map((g) => `<li>${icon('check')}${g}</li>`).join('')}</ul>
        </article>`).join('\n        ')}
      </div>
    </section>`,
});

/* ── What customers say, with their portraits drawn ── */

const SAID: [name: string, role: string, words: string][] = [
  ['Hana Rahimi', 'Head of operations, Tidewater Clinics', 'We stopped chasing each other for dates. The plan is right on Monday, and it is still right on Friday.'],
  ['Robin Achterberg', 'Workshop lead, Oak and Anvil', 'I had a drawer of notebooks for this. My apprentice set it up over lunch, and the drawer has been empty since.'],
  ['Teo Marchetti', 'Flight planning, Lowland Air', 'It told us about the clash nine days early. That is one call to a supplier, not a weekend for forty people.'],
];
add({
  id: 'quotes-portrait', kind: 'Customers', fine: true, name: 'Customer quotes with portraits', tags: 'testimonial review quote customer portrait serif editorial', height: 800, body: 'geist', fonts: ['news'], cast: ['greeter', 'reader', 'stargazer'], style: 'line',
  palette: { bg: '#3b0f1c', ink: '#fdeee6', accent: '#f29a78', soft: '#5a1a2b' },
  css: ({ p }) => `${base(p, true)}
    padding: 5rem var(--side);
    > input { position: absolute; opacity: 0; pointer-events: none; }
    .wk-frame { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 2rem clamp(2rem, 7vw, 7rem); align-items: stretch; min-height: 38rem; }
    .wk-words { display: grid; align-items: center; }
    blockquote { grid-area: 1 / 1; display: grid; gap: 2rem; margin: 0; visibility: hidden; opacity: 0; transform: translateY(1rem); transition: opacity 240ms, transform 620ms var(--out), visibility 0s 240ms; }
    blockquote p { max-width: 18ch; font: 400 clamp(2.1rem, 4.1vw, 3.6rem)/1.08 Newsreader, Georgia, serif; letter-spacing: -0.028em; text-wrap: pretty; hanging-punctuation: first; }
    blockquote footer { display: grid; font-weight: 550; } blockquote footer span { color: var(--quiet); font-weight: 400; }
    .wk-panel { position: relative; overflow: hidden; display: grid; border-radius: 28px; background: var(--soft); }
    .wk-panel::after { content: ''; position: absolute; inset: 0; ${grain(0.3)} }
    .wk-panel > div { grid-area: 1 / 1; align-self: end; display: grid; justify-items: center; height: 100%; align-content: end; visibility: hidden; opacity: 0; transform: translateY(3rem); transition: opacity 260ms, transform 760ms var(--out), visibility 0s 260ms; }
    .wk-panel svg { width: auto; max-width: 118%; height: 33rem; margin-bottom: -1.5rem; }
    ${[1, 2, 3].map((i) => `#wk-said-${i}:checked ~ .wk-frame blockquote:nth-child(${i}), #wk-said-${i}:checked ~ .wk-frame .wk-panel > div:nth-child(${i})`).join(', ')} { visibility: visible; opacity: 1; transform: none; transition-delay: 80ms, 80ms, 0s; }
    .wk-picks { grid-column: 1; display: flex; flex-wrap: wrap; gap: 0.35rem; margin-left: -1rem; }
    .wk-frame .wk-picks { align-self: end; }
    .wk-picks label { padding: 0.55rem 1rem; border-radius: 99px; color: var(--quiet); font-size: 0.9375rem; font-weight: 500; cursor: pointer; transition: background-color 200ms, color 200ms; }
    @media (hover: hover) { .wk-picks label:hover { color: var(--ink); } }
    ${[1, 2, 3].map((i) => `#wk-said-${i}:checked ~ .wk-frame .wk-picks label:nth-child(${i})`).join(', ')} { background: color-mix(in oklab, var(--ink) 13%, transparent); color: var(--ink); }
    ${[1, 2, 3].map((i) => `#wk-said-${i}:focus-visible ~ .wk-frame .wk-picks label:nth-child(${i})`).join(', ')} { outline: 2px solid var(--accent); outline-offset: 2px; }
    .wk-panel { grid-area: 1 / 2 / span 2; }
    @media (max-width: 56rem) { padding-block: 4rem; .wk-frame { grid-template-columns: minmax(0, 1fr); min-height: 0; } .wk-panel { grid-area: auto; order: -1; } .wk-panel svg { height: 20rem; } }`,
  html: ({ p, art }) => `
    <section class="wk-quotes-portrait">
      <h2 class="wk-seen">What customers say</h2>
      ${SAID.map(([name], i) => `<input type="radio" name="wk-said" id="wk-said-${i + 1}" aria-label="${name}"${i ? '' : ' checked'}>`).join('')}
      <div class="wk-frame">
        <div class="wk-words">${SAID.map(([name, role, words]) => `<blockquote><p>${words}</p><footer>${name}<span>${role}</span></footer></blockquote>`).join('')}</div>
        <div class="wk-picks">${SAID.map(([name], i) => `<label for="wk-said-${i + 1}">${name}</label>`).join('')}</div>
        <div class="wk-panel" aria-hidden="true">${SAID.map((_, i) => `<div>${art(i, { ink: p.ink })}</div>`).join('')}</div>
      </div>
    </section>`,
});

/* ── Questions ── */

const ASKED: [question: string, answer: string][] = [
  ['Can we bring our old plans with us?', 'Yes. Drop in a spreadsheet or a calendar file and we match the columns for you. Most teams are moved over in under an hour.'],
  ['What happens when a date slips?', 'Everything that depends on it moves by the same amount, and the people involved get one message. You can undo it in one click.'],
  ['Who can see our work?', 'Only the people you invite. Guests see the plans you share with them and nothing else.'],
  ['Where is our data kept?', 'In the region you choose when you sign up. On the Company plan you can move it later.'],
  ['Can we leave?', 'Any day. Export every plan as a spreadsheet, and we delete the rest within 30 days.'],
];
add({
  id: 'faq-plain', kind: 'Pricing and questions', fine: true, name: 'Questions in two columns', tags: 'faq accordion help support clean', height: 760, body: 'geist', fonts: [],
  palette: { bg: '#ffffff', ink: '#14171a', accent: '#d2541f', soft: '#f3f4f5' },
  css: ({ p }) => `${base(p)}${button('var(--ink)', 'var(--bg)')}
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); align-items: start; gap: 3rem clamp(2rem, 7vw, 7rem); padding: 6.5rem var(--side);
    .wk-ask { position: sticky; top: 3rem; display: grid; justify-items: start; gap: 1.5rem; }
    h2 { font-size: clamp(2.5rem, 4.9vw, 4.25rem); }
    .wk-ask p { max-width: 30ch; color: var(--quiet); font-size: 1.0625rem; }
    details { interpolate-size: allow-keywords; border-top: 1px solid var(--line); }
    details:last-child { border-bottom: 1px solid var(--line); }
    details::details-content { height: 0; overflow: clip; opacity: 0; transition: height 460ms var(--out), opacity 300ms, content-visibility 460ms allow-discrete; }
    details[open]::details-content { height: auto; opacity: 1; }
    summary { display: grid; grid-template-columns: 1fr 1.25rem; align-items: center; gap: 1rem; padding: 1.4rem 0; font-size: 1.1875rem; font-weight: 500; letter-spacing: -0.02em; list-style: none; cursor: pointer; transition: color 160ms; }
    summary::-webkit-details-marker { display: none; }
    summary svg { width: 1.25rem; opacity: 0.55; transition: rotate 420ms var(--out), color 200ms, opacity 200ms; }
    details[open] summary svg { rotate: 135deg; color: var(--accent); opacity: 1; }
    @media (hover: hover) { summary:hover svg { opacity: 1; color: var(--accent); } }
    details p { max-width: 56ch; padding: 0 2.5rem 1.6rem 0; color: var(--quiet); font-size: 1.0625rem; line-height: 1.55; }
    @media (max-width: 56rem) { grid-template-columns: minmax(0, 1fr); padding-block: 4rem; .wk-ask { position: static; } }`,
  html: () => `
    <section class="wk-faq-plain">
      <div class="wk-ask"><h2>Before you ask</h2><p>If yours is not here, write to us. A person answers, usually the same day.</p><a class="wk-btn wk-soft" href="#">Write to us ${icon('arrow')}</a></div>
      <div>${ASKED.map(([q, a], i) => `<details name="wk-asked"${i === 1 ? ' open' : ''}><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div>
    </section>`,
});

/* ── Night over the same mountains ── */

add({
  id: 'cta-summit', kind: 'Calls to action', fine: true, name: 'Call to action at night', tags: 'email signup newsletter landscape stars moon scenery centered dark', height: 720, body: 'geist', fonts: ['news'],
  palette: { bg: '#081722', ink: '#ffffff', accent: '#e9d9b6', soft: '#2f6a74' },
  css: ({ p }) => `${base(p, true)}${button('var(--ink)', 'var(--bg)')}${landCss}${landMoves('arrive')}
    display: grid; grid-template-columns: minmax(0, 1fr); place-items: start center; height: 45rem; padding: 7.5rem 1.25rem 0; text-align: center;
    &::after { content: ''; position: absolute; inset: 0; ${grain(0.3)} }
    .wk-stars { animation: wk-dim 5s ease-in-out infinite alternate; }
    form { position: relative; z-index: 2; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 1.4rem; width: 100%; }
    h2 { max-width: 13ch; font-size: clamp(3rem, 6.6vw, 6rem); }
    form > p { max-width: 40ch; text-wrap: balance; font-size: 1.1875rem; opacity: 0.88; }
    .wk-field { display: flex; width: min(27rem, 100%); margin-top: 0.5rem; padding: 0.35rem; border-radius: 16px; background: color-mix(in oklab, var(--ink) 13%, transparent); backdrop-filter: blur(18px) saturate(1.3); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 22%, transparent); }
    .wk-field:focus-within { box-shadow: inset 0 0 0 1.5px var(--ink); }
    input { flex: 1; min-width: 0; padding: 0 0.9rem; border: 0; outline: 0; background: none; font-size: 1rem; }
    input::placeholder { color: inherit; opacity: 0.74; }
    @media (max-width: 48rem) { height: 38rem; padding-top: 5rem; }`,
  after: `${landAfter}\n@keyframes wk-dim { to { opacity: 0.35; } }`,
  html: ({ p }) => `
    <section class="wk-cta-summit">
      ${land({ id: 'wk-night', ...hour(p, '#010507'), horizon: 0.72, disc: [1180, 0.24, 30], stars: 120, seed: 'plover', ridges: 5 })}
      <form action="#">
        <h2>Start before Monday does</h2>
        <p>Set up your first plan tonight. It takes about ten minutes, and nobody needs a card.</p>
        <div class="wk-field"><label class="wk-seen" for="wk-night-mail">Work email</label><input id="wk-night-mail" type="email" placeholder="Work email" autocomplete="email" required><button class="wk-btn" type="submit">Get started</button></div>
      </form>
    </section>`,
});

/* ── A name that sets behind the hills ── */

const END: [title: string, links: string[]][] = [
  ['Product', ['Timeline', 'Reports', 'Guest access', 'Pricing']], ['Company', ['About', 'Careers', 'Press']], ['Help', ['Guides', 'Service status', 'Contact']],
];
add({
  id: 'footer-summit', kind: 'Footers', fine: true, name: 'Footer with a name behind the hills', tags: 'wordmark big type sunset landscape scenery dark links', height: 860, body: 'geist', fonts: ['news'],
  palette: { bg: '#2a1019', ink: '#fff3ea', accent: '#ffb585', soft: '#a04552' },
  css: ({ p }) => `${base(p)}${landCss}
    height: 53.75rem;
    &::after { content: ''; position: absolute; inset: 0; ${grain(0.34)} }
    .wk-word { font: 500 clamp(90px, 28.5vw, 355px) Geist, system-ui, sans-serif; letter-spacing: -0.065em; animation: wk-settle 2400ms cubic-bezier(0.16, 1, 0.3, 1) backwards; --from: 190px; }
${landMoves('arrive', '.wk-word').replace(/^\n/, '')}
    .wk-ends { position: relative; z-index: 2; display: grid; grid-template-columns: minmax(0, 1fr) repeat(3, auto); gap: 2.5rem clamp(2.5rem, 6vw, 6rem); padding: 5rem var(--side) 0; font-size: 0.9375rem; }
    .wk-ends > p { display: grid; align-content: start; justify-items: start; gap: 1rem; max-width: 24ch; font-size: 1.25rem; font-weight: 500; line-height: 1.3; letter-spacing: -0.025em; }
    .wk-ends > p svg { width: 2rem; }
    .wk-ends nav { display: grid; align-content: start; gap: 0.7rem; }
    .wk-ends b { font-weight: 550; }
    .wk-ends nav a { width: fit-content; opacity: 0.78; background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; transition: background-size 320ms var(--out), opacity 160ms; }
    .wk-ends nav a:hover { opacity: 1; background-size: 100% 1px; }
    .wk-last { position: absolute; z-index: 2; inset: auto var(--side) 1.75rem; display: flex; justify-content: space-between; gap: 1rem; font-size: 0.875rem; color: #fff; opacity: 0.86; }
    @media (max-width: 56rem) { .wk-ends { grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 2.5rem 1rem; padding-top: 3.5rem; } .wk-ends > p { grid-column: 1 / -1; } }
    @media (max-width: 48rem) { height: 48rem; .wk-ends nav a { padding: 0.3rem 0; } }`,
  after: landAfter,
  html: ({ p }) => `
    <footer class="wk-footer-summit">
      ${land({ id: 'wk-dusk', ...hour(p, '#080204', 0.55), horizon: 0.68, disc: null, seed: 'heron', ridges: 5,
        behind: `
          <text class="wk-word" x="800" y="770" text-anchor="middle" fill="${light(p.bg) < 0.5 ? mix(p.accent, '#ffffff', 0.62) : '#ffffff'}">meridian</text>` })}
      <div class="wk-ends">
        <p>${mark('summit')}Plans that keep up with the people making them.</p>
        ${END.map(([title, links]) => `<nav aria-label="${title}"><b>${title}</b>${links.map((l) => `<a href="#">${l}</a>`).join('')}</nav>`).join('')}
      </div>
      <div class="wk-last"><span>© 2026 Meridian</span><span>Made in Trondheim</span></div>
    </footer>`,
});

/* ── Sign in beside a window ── */

add({
  id: 'signin-summit', kind: 'App screens', fine: true, name: 'Sign-in beside a landscape', tags: 'login form account passkey split landscape scenery calm', height: 860, body: 'geist', fonts: ['news'],
  palette: { bg: '#ffffff', ink: '#111715', accent: '#1d4a43', soft: '#cfe3d6' },
  css: ({ p }) => `${base(p)}${button('var(--ink)', 'var(--bg)')}${landCss}
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); min-height: 53.75rem; padding: 0.75rem;
    .wk-form { display: grid; grid-template-rows: auto 1fr auto; padding: 1.5rem clamp(1rem, 4vw, 3rem); }
    .wk-brand { display: flex; align-items: center; gap: 0.55rem; font-size: 1.0625rem; font-weight: 600; letter-spacing: -0.025em; } .wk-brand svg { width: 1.375rem; }
    form { align-self: center; justify-self: center; display: grid; gap: 0.9rem; width: min(22.5rem, 100%); }
    h1 { margin-bottom: 0.35rem; font-size: 2.5rem; }
    form > p { margin-bottom: 0.9rem; color: var(--quiet); }
    form label { display: grid; gap: 0.4rem; font-size: 0.875rem; font-weight: 550; }
    form input { height: 2.875rem; padding: 0 0.9rem; border: 0; border-radius: 11px; background: color-mix(in oklab, var(--ink) 4.5%, transparent); font-size: 1rem; font-weight: 400; box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 14%, transparent); transition: box-shadow 160ms, background-color 160ms; }
    form input:focus-visible { outline: 0; background: var(--bg); box-shadow: inset 0 0 0 1.5px var(--accent), 0 0 0 4px color-mix(in oklab, var(--accent) 18%, transparent); }
    form .wk-btn { width: 100%; }
    .wk-or { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 0.9rem; color: var(--quiet); font-size: 0.875rem; } .wk-or::before, .wk-or::after { content: ''; height: 1px; background: var(--line); }
    form .wk-btn svg { width: 1.15rem; }
    .wk-new { color: var(--quiet); font-size: 0.9375rem; } .wk-new a { color: var(--ink); font-weight: 550; text-decoration: underline color-mix(in oklab, currentColor 35%, transparent); text-underline-offset: 4px; }
    .wk-view { position: relative; overflow: hidden; border-radius: 22px; color: #fff; }
    .wk-view::after { content: ''; position: absolute; inset: 0; ${grain(0.34)} }
    .wk-view p { position: relative; z-index: 1; max-width: 17ch; padding: 2.5rem; font: 400 clamp(1.9rem, 2.9vw, 2.75rem)/1.08 Newsreader, Georgia, serif; letter-spacing: -0.028em; }
    @media (max-width: 56rem) { grid-template: minmax(0, 1fr) 15rem / minmax(0, 1fr); min-height: 50rem; .wk-form { gap: 2.5rem; } .wk-view .wk-land { height: 150%; } .wk-view p { max-width: 16ch; padding: 1.25rem 1.5rem; } }`,
  after: landAfter,
  html: ({ p }) => `
    <section class="wk-signin-summit">
      <div class="wk-form">
        <a class="wk-brand" href="#">${mark('summit')}Meridian</a>
        <form action="#">
          <h1>Welcome back</h1>
          <p>Sign in to pick up where you left off.</p>
          <button class="wk-btn wk-soft" type="button">${icon('key')}Use a passkey</button>
          <div class="wk-or">or</div>
          <label>Work email<input type="email" autocomplete="email" required></label>
          <label>Password<input type="password" autocomplete="current-password" required></label>
          <button class="wk-btn" type="submit">Sign in</button>
        </form>
        <p class="wk-new">New here? <a href="#">Create an account</a></p>
      </div>
      <div class="wk-view">
        ${land({ id: 'wk-morning', ...(light(p.bg) < 0.5 ? hour(p, '#04100d') : { mid: mix(p.accent, p.soft, 0.74), glow: mix(p.soft, '#fff6e2', 0.6), dark: mix(p.accent, '#04100d', 0.66) }), sky: under(light(p.bg) < 0.5 ? mix(p.bg, p.soft, 0.6) : mix(p.accent, p.soft, 0.3)), horizon: 0.5, disc: [1050, 0.34, 40], seed: 'otter', ridges: 7 })}
        <p>The quiet hour before everyone else is up.</p>
      </div>
    </section>`,
});

/* ── A menu bar that opens ── */

const SHELF: [title: string, about: string, glyph: IconName][] = [
  ['Timeline', 'Dates that move together', 'time'], ['Reports', 'Friday, written for you', 'chart'], ['Inbox', 'Only what needs you', 'inbox'], ['Guests', 'Share one plan, not all', 'user'],
];
add({
  id: 'header-glass', kind: 'Headers', fine: true, spill: true, name: 'Glass menu bar that opens', tags: 'navigation nav mega menu dropdown floating blur glass', height: 560, body: 'geist', fonts: ['news'],
  palette: { bg: '#dfe9ea', ink: '#101a1d', accent: '#175c66', soft: '#ffffff' },
  css: ({ p }) => `${base(p)}${button('var(--ink)', 'var(--soft)')}${bar}${landCss}
    z-index: 10; padding: 1.25rem clamp(0.75rem, 4vw, 3rem);
    .wk-nav { justify-content: space-between; gap: 1rem; max-width: 72rem; height: 3.9rem; margin: 0 auto; padding: 0 0.55rem 0 1.25rem; border-radius: 20px; background: color-mix(in oklab, var(--soft) 74%, transparent); color: ${on(p.soft, '#101a1d')}; backdrop-filter: blur(22px) saturate(1.5); box-shadow: 0 0 0 1px color-mix(in oklab, var(--ink) 7%, transparent), inset 0 1px 0 rgb(255 255 255 / 0.6), 0 16px 40px -18px color-mix(in srgb, color-mix(in oklab, var(--accent) 35%, #000) 45%, transparent); }
    .wk-nav nav { flex: none; gap: 0.15rem; }
    .wk-nav nav > a, .wk-menu > button { display: flex; align-items: center; gap: 0.3rem; height: 2.4rem; padding: 0 0.85rem; border: 0; border-radius: 11px; background: none; font-weight: 500; opacity: 1; cursor: pointer; transition: background-color 160ms; }
    .wk-nav nav > a:hover, .wk-menu:hover > button, .wk-menu:focus-within > button { background: color-mix(in oklab, currentColor 8%, transparent); }
    .wk-menu > button svg { width: 0.95rem; opacity: 0.6; transition: rotate 300ms var(--out); }
    .wk-end { display: flex; align-items: center; gap: 1rem; } .wk-end .wk-btn { min-height: 2.75rem; border-radius: 13px; } .wk-end > a:first-child { font-weight: 500; }
    .wk-drop { position: absolute; left: 0; right: 0; white-space: normal; top: calc(100% + 0.6rem); display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 0.5rem; padding: 0.6rem; border-radius: 24px; background: color-mix(in oklab, var(--soft) 94%, transparent); backdrop-filter: blur(22px); box-shadow: 0 0 0 1px color-mix(in oklab, var(--ink) 7%, transparent), 0 40px 80px -30px color-mix(in srgb, color-mix(in oklab, var(--accent) 35%, #000) 45%, transparent); }
    .wk-drop::before { content: ''; position: absolute; inset: -0.75rem 0 auto; height: 0.75rem; }
    .wk-drop ul { display: grid; grid-template-columns: 1fr 1fr; gap: 0.25rem; }
    .wk-drop li a { display: grid; grid-template-columns: 2.75rem 1fr; align-content: center; column-gap: 0.9rem; height: 100%; min-height: 6.5rem; padding: 1rem; border-radius: 16px; font-weight: 550; transition: background-color 160ms; }
    .wk-drop li a:hover { background: color-mix(in oklab, currentColor 5%, transparent); }
    .wk-drop li i { grid-row: span 2; align-self: center; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 13px; background: color-mix(in oklab, var(--accent) 12%, transparent); color: ${light(p.soft) > 0.5 ? 'color-mix(in oklab, var(--accent) 85%, #000)' : 'var(--accent)'}; } .wk-drop li svg { width: 1.3rem; }
    .wk-drop small { font-size: 0.875rem; font-weight: 400; opacity: 0.68; }
    .wk-story { position: relative; overflow: hidden; min-height: 15rem; padding: 1.4rem; border-radius: 17px; color: #fff; font: 400 1.6rem/1.1 Newsreader, Georgia, serif; letter-spacing: -0.025em; }
    .wk-story .wk-land { transition: scale 900ms var(--out); } .wk-story .wk-land * { animation: none; } .wk-story:hover .wk-land { scale: 1.05; }
    .wk-story span { position: relative; display: block; max-width: 13ch; }
    .wk-menu .wk-drop { opacity: 0; visibility: hidden; transform: translateY(-0.6rem) scale(0.985); transform-origin: 40% 0; transition: opacity 180ms, transform 380ms var(--out), visibility 0s 200ms; }
    .wk-menu:hover .wk-drop, .wk-menu:focus-within .wk-drop, .wk-nav:not(:hover, :focus-within) .wk-open .wk-drop { opacity: 1; visibility: visible; transform: none; transition-delay: 0s; }
    .wk-menu:hover > button svg, .wk-menu:focus-within > button svg { rotate: 180deg; }
    @media (max-width: 56rem) { .wk-nav nav > a, .wk-end > a:first-child { display: none; } .wk-nav nav { display: flex; margin-left: auto; } .wk-drop, .wk-drop ul { grid-template-columns: minmax(0, 1fr); } .wk-drop li a { min-height: 4rem; padding: 0.6rem; } .wk-story { min-height: 9rem; } }`,
  html: ({ p }) => `
    <div class="wk-header-glass">
      <header class="wk-nav">
        <a class="wk-brand" href="#">${mark('summit')}Meridian</a>
        <nav aria-label="Main">
          <div class="wk-menu"><button type="button" aria-haspopup="true">Product ${icon('down')}</button>
            <div class="wk-drop">
              <ul>${SHELF.map(([title, about, glyph]) => `<li><a href="#"><i>${icon(glyph)}</i>${title}<small>${about}</small></a></li>`).join('')}</ul>
              <a class="wk-story" href="#">${land({ id: 'wk-menu', sky: under(mix(p.accent, '#04161a', 0.35)), mid: mix(p.accent, p.bg, 0.6), glow: '#ffdcb2', dark: mix(p.accent, '#02090b', 0.75), horizon: 0.56, disc: [1050, 0.42, 60], seed: 'finch', ridges: 5 })}<span>How a clinic planned its busiest week</span></a>
            </div>
          </div>
          <a href="#">Customers</a><a href="#">Pricing</a><a href="#">Guides</a>
        </nav>
        <div class="wk-end"><a href="#">Sign in</a><a class="wk-btn" href="#">Start free</a></div>
      </header>
    </div>`,
});
