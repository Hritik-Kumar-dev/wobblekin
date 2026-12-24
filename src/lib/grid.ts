import { bounds, flatten } from './geometry.ts';
import { el, middle, together } from './brush.ts';
import { light, mix } from './color.ts';
import type { Mark, Point, StyleContext } from './types.ts';

// Drawings on a grid of cells: for screens, and for thread.

export const CELL = 200 / 48;
type Run = [x: number, y: number, w: number, h: number, color: string];
const area = (poly: Point[]) => Math.abs(poly.reduce((sum, [x, y], i) => sum + x * poly[(i + 1) % poly.length][1] - poly[(i + 1) % poly.length][0] * y, 0)) / 2;
/** Which cells a drawing covers, and in what colours. Parts that move get a grid each. */
export function gridOf(marks: Mark[], { ink, size, tall }: Pick<StyleContext, 'ink' | 'size' | 'tall'>) {
  const cell = CELL;
  const GRID = Math.ceil(size / cell);
  const ROWS = tall ? Math.ceil(tall / cell) : GRID;
  // parts that move need a grid of their own; outlines are kept track of across all of them
  const layers = together(marks).map((run) => ({ ...run, grid: Array<string | null>(GRID * ROWS).fill(null) }));
  let [{ grid }] = layers;
  let eye: { x: number; y: number; w: number; h: number; round: number } | null = null;
  const rims = new Set<number>();
  const put = (x: number, y: number, c: string) => {
    if (x >= 0 && y >= 0 && x < GRID && y < ROWS) grid[y * GRID + x] = c;
  };
  for (const layer of layers) for (const k of layer.marks) {
    grid = layer.grid;
    if (k.kind === 'glint') {
      const b = bounds(k.pts);
      const [x, y] = [Math.floor(middle(k)[0] / cell), Math.floor(middle(k)[1] / cell)];
      if (eye) {
        // a light in an eye only fits when there is enough eye left around it
        const { round: r } = eye;
        if (eye.w > 2 && eye.h > 2) put(eye.x + eye.w - 1 - r, eye.y + r, k.fill);
      } else if (b.x1 - b.x0 > 3.4) put(x, y, k.fill);
      continue;
    }
    eye = null;
    if (k.kind === 'dot') {
      // round dots become blocks of cells, so that two eyes always match
      const b = bounds(flatten(k.pts, true, 3));
      const [w, h] = [b.x1 - b.x0, b.y1 - b.y0];
      if (w < 9 * cell && w < h * 2.2 && h < w * 2.2 && Math.abs(area(flatten(k.pts, true, 2)) / (w * h) - Math.PI / 4) < 0.07) {
        const [cols, rows] = [Math.max(1, Math.round(w / cell)), Math.max(1, Math.round(h / cell))];
        eye = { x: Math.round((b.x0 + b.x1) / 2 / cell - cols / 2), y: Math.round((b.y0 + b.y1) / 2 / cell - rows / 2), w: cols, h: rows, round: cols > 3 && rows > 3 ? 1 : 0 };
        const { round } = eye;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (!round || !((i === 0 || i === cols - 1) && (j === 0 || j === rows - 1))) put(eye.x + i, eye.y + j, k.fill);
        continue;
      }
    }
    if (k.kind === 'line') {
      const r = k.w > 5 ? Math.round((k.w * 1.8) / cell) : 0; // broad strokes, such as tunnels
      for (const [x, y] of flatten(k.pts, false, r ? cell : 1.5)) {
        for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (i * i + j * j <= r * r) put(Math.floor(x / cell) + i, Math.floor(y / cell) + j, k.fill);
      }
      continue;
    }
    const poly = flatten(k.pts, true, 3);
    const hit = new Set<number>();
    const box = bounds(poly);
    const [left, right] = [Math.max(0, Math.floor(box.x0 / cell)), Math.min(GRID - 1, Math.floor(box.x1 / cell))];
    const [top, bottom] = [Math.max(0, Math.floor(box.y0 / cell)), Math.min(ROWS - 1, Math.floor(box.y1 / cell))];
    for (let y = top; y <= bottom; y++) {
      // where this row's middle crosses the outline; cells between each pair are inside
      const cy = (y + 0.5) * cell;
      const cuts: number[] = [];
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [[xi, yi], [xj, yj]] = [poly[i], poly[j]];
        if (yi > cy !== yj > cy) cuts.push(((xj - xi) * (cy - yi)) / (yj - yi) + xi);
      }
      cuts.sort((a, b) => a - b);
      for (let c = 0; c + 1 < cuts.length; c += 2) {
        for (let x = Math.max(left, Math.ceil(cuts[c] / cell - 0.5)); x <= right && (x + 0.5) * cell < cuts[c + 1]; x++) hit.add(y * GRID + x);
      }
    }
    if (!hit.size) {
      const [x, y] = middle(k).map((n) => Math.floor((n as number) / cell));
      if (x < 0 || y < 0 || x >= GRID || y >= ROWS) continue;
      hit.add(y * GRID + x);
    }
    const rim = k.kind === 'shape' && hit.size > 8 ? (light(k.fill) < 0.28 ? mix(ink, '#000000', 0.4) : ink) : null;
    for (const i of hit) {
      const x = i % GRID;
      if (k.kind !== 'shape' && k.kind !== 'dot' && rims.has(i)) continue;
      const y = Math.floor(i / GRID);
      // a wide drawing runs off its artboard, so the artboard's own edge is not an outline
      const near = (dx: number, dy: number) => (tall && (x + dx < 0 || x + dx >= GRID || y + dy < 0 || y + dy >= ROWS) ? true : x + dx >= 0 && x + dx < GRID && hit.has(i + dx + dy * GRID));
      const edge = rim && !(near(-1, 0) && near(1, 0) && near(0, -1) && near(0, 1));
      grid[i] = edge ? rim : k.fill;
      if (k.kind === 'shape') {
        if (edge) rims.add(i);
        else rims.delete(i);
      }
    }
  }
  return { layers, GRID, ROWS };
}

/** Merge runs of cells, then stack identical runs: one path per colour. */
export function tiles(grid: (string | null)[], GRID: number, ROWS: number): string {
  const paths = new Map<string, string>();
  const live = new Map<string, Run>();
  const flush = ([x, y, w, h, c]: Run) => paths.set(c, `${paths.get(c) ?? ''}M${x} ${y}h${w}v${h}h-${w}z`);
  for (let y = 0; y <= ROWS; y++) {
    const row = new Map<string, Run>();
    for (let x = 0; y < ROWS && x < GRID; ) {
      const c = grid[y * GRID + x];
      let w = 1;
      while (x + w < GRID && grid[y * GRID + x + w] === c) w++;
      if (c) row.set(`${x},${w},${c}`, [x, y, w, 1, c]);
      x += w;
    }
    for (const [key, run] of live) {
      if (row.has(key)) {
        run[3]++;
        row.set(key, run);
      } else flush(run);
    }
    live.clear();
    for (const [key, run] of row) live.set(key, run);
  }
  return [...paths].map(([fill, d]) => el(d, { fill })).join('');
}
