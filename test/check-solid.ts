import assert from 'node:assert/strict';
import { test } from 'node:test';
import { characters } from '../src/lib/index.ts';
import { pack, solidArt, unpack } from '../src/lib/solid/index.ts';
import { model } from '../src/lib/solid/model.ts';
import type { Build } from '../src/lib/solid/model.ts';

/** Every drawing gets a sound body when it is built this way. The wide scenes take longest, so they run on their own. */
export function checkBuild(build: Build, wide: boolean) {
  test(`every ${wide ? 'wide scene' : 'drawing'} can be built as ${build}`, () => {
    for (const c of characters.filter((k) => !!k.tall === wide)) {
      const m = model(solidArt(c.id), { build, fat: 1, weight: 1 });
      const [places, tris] = [new Float32Array(m.corners), m.tris];
      const count = m.corners.byteLength / 24;
      assert.ok(tris.length > 30 && tris.length % 3 === 0, `${c.id}: too few triangles`);
      let past = 0;
      for (const i of tris) if (i >= count) past++;
      assert.equal(past, 0, `${c.id}: triangles that point past the end`);
      let lost = 0;
      for (let i = 0; i < count; i++) for (let k = 0; k < 3; k++) if (!Number.isFinite(places[i * 6 + k])) lost++;
      assert.equal(lost, 0, `${c.id}: corners that are nowhere`);
      assert.ok(Object.values(m.box).every(Number.isFinite), `${c.id}: no size`);
      assert.ok(m.bones.length < 256, `${c.id}: too many moving parts`);
    }
  });
}
export function checkPack() {
  test('a packed drawing keeps its shape, colours and moving parts', () => {
    for (const { id } of characters) {
      const art = solidArt(id);
      const again = unpack(JSON.parse(JSON.stringify(pack(art))));
      assert.equal(again.marks.length, art.marks.length, id);
      art.marks.forEach((m, i) => {
        const n = again.marks[i];
        assert.deepEqual([n.kind, n.closed, n.fill, n.pts.length, n.parts.length], [m.kind, m.closed, m.fill, m.pts.length, m.parts.length], id);
        assert.ok(m.pts.every(([x, y, hard], k) => Math.abs(x - n.pts[k][0]) < 0.01 && Math.abs(y - n.pts[k][1]) < 0.01 && !!hard === !!n.pts[k][2]), id);
      });
      const parts = (a: typeof art) => new Set(a.marks.flatMap((m) => m.parts)).size;
      assert.equal(parts(again), parts(art), `${id}: marks no longer share their parts`);
    }
  });
}
