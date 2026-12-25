// The pages that visitors from search land on. They are finished HTML (scripts/pages/site.ts): this adds the live preview and the copy buttons.
import './visits.ts';
import './style.css';
import './page.css';
import { copy } from './ui.ts';

const shot = document.querySelector<HTMLElement>('.shot[data-live]');
/** The picture gives way to the real thing, laid out exactly as it was when the picture was taken. A phone keeps the picture and opens the preview on its own. */
function live(box: HTMLElement) {
  const [width, height] = box.dataset.size!.split('x').map(Number);
  const f = Object.assign(document.createElement('iframe'), { src: box.dataset.live!, title: `${box.dataset.name}, live`, width: String(width), height: String(height) });
  const fit = () => (f.style.scale = String(box.clientWidth / width));
  new ResizeObserver(fit).observe(box);
  f.addEventListener('load', () => setTimeout(() => f.toggleAttribute('data-ready', true), 300));
  box.append(f);
}
if (shot && matchMedia('(min-width: 56rem)').matches) {
  const start = () => setTimeout(() => live(shot), 200);
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
}

for (const box of document.querySelectorAll<HTMLElement>('.codes')) {
  const tabs = [...box.querySelectorAll<HTMLButtonElement>('[data-format]')];
  const parts = [...box.querySelectorAll<HTMLElement>('[data-part]')];
  const now = () => tabs.find((t) => t.getAttribute('aria-pressed') === 'true')!;
  for (const tab of tabs) tab.addEventListener('click', () => {
    for (const t of tabs) t.setAttribute('aria-pressed', String(t === tab));
    for (const p of parts) p.hidden = p.dataset.part !== tab.dataset.format;
  });
  const button = box.querySelector<HTMLButtonElement>('[data-copy]')!;
  const files = new Map<string, Promise<string>>();
  const file = (url: string) => {
    if (!files.has(url)) files.set(url, fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status))))));
    return files.get(url)!;
  };
  // fetched when someone shows interest, so that the click itself can copy
  for (const type of ['pointerenter', 'focus']) button.addEventListener(type, () => file(now().dataset.file!).catch(() => files.clear()));
  button.addEventListener('click', async () => {
    const { file: url, format } = now().dataset;
    const text = await file(url!).catch(() => null);
    if (text === null) return void location.assign(url!); // the file itself is the next best thing
    await copy(text, `Copied as ${format}`);
  });
}
