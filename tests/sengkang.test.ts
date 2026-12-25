// Shin Sekai's Sengkang is Straits Run's map. Loads the map squares round the town, outside a browser, and drives the
// town car on them with Straits Run's own street colliders.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import RAPIER from '@dimforge/rapier3d-compat';
import { Boxes } from '../packages/straits-run/src/game/junctions.ts';
import { SQUARE, unpackTerrain, unpackTile } from '../packages/straits-run/src/game/mapfile.ts';
import { buildNetwork } from '../packages/straits-run/src/game/network.ts';
import { streetStrip } from '../packages/straits-run/src/game/streets.ts';
import { landOf } from '../packages/straits-run/src/roads/land.ts';
import { solids } from '../packages/straits-run/src/roads/collision.ts';
import { BLOCKS, buildStreets, cut, type Run } from '../packages/straits-run/src/roads/street-chunk.ts';
import { raise, StripIndex } from '../packages/straits-run/src/roads/strip.ts';
import { follow } from '../packages/straits-run/src/vehicle/autopilot.ts';
import { Car, rotate } from '../packages/straits-run/src/vehicle/car.ts';
import { TOWN_CAR } from '../src/car.ts';
import { onStreet, placeOnRoad, startSpot } from '../src/start.ts';

await RAPIER.init();
const file = (p: string) => { const b = gunzipSync(readFileSync(new URL(`../public/${p}`, import.meta.url))); return new Uint8Array(b.buffer, b.byteOffset, b.byteLength); };
const net = buildNetwork(file('roads/network.bin').slice().buffer as ArrayBuffer), land = landOf(unpackTerrain(file('map/terrain.bin'))); for (const st of net.strips) raise(st, land);
const home = startSpot(), names = (JSON.parse(readFileSync(new URL('../public/map/index.json', import.meta.url), 'utf8')) as { tiles: string[] }).tiles;
// The squares within about 4 km of the start: all of Sengkang, with Buangkok and the Punggol edge.
const near = names.filter(k => { const [a, b] = k.split('_').map(Number); return Math.hypot((a + 0.5) * SQUARE - home.x, (b + 0.5) * SQUARE - home.z) < 4000; });
const tiles = near.map(k => unpackTile(file(`map/${k}.bin`))), streets = tiles.flatMap(t => t.streets.map(s => streetStrip(s, land)));
const all = new StripIndex([...net.strips, ...streets]); all.boxes = new Boxes(); for (const t of tiles) for (const b of t.boxes ?? []) all.boxes.add(b);

test("Sengkang's key corridors are on the map", () => {
  const have = new Set(streets.map(s => s.street?.name));
  const corridors = ['Sengkang West Way', 'Sengkang East Way', 'Sengkang West Avenue', 'Sengkang East Avenue', 'Sengkang West Road', 'Sengkang East Road', 'Punggol Road', 'Sengkang Central', 'Sengkang East Drive', 'Buangkok Drive', 'Buangkok Green', 'Compassvale Road', 'Anchorvale Road', 'Rivervale Drive', 'Fernvale Road'];
  assert.deepEqual(corridors.filter(n => !have.has(n)), []);
  assert.ok(tiles.reduce((n, t) => n + (t.buildings?.length ?? 0), 0) > 500, 'expected the HDB blocks round the town');
});

test('the drive starts on Sengkang East Way and the town car can drive along it', () => {
  const spawn = onStreet(all, home.x, home.z, home.name); assert.ok(spawn, 'no Sengkang East Way near the start'); assert.equal(spawn.strip.street?.name, 'Sengkang East Way');
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 }); world.timestep = 1 / 120;
  const blocks = new Map<string, Run[]>(); cut(streets, (k, r) => { const l = blocks.get(k); if (l) l.push(r); else blocks.set(k, [r]); });
  const live = new Set<string>(), floor = (x: number, z: number) => { const a = Math.floor(x / BLOCKS), b = Math.floor(z / BLOCKS); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const k = `${i},${j}`, r = blocks.get(k); if (!r || live.has(k)) continue; live.add(k); const ox = (i + 0.5) * BLOCKS, oz = (j + 0.5) * BLOCKS; solids(world, buildStreets(r, all, ox, oz), ox, oz); } };
  const car = new Car(world, TOWN_CAR), f = placeOnRoad(car, spawn); floor(f.x, f.z); world.step(); placeOnRoad(car, spawn);
  const st = spawn.strip, from = car.body.translation(); let off = 0;
  for (let i = 0; i < 120 * 40; i++) {
    const p = car.body.translation(); if (i % 60 === 0) floor(p.x, p.z);
    const c = follow(car, st, all, 11); car.update(1 / 120, c); world.step(); if (c.done || c.s > st.s[st.n - 1] - 8) break;
    const up = rotate(car.body.rotation(), { x: 0, y: 1, z: 0 }); if (i > 60 && i % 12 === 0 && !(up.y > 0.75 && all.at(p.x, p.z, 2.4).some(h => Math.abs(p.y - h.y - TOWN_CAR.cgHeight) < 0.9))) off++;
  }
  const to = car.body.translation(), went = Math.hypot(to.x - from.x, to.z - from.z);
  assert.equal(off, 0, 'the car left the street'); assert.ok(went > 150, `only ${went.toFixed(0)} m`);
});
