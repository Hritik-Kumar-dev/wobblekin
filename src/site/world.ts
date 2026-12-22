import { INK, colorsOf, draw } from '../lib/index.ts';
import type { StyleId } from '../lib/index.ts';
import { calm } from './ui.ts';

/*
 * The world on the home page. It is drawn once as a colouring book (ink on white) and once per
 * art style in full colour, all lined up. A brush stroke is a stroke filled with one of the
 * coloured versions, so it uncovers that style wherever it goes.
 *
 * Positions are [drawing, centre x (0 to 1600), base above the bottom edge, height].
 */
type Placed = [id: string, x: number, up: number, tall: number];
type Spot = [x: number, up: number];
const SKY: Placed[] = [['balloon', 88, 535, 255], ['rainbow', 330, 505, 118], ['ufo', 1236, 510, 128], ['sun', 1506, 596, 176]];
const BACK: Placed[] = [['mountains', 70, 262, 190], ['windmill', 255, 262, 215], ['tree', 415, 262, 180], ['house', 575, 256, 160], ['castle', 745, 250, 190], ['pine', 890, 252, 165], ['tower-block', 1015, 256, 195], ['lighthouse', 1165, 262, 205], ['palm', 1325, 262, 210], ['volcano', 1510, 262, 210]];
const MIDDLE: Placed[] = [['giraffe', 60, 130, 245], ['robot', 212, 126, 180], ['cow', 366, 122, 165], ['elephant', 530, 120, 150], ['dragon', 700, 116, 175], ['ghost', 852, 116, 165], ['panda', 985, 118, 172], ['witch', 1130, 122, 190], ['car', 1300, 128, 118], ['monster', 1488, 130, 185]];
const FRONT: Placed[] = [['cat', 0, -12, 195], ['penguin', 142, -12, 190], ['cactus', 288, -12, 190], ['toast', 436, -12, 172], ['pirate', 588, -12, 200], ['bunny', 726, -12, 205], ['astronaut', 868, -12, 196], ['fox', 1018, -12, 190], ['pumpkin', 1176, -12, 158], ['duck', 1326, -12, 180], ['hedgehog', 1470, -12, 172], ['mushroom', 1604, -12, 176]];
const HILLS: Spot[][] = [
  [[-60, 330], [140, 372], [360, 318], [620, 300], [860, 318], [1100, 304], [1340, 370], [1660, 330]],
  [[-60, 208], [220, 176], [480, 200], [760, 168], [1020, 196], [1300, 178], [1660, 214]],
  [[-60, 60], [260, 88], [560, 58], [840, 84], [1140, 56], [1420, 88], [1660, 64]],
];
/** Sky, then hills from far to near. Skies stay light enough for the ink headline. */
export const WORLDS: Record<StyleId, [sky: string, far: string, middle: string, near: string]> = {
  doodle: ['#a5e1ff', '#3fae63', '#8fd14f', '#ffd23f'],
  crayon: ['#ffe58a', '#ff8f4d', '#f4577d', '#8e5bd6'],
  line: ['#ffd6e2', '#ffb0c6', '#ffc9d8', '#ff93b2'],
  lino: ['#ff9a52', '#ffffff', '#ffe08a', '#ff5f3c'],
  sticker: ['#c3b2ff', '#7a5cf5', '#4d7cff', '#2b2f8f'],
  candy: ['#ffd0ec', '#a9e8dd', '#ffe3a6', '#c9b8ff'],
  flat: ['#ffc68c', '#f0685a', '#a63d6f', '#4b2a63'],
  pencil: ['#f1efe9', '#d9d5ca', '#e9e6dd', '#c9c4b6'],
  pixel: ['#7fe3e0', '#2fa36b', '#7ed957', '#f7b733'],
  bitmap: ['#d9ff5c', '#ffffff', '#d9ff5c', '#ffffff'],
};
const BLOCKY = new Set<StyleId | null>(['pixel', 'bitmap']);
const OUTLINED = new Set<StyleId | null>([null, 'doodle', 'crayon', 'line', 'lino', 'pencil', 'bitmap']);

interface Stroke { a: Spot; b: Spot; size: number; style: StyleId }
interface Sweep { style: StyleId; path: Spot[]; size: number; wait?: number; time?: number }
interface Layer { sheet: HTMLCanvasElement; fill?: CanvasPattern }

async function picture(id: string, style: StyleId | null, height: number) {
  let svg: string;
  if (style) svg = draw(id, { style, crop: true, decorative: true });
  else {
    svg = draw(id, { crop: true, decorative: true, colors: Object.fromEntries(colorsOf(id).map((c) => [c, '#ffffff'])) }).replaceAll('#ff9bb3', '#ffffff');
  }
  const [w, h] = svg.match(/viewBox="\S+ \S+ (\S+) (\S+)"/)!.slice(1).map(Number);
  const width = Math.ceil((height * w) / h);
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg.replace('<svg ', `<svg width="${width}" height="${Math.ceil(height)}" `)], { type: 'image/svg+xml' }));
  await img.decode();
  URL.revokeObjectURL(img.src);
  return { img, width };
}

export class World {
  style: StyleId = 'doodle';
  ready!: Promise<void>;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  /** Kept in world units, so the painting survives a resize. */
  private strokes: Stroke[] = [];
  private pending = new Map<StyleId | null, Promise<Layer>>();
  private layers = new Map<StyleId | null, Layer>();
  private run: object | null = null;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private unit = 1;
  private spread = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.resize();
  }

  resize(): Promise<void> {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (w === this.w && h === this.h) return this.ready;
    [this.w, this.h] = [w, h];
    this.dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (w * h)));
    this.unit = Math.min(Math.max(w / 1600, 0.6), (h * 0.56) / 470);
    this.spread = Math.max(this.unit, w / 1600);
    this.pending.clear();
    this.layers.clear();
    const show = async () => {
      const layers = this.pending;
      const { sheet } = await this.layer(null);
      const size = [w, h];
      await Promise.all([...new Set(this.strokes.map((s) => s.style))].map((s) => this.layer(s)));
      if (layers !== this.pending || size[0] !== this.w || size[1] !== this.h) return; // resized again meanwhile
      [this.canvas.width, this.canvas.height] = [sheet.width, sheet.height];
      this.ctx.drawImage(sheet, 0, 0);
      for (const s of this.strokes) this.lay(s);
    };
    return (this.ready = show());
  }
  private at([x, up]: Spot): Spot {
    return [(this.w / 2 + (x - 800) * this.spread) * this.dpr, (this.h - up * this.unit) * this.dpr];
  }
  /** The whole world in one style; null is the colouring book. */
  layer(style: StyleId | null): Promise<Layer> {
    let made = this.pending.get(style);
    if (!made) {
      const size = this.w * this.h;
      made = this.make(style).then((sheet) => {
        const layer: Layer = { sheet };
        if (size === this.w * this.h) this.layers.set(style, layer);
        return layer;
      });
      this.pending.set(style, made);
    }
    return made;
  }
  private async make(style: StyleId | null): Promise<HTMLCanvasElement> {
    const sheet = Object.assign(document.createElement('canvas'), { width: Math.round(this.w * this.dpr), height: Math.round(this.h * this.dpr) });
    const ctx = sheet.getContext('2d')!;
    const [sky, ...land] = style ? WORLDS[style] : ['#ffffff', '#ffffff', '#ffffff', '#ffffff'];
    const px = this.unit * this.dpr;
    const rows = await Promise.all([SKY, BACK, MIDDLE, FRONT].map((row) => Promise.all(row.map(async ([id, x, up, tall]) => ({ x, up, tall, ...(await picture(id, style, tall * px)) })))));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    const place = (row: (typeof rows)[number]) => {
      for (const { x, up, tall, img, width } of row) {
        const [cx, base] = this.at([x, up]);
        ctx.drawImage(img, cx - width / 2, base - tall * px);
      }
    };
    place(rows[0]);
    HILLS.forEach((hill, i) => {
      this.hill(ctx, hill, land[i], style, px);
      place(rows[i + 1]);
    });
    return sheet;
  }
  private hill(ctx: CanvasRenderingContext2D, points: Spot[], fill: string, style: StyleId | null, px: number) {
    const pts = points.map((p) => this.at(p));
    const step = 9 * px;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], ctx.canvas.height + 20);
    if (BLOCKY.has(style)) {
      for (let i = 1; i < pts.length; i++) {
        const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]];
        for (let x = ax; x < bx; x += step) {
          const t = (1 - Math.cos(((x - ax) / (bx - ax)) * Math.PI)) / 2;
          const y = Math.round((ay + (by - ay) * t) / step) * step;
          ctx.lineTo(x, y);
          ctx.lineTo(x + step, y);
        }
      }
    } else {
      ctx.lineTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]];
        ctx.bezierCurveTo((ax + bx) / 2, ay, (ax + bx) / 2, by, bx, by);
      }
    }
    ctx.lineTo(pts[pts.length - 1][0], ctx.canvas.height + 20);
    ctx.fillStyle = fill;
    ctx.fill();
    if (OUTLINED.has(style)) {
      ctx.lineWidth = 3.2 * px;
      ctx.strokeStyle = style === 'line' ? '#5b2a14' : INK;
      ctx.stroke();
    }
  }

  /** One dab from a to b: a fat core with loose bristles, so the edge looks brushed. */
  private lay({ a, b, size, style }: Stroke) {
    const layer = this.layers.get(style);
    if (!layer) return;
    const { ctx } = this;
    layer.fill ??= ctx.createPattern(layer.sheet, 'no-repeat')!;
    ctx.strokeStyle = layer.fill;
    ctx.lineCap = 'round';
    const [[ax, ay], [bx, by]] = [this.at(a), this.at(b)];
    const r = size * this.unit * this.dpr;
    const line = (dx: number, dy: number, w: number) => {
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(ax + dx, ay + dy);
      ctx.lineTo(bx + dx + 0.01, by + dy);
      ctx.stroke();
    };
    line(0, 0, r * 0.78);
    const m = Math.hypot(bx - ax, by - ay) || 1;
    const [nx, ny] = [-(by - ay) / m, (bx - ax) / m];
    for (const [off, w] of [[-0.5, 0.05], [-0.44, 0.09], [-0.38, 0.16], [0.37, 0.18], [0.45, 0.07], [0.51, 0.05]]) line(nx * r * off, ny * r * off, r * w);
  }
  paint(a: Spot, b: Spot, { style = this.style, size = 190 }: Partial<Stroke> = {}) {
    const stroke: Stroke = { a, b, size, style };
    this.strokes.push(stroke);
    if (this.strokes.length > 2500) this.strokes.splice(0, 500);
    this.lay(stroke);
  }
  toWorld(x: number, y: number): Spot {
    return [(x - this.w / 2) / this.spread + 800, (this.h - y) / this.unit];
  }

  /** Paint along several paths, one after another, overlapping in time. */
  private async perform(parts: Sweep[]) {
    const run = {};
    this.run = run;
    await this.ready;
    await Promise.all(parts.map((p) => this.layer(p.style)));
    const tracks = parts.map((p) => {
      const dots: Spot[] = [];
      for (let i = 1; i < p.path.length; i++) {
        const [a, b] = [p.path[i - 1], p.path[i]];
        const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 45));
        for (let k = 0; k < n; k++) dots.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
      }
      dots.push(p.path[p.path.length - 1]);
      return { ...p, dots, done: 0 };
    });
    const start = performance.now();
    await new Promise<void>((finish) => {
      const tick = (now: number) => {
        if (this.run !== run) return finish();
        let busy = false;
        for (const t of tracks) {
          const part = calm.matches ? 1 : Math.min(1, Math.max(0, (now - start - (t.wait ?? 0)) / (t.time ?? 600)));
          const goal = Math.floor((1 - (1 - part) ** 2) * (t.dots.length - 1));
          for (; t.done < goal; t.done++) this.paint(t.dots[t.done], t.dots[t.done + 1], t);
          if (part < 1) busy = true;
        }
        if (busy) requestAnimationFrame(tick);
        else finish();
      };
      requestAnimationFrame(tick);
    });
  }
  /** The opening: five brushes each take a stretch of the world and leave some for you. */
  open() {
    const scrub = (x0: number, x1: number, top: number) => {
      const passes = Math.round(top / 82);
      return Array.from({ length: passes + 1 }, (_, i): Spot => [i % 2 ? x1 : x0, (top * i) / passes - 20]);
    };
    const all: Sweep[] = [
      { style: 'doodle', path: scrub(-60, 190, 860), size: 230 },
      { style: 'crayon', path: scrub(400, 560, 400), size: 170 },
      { style: 'pixel', path: scrub(720, 850, 370), size: 170 },
      { style: 'candy', path: scrub(1010, 1140, 410), size: 170 },
      { style: 'flat', path: scrub(1400, 1660, 850), size: 230 },
    ];
    return this.perform(all.map((p, i) => ({ ...p, wait: i * 260, time: 1000 })));
  }
  fill() {
    const far = this.h / this.unit + 60;
    const rows = Math.ceil(far / 210);
    const [left] = this.toWorld(-60, 0);
    const path = Array.from({ length: rows * 2 }, (_, i): Spot => [((i + 1) >> 1) % 2 ? 1600 - left : left, Math.floor(i / 2) * 210]);
    this.strokes = [];
    return this.perform([{ style: this.style, path, size: 330, time: 1100 }]);
  }
  clear() {
    this.run = null;
    this.strokes = [];
    const base = this.layers.get(null);
    if (base) this.ctx.drawImage(base.sheet, 0, 0);
  }
}
