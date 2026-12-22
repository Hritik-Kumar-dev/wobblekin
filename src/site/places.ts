import type { DrawOptions, StyleId } from '../lib/index.ts';
import { build, isWide } from '../sections/index.ts';
import type { Built } from '../sections/index.ts';
import { fill, frame } from './frame.ts';

/** Where a drawing goes on a website. A wide scene and a single character get their own section where it matters. */
interface Place {
  label: string;
  hint: string;
  path: string;
  one: string;
  wide?: string;
  /** What the rest of the page looks like around it, and which part of the page to show. */
  around?: 'below' | 'both' | 'above' | 'app' | 'corner';
}
const places = {
  hero: { label: 'Hero', hint: 'The first thing people see. Use your largest drawing here, beside or under the headline.', path: '', one: 'hero-simple', wide: 'hero-horizon', around: 'below' },
  section: { label: 'Section', hint: 'Beside a block of text halfway down the page, to explain one idea.', path: '', one: 'feature-spot', wide: 'band-wide', around: 'both' },
  banner: { label: 'Banner', hint: 'A strip that asks for one thing, such as starting a trial.', path: '', one: 'cta-spot', around: 'both' },
  footer: { label: 'Footer', hint: 'The end of every page. A wide scene fills the full width under your links.', path: '', one: 'footer-spot', wide: 'footer-horizon', around: 'above' },
  missing: { label: 'Page not found', hint: 'Turns a broken link into a softer landing.', path: '/404', one: 'page-missing' },
  signup: { label: 'Sign-up', hint: 'Beside a form, on login, sign-up and checkout pages.', path: '/sign-up', one: 'sign-up-spot' },
  empty: { label: 'Empty screen', hint: 'Inside an app, when a list has nothing in it yet.', path: '/tasks', one: 'empty-state', around: 'app' },
  launch: { label: 'Coming soon', hint: 'A page on its own that collects emails before you launch.', path: '/launch', one: 'cta-horizon' },
  notice: { label: 'Notice', hint: 'A small card in the corner, for cookies, updates and messages.', path: '', one: 'notice-spot', around: 'corner' },
} satisfies Record<string, Place>;
export type PlaceId = keyof typeof places;
export const PLACES = (Object.keys(places) as PlaceId[]).map((id) => ({ id, ...(places[id] as Place) }));

export const sectionFor = (place: PlaceId, id: string) => {
  const { one, wide }: Place = places[place];
  return isWide(id) ? wide ?? one : one;
};
export const builtFor = (place: PlaceId, id: string, style: StyleId, art: DrawOptions = {}): Built => build(sectionFor(place, id), { cast: [id], style, art });

const bar = (w: string, h = '1.25rem') => `<i style="width:${w};height:${h}"></i>`;
const text = `<div class="page-text">${bar('46%', '3rem')}${bar('70%')}${bar('62%')}</div>`;
const cards = `<div class="page-cards">${'<i style="height:15rem"></i>'.repeat(3)}</div>`;
const inPage = (html: string, around: Place['around']) => {
  if (around === 'below') return html + cards;
  if (around === 'above') return cards + text + html;
  if (around === 'both') return text + html + cards;
  if (around === 'corner') return text + cards + text + cards + `<div class="page-corner">${html}</div>`;
  if (around === 'app') return `<div class="page-app"><div>${bar('60%', '2rem')}${bar('85%')}${bar('70%')}${bar('78%')}${bar('64%')}</div>${html}</div>`;
  return html;
};
const pageCss = `
.page-text, .page-cards { display: grid; gap: 1.1rem; padding: 3rem max(1.25rem, 6vw); }
.page-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.5rem; }
.page-corner { position: fixed; right: 0.75rem; bottom: 0.75rem; }
.page-app { display: grid; grid-template-columns: 17rem minmax(0, 1fr); min-height: 100vh; }
.page-app > div:first-child { display: grid; align-content: start; gap: 1.4rem; padding: 2.5rem 1.75rem; border-right: 1px solid #e6e4ea; }
@media (max-width: 48rem) { .page-app { grid-template-columns: minmax(0, 1fr); } .page-app > div:first-child { display: none; } .page-corner { left: 0; right: 0; } }`;

export interface Mock { el: HTMLElement; show(place: PlaceId, id: string, style: StyleId, art?: DrawOptions): void }
/** A small browser window with a live page in it. */
export function mock(): Mock {
  const el = document.createElement('div');
  el.className = 'mock';
  el.innerHTML = '<div class="mock-bar"></div><div class="mock-view"></div>';
  const view = el.lastElementChild as HTMLElement;
  let live: HTMLIFrameElement | null = null;
  let now: { css: string; html: string; around: Place['around'] } = { css: '', html: '', around: undefined };
  const fit = () => {
    if (!live) return;
    const phone = view.clientWidth < 520;
    view.style.setProperty('--shape', phone ? '390 / 620' : '1440 / 900');
    const width = phone ? 390 : 1440;
    live.width = String(width);
    live.height = String(phone ? 620 : 900);
    live.style.scale = String(view.clientWidth / width);
    aim();
  };
  /** Show the part of the page where the section is. */
  const aim = () => {
    const win = live?.contentWindow;
    const doc = live?.contentDocument;
    const section = doc?.querySelector<HTMLElement>('[class^="wk-"]');
    if (!win || !doc || !section) return;
    const { offsetTop: top, offsetHeight: tall } = section;
    win.scrollTo(0, now.around === 'above' ? 1e6 : now.around === 'both' ? top - Math.max(0, (win.innerHeight - tall) / 2) : 0);
  };
  new ResizeObserver(fit).observe(view);
  return {
    el,
    show(place, id, style, art) {
      const { css, html } = builtFor(place, id, style, art);
      const { around, path }: Place = places[place];
      now = { css: css + pageCss, html: inPage(html, around), around };
      el.firstElementChild!.textContent = `yoursite.com${path}`;
      if (live?.contentDocument?.getElementById('css')) {
        fill(live, now.css, now.html);
        aim();
      } else if (!live) {
        live = frame({ title: 'The drawing on a page', css: '', html: '', width: 1440 }, (f) => {
          fill(f, now.css, now.html);
          fit();
          f.dataset.ready = '';
          f.contentDocument!.fonts.ready.then(aim);
        });
        live.inert = true;
        view.append(live);
      }
    },
  };
}
