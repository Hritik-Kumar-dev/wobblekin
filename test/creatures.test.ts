import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { BEASTS } from '../src/lib/beasts/index.ts';
import type { Mood } from '../src/lib/beasts/beast.ts';
import { Dust } from '../src/lib/beasts/dust.ts';
import { Pose } from '../src/lib/beasts/pose.ts';
import { Mesh, Skeleton, atOnce } from '../src/lib/beasts/sculpt.ts';
import { MOVING, moving } from '../src/lib/moving.ts';
import type { MovingFormat } from '../src/lib/moving.ts';
import { CREATURES } from '../src/site/creatures.ts';

for (const b of BEASTS) test(`${b.name} has a sound body and moves without coming apart`, () => {
  const [mesh, bones] = [new Mesh(), new Skeleton()];
  atOnce(b.build(mesh, bones, b.coats[0].colors));
  assert.ok(mesh.tris.length > 30_000, 'too plain');
  assert.ok(bones.joints.length <= 128, 'more joints than the shader has room for');
  let [lost, loose] = [0, 0];
  for (const { at, n, color, hold } of mesh.corners) {
    if (![at, n, color].every((v) => v.every(Number.isFinite))) lost++;
    if (!hold.length || !hold.every(([j, w]) => j < bones.joints.length && Number.isFinite(w))) loose++;
  }
  assert.deepEqual({ lost, loose }, { lost: 0, loose: 0 }, 'corners that are nowhere, or hang on no joint');
  assert.ok(mesh.tris.every((i) => i < mesh.corners.length));
  const { solid, count } = mesh.pack();
  assert.ok(solid <= count && (count > solid) === !!b.fur, 'fur comes last');
  const pose = new Pose(bones);
  const dust = new Dust();
  let flying = 0;
  for (let i = 0; i < 180; i++) {
    const t = i / 60;
    const since = t - 0.5;
    const m: Mood = { t, dt: 1 / 60, x: Math.sin(t * 5), y: Math.cos(t * 4), vx: 1, vy: -1, since: since < 0 ? 1e6 : since, act: since > 0 && since < b.lasts ? 0.8 : 0 };
    pose.clear();
    b.pose(pose, m);
    pose.solve();
    b.effects(dust, pose, m, b.coats[0].colors);
    dust.step(m.dt, t);
    flying = Math.max(flying, dust.pack().length / 16);
    assert.ok(pose.skin.every((v) => Math.abs(v) < 20), `a joint flew off at ${t.toFixed(2)} s`);
  }
  assert.ok(flying > 5, 'nothing in the air');
  assert.ok(dust.pack().every(Number.isFinite));
});

test('every coat has the same colours to fill in, and every creature its pictures', () => {
  for (const b of BEASTS) {
    assert.ok(b.coats.length >= 3, b.id);
    for (const c of b.coats) assert.deepEqual(Object.keys(c.colors).sort(), Object.keys(b.coats[0].colors).sort(), `${b.id} ${c.name}`);
    for (const f of [b.id, `${b.id}-small`]) assert.ok(existsSync(new URL(`../public/creatures/${f}.webp`, import.meta.url)), f);
  }
  assert.deepEqual(CREATURES.map(([id, name]) => [id, name]), BEASTS.map((b) => [b.id, b.name]));
});

test('copied code holds the engine, the options and a name', () => {
  for (const f of Object.keys(MOVING) as MovingFormat[]) {
    const code = moving(f, { id: 'red-fox', name: 'Red fox', ratio: 0.5, width: '10rem', options: '{ coat: 2 }', engine: 'var Wobblekin = "</script>";' });
    for (const part of ['Wobblekin', '{ coat: 2 }', 'aria-label="Red fox"']) assert.ok(code.includes(part), `${f}: ${part}`);
    if (f !== 'react') assert.equal(code.match(/<\/script>/g)!.length, 1, `${f}: the engine closes the script early`);
  }
});
