import { characters } from '../lib/index.ts';
import { sections } from '../sections/index.ts';
import { CREATURES } from './creatures.ts';
import { art } from './life.ts';
import { tint } from './tints.ts';
import { $ } from './ui.ts';

// Search every drawing and section from any page: Ctrl K, or the button in the header.

interface Hit { name: string; kind: string; href: string; ground: string; who?: string; img?: string; text: string }
const all: Hit[] = [
  ...CREATURES.map(([id, name, tags]) => ({ name, kind: '3D creatures', href: `creatures.html#${id}`, ground: '#14121a', img: `creatures/${id}-small.webp`, text: `${name} ${tags} 3d creature animal interactive`.toLowerCase() })),
  ...sections.map((s) => ({ name: s.name, kind: s.kind, href: `sections.html#${s.id}`, ground: s.fine ? `linear-gradient(${s.palette.bg} 30%, ${s.palette.soft} 75%, ${s.palette.accent})` : s.palette.bg, who: s.fine ? undefined : s.cast[0], text: `${s.name} ${s.kind} ${s.tags} section${s.fine ? ' premium' : ''}`.toLowerCase() })),
  ...characters.map((c) => ({ name: c.name, kind: c.group, href: `art.html#${c.id}`, ground: tint(c.group), who: c.id, text: [c.name, c.group, ...c.tags].join(' ').toLowerCase() })),
];
const FIRST = ['hero-summit', 'features-live', 'pricing-switch', 'footer-summit', 'fox', 'reader', 'lost-404', 'rocket'].map((id) => all.find((h) => h.href.endsWith(`#${id}`))!);
const thumbs = new Map<string, string>();
const thumb = (id?: string) => {
  if (!id) return '';
  if (!thumbs.has(id)) thumbs.set(id, art(id, { style: 'flat', motion: false }));
  return thumbs.get(id)!;
};
/** Names that start with the words come first, then names that hold them, then everything else that fits. */
function search(query: string): Hit[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return FIRST;
  const rank = (h: Hit) => (h.name.toLowerCase().startsWith(words[0]) ? 0 : h.name.toLowerCase().includes(words[0]) ? 1 : 2);
  return all.filter((h) => words.every((w) => h.text.includes(w))).sort((a, b) => rank(a) - rank(b)).slice(0, 40);
}

export function startFind() {
  const dialog = document.createElement('dialog');
  dialog.className = 'find';
  dialog.setAttribute('aria-label', 'Search components');
  dialog.innerHTML = `<label class="search"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" /><path d="M13 13l5 5" /></svg><span class="sr">Search drawings and sections</span><input type="search" role="combobox" aria-expanded="true" aria-controls="find-list" aria-autocomplete="list" placeholder="Try “pricing”, “sleepy” or “rocket”" autocomplete="off" /></label><div id="find-list" role="listbox" aria-label="Results"></div><p role="status"></p>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input')!;
  const list = dialog.querySelector<HTMLElement>('#find-list')!;
  const note = dialog.querySelector('p')!;
  let at = 0;
  const mark = (n: number) => {
    const rows = [...list.children];
    at = rows.length ? (n + rows.length) % rows.length : 0;
    rows.forEach((r, i) => r.setAttribute('aria-selected', String(i === at)));
    rows[at]?.scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', rows[at]?.id ?? '');
  };
  const show = () => {
    const hits = search(input.value);
    list.innerHTML = hits.map((h, i) => `<a role="option" id="hit-${i}" tabindex="-1" href="${h.href}"><span style="background:${h.ground}">${h.img ? `<img src="${h.img}" alt="">` : thumb(h.who)}</span><b>${h.name}</b><i>${h.kind}</i></a>`).join('');
    list.scrollTop = 0;
    note.textContent = hits.length ? '' : 'Nothing matches that. Try one simple word.';
    mark(0);
  };
  const open = () => {
    if (dialog.open || document.querySelector('dialog[open]')) return;
    input.value = '';
    dialog.showModal();
    show();
    input.focus();
  };
  input.addEventListener('input', show);
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') mark(at + (e.key === 'ArrowDown' ? 1 : -1));
    else if (e.key === 'Enter') (list.children[at] as HTMLElement | undefined)?.click();
    else return;
    e.preventDefault();
  });
  dialog.addEventListener('click', (e) => {
    // links on this same page only change the hash, so the box has to close itself
    if (e.target === dialog || (e.target as Element).closest('a')) dialog.close();
  });
  $('find-open').addEventListener('click', open);
  addEventListener('keydown', (e) => {
    const typing = (e.target as Element).closest?.('input, textarea, select, pre');
    if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
      e.preventDefault();
      open();
    }
  });
}
