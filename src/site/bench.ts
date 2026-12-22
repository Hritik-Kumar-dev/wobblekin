import { FORMATS } from '../lib/formats.ts';
import type { FormatId } from '../lib/formats.ts';
import { STYLES, characters, draw } from '../lib/index.ts';
import type { StyleId } from '../lib/index.ts';
import { build, sections, toHtml, toReact } from '../sections/index.ts';
import { htmlOf } from './card.ts';
import { paintCode, shorten } from './code.ts';
import { fill, frame } from './frame.ts';
import { art, nameOf } from './life.ts';
import { styleList } from './looks.ts';
import { tint } from './tints.ts';
import { $, button, choices, copy, press } from './ui.ts';

// The workbench at the top of the home page: choose a component, see it live, copy its code.

const SHOWN = {
  Sections: ['hero-stickers', 'pricing-sizes', 'features-bento', 'signin-peek', 'cta-letter', 'lost-404', 'footer-sea', 'hero-orbit'],
  Illustrations: ['fox', 'reader', 'rocket', 'octopus', 'castle'],
};
const FOR_SECTIONS = { html: ['HTML', toHtml], react: ['React', toReact] } as const;
type Width = '1440' | '390';
const now = { id: SHOWN.Sections[0], style: 'sticker' as StyleId, width: '1440' as Width, section: 'html' as keyof typeof FOR_SECTIONS, drawing: 'svg' as FormatId };
const sectionOf = (id: string) => sections.find((s) => s.id === id);

/** Who stands on the workbench, and how tall. They are drawn in the style on show. */
const CAST: [id: string, rem: number][] = [['chick', 4.8], ['giraffe', 14.5], ['robot', 9.4], ['monster', 10.6], ['fox', 9], ['penguin', 8]];

let live: HTMLIFrameElement | null = null;
const paper = document.createElement('div');

function fit() {
  const pane = $('bench-view');
  if (!live || !live.isConnected || !live.contentDocument?.body) return;
  const w = Number(now.width);
  live.width = String(w);
  live.height = '800';
  const h = Math.max(200, live.contentDocument.body.scrollHeight && live.contentDocument.body.getBoundingClientRect().height);
  live.height = String(h);
  const box = getComputedStyle(pane);
  const z = Math.min((pane.clientWidth - parseFloat(box.paddingLeft) * 2) / w, (pane.clientHeight - parseFloat(box.paddingTop) * 2) / h, 1);
  live.style.scale = String(z);
  paper.style.width = `${w * z}px`;
  paper.style.height = `${h * z}px`;
  live.dataset.ready = '';
}

/** Name of the format, and the whole code. */
function code(): [label: string, text: string] {
  if (sectionOf(now.id)) {
    const [label, make] = FOR_SECTIONS[now.section];
    return [label, make(build(now.id, { style: now.style }))];
  }
  return [FORMATS[now.drawing].label, FORMATS[now.drawing].make(draw(now.id, { style: now.style }), now.id)];
}
function showCode() {
  const [label, text] = code();
  $('bench-code').innerHTML = paintCode(shorten(text, !!sectionOf(now.id)));
  $('bench-code').scrollTop = 0;
  $('bench-copy').textContent = `Copy ${label}`;
  $('bench-size').textContent = `Paths are shortened here. The copy is complete, ${Math.max(1, Math.round(text.length / 1024))} KB.`;
}
function show() {
  const def = sectionOf(now.id);
  const group = characters.find((c) => c.id === now.id)?.group;
  $('bench-name').textContent = def?.name ?? nameOf(now.id);
  $('bench-kind').textContent = def?.kind ?? group!;
  $<HTMLAnchorElement>('bench-edit').href = def ? `sections.html#${now.id}` : `art.html?style=${now.style}#${now.id}`;
  $('bench-widths').hidden = !def;
  const hero = $('hero').style;
  hero.setProperty('--pick', def?.palette.bg ?? tint(group!));
  hero.setProperty('--much', def ? '30%' : '100%');
  const pane = $('bench-view');
  pane.classList.toggle('one', !def);
  if (def) {
    const out = build(def.id, { style: now.style });
    const html = htmlOf(def, out);
    if (live?.isConnected && live.contentDocument?.getElementById('css')) {
      fill(live, out.css, html);
      fit();
    } else {
      live = frame({ title: 'Live preview', css: out.css, html, width: Number(now.width) }, (f) => {
        fit();
        f.contentDocument!.fonts.ready.then(fit);
      });
      paper.className = 'sheet-of-paper';
      paper.replaceChildren(live);
      pane.replaceChildren(paper);
    }
  } else {
    pane.innerHTML = art(now.id, { style: now.style });
    pane.firstElementChild!.setAttribute('data-who', now.id);
  }
  showCode();
}
function stand() {
  $('cast').innerHTML = CAST.map(([id, rem]) => {
    const svg = art(id, { style: now.style, crop: true });
    // the artboard ends a little below the feet, and more so under a sticker's white edge
    const high = Number(svg.match(/viewBox="\S+ \S+ \S+ (\S+)"/)![1]);
    const spare = STYLES[now.style].view ? 1 : now.style === 'sticker' ? 7 : 5;
    return `<span data-who="${id}" style="--tall:${rem}rem;--under:${(spare / high).toFixed(3)}">${svg.replace('<svg', '<svg preserveAspectRatio="xMidYMax"')}</span>`;
  }).join('');
}

export const benchStyle = () => now.style;
export function startBench() {
  const list = $('bench-list');
  const buttons: [string, HTMLButtonElement][] = [];
  let setStyle: (s: StyleId) => void;
  const formats = () => {
    if (sectionOf(now.id)) choices($('bench-formats'), (['html', 'react'] as const).map((k) => [k, FOR_SECTIONS[k][0]] as const), (k) => (now.section = k, showCode()))(now.section);
    else choices($('bench-formats'), (Object.keys(FORMATS) as FormatId[]).map((k) => [k, FORMATS[k].label] as const), (k) => (now.drawing = k, showCode()))(now.drawing);
  };
  const pick = (id: string) => {
    const was = now.style;
    now.id = id;
    now.style = sectionOf(id)?.style ?? 'flat';
    for (const [k, b] of buttons) press(b, k === id);
    setStyle(now.style);
    formats();
    show();
    if (was !== now.style) stand();
  };
  for (const [title, ids] of Object.entries(SHOWN)) {
    const group = document.createElement('div');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', title);
    group.append(Object.assign(document.createElement('h3'), { textContent: title }), ...ids.map((id) => {
      const def = sectionOf(id);
      const b = button(`<span style="background:${def?.palette.bg ?? tint(characters.find((c) => c.id === id)!.group)}">${art(def?.cast[0] ?? id, { style: def?.style ?? 'flat', motion: false })}</span><b>${def?.name ?? nameOf(id)}</b>`, () => pick(id));
      buttons.push([id, b]);
      return b;
    }));
    list.append(group);
  }
  setStyle = choices($('bench-styles'), styleList, (s) => {
    now.style = s;
    show();
    stand();
  });
  choices($('bench-widths'), [['1440', 'Desktop'], ['390', 'Phone']] as const, (w) => {
    now.width = w;
    fit();
  })(now.width);
  $('bench-copy').addEventListener('click', () => {
    const [label, text] = code();
    copy(text, `Copied ${$('bench-name').textContent} as ${label}`);
  });
  new ResizeObserver(fit).observe($('bench-view'));
  stand();
  pick(now.id);
  $('bench-styles').setAttribute('aria-label', `Art style, one of ${Object.keys(STYLES).length}`);
}
