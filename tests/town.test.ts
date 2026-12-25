// Builds the whole town scene and its colliders from the test map, outside a browser: catches mistakes that only show
// at run time (pieces that won't merge, colliders that can't be made). It can't show how anything looks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import RAPIER from '@dimforge/rapier3d-compat';
// @ts-expect-error plain JavaScript tool
import { importSengkang } from '../tools/import-sengkang.mjs';
import { miniSengkang } from './fixture.ts';
import list from '../tools/landmarks.json' with { type: 'json' };

// Just enough of a canvas for the textures and labels.
const ctx = new Proxy({}, { get: (_, k) => k === 'measureText' ? () => ({ width: 120 }) : () => {}, set: () => true });
(globalThis as unknown as { document: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };

test('the town builds, with colliders for the ground, blocks and water edges', async () => {
  await RAPIER.init();
  const { Town } = await import('../src/town/scene.ts');
  const physics = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  const town = new Town(importSengkang(miniSengkang()).file, list.landmarks, physics);
  let meshes = 0; town.group.traverse(o => { if ((o as { isMesh?: boolean }).isMesh) meshes++; });
  assert.ok(meshes >= 8, `${meshes} meshes`);
  assert.ok(physics.colliders.len() > town.blocks.length + 4, `${physics.colliders.len()} colliders`);
  assert.equal(town.roadAt(0, 300)?.name, 'Sengkang East Road');
  assert.ok(town.labels.length >= 3);
});

test('a car dropped on the road stands on the ground and drives off', async () => {
  await RAPIER.init();
  const { Town } = await import('../src/town/scene.ts');
  const { Car } = await import('@tbj/drive-core/vehicle/car.ts');
  const { PLAYER_CAR } = await import('../src/town/landmarks.ts');
  const { startOn } = await import('../src/town/plan.ts');
  const physics = new RAPIER.World({ x: 0, y: -9.81, z: 0 }); physics.timestep = 1 / 120;
  const data = importSengkang(miniSengkang()).file; new Town(data, list.landmarks, physics);
  const s = startOn(data, [0, 0])!, car = new Car(physics, PLAYER_CAR); car.place(s.x, 0, s.z, s.tx, s.tz);
  for (let i = 0; i < 120 * 6; i++) { car.update(1 / 120, { steer: 0, throttle: i > 60 ? 1 : 0, brake: 0, handbrake: false }); physics.step(); }
  const p = car.body.translation();
  assert.ok(p.y > 0.2 && p.y < 1.5, `car at height ${p.y.toFixed(2)}`);
  assert.ok(Math.hypot(p.x - s.x, p.z - s.z) > 60, `car only moved ${Math.hypot(p.x - s.x, p.z - s.z).toFixed(1)} m`);
  assert.ok(car.telemetry.grounded >= 3);
});
