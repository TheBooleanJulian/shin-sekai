import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error plain JavaScript tool
import { importSengkang } from '../tools/import-sengkang.mjs';
import { corners, inside, LANDMARK_SHAPE, overlap, planBlocks, planTrees, RoadIndex, startOn, waterWalls, widthOf, type TownData } from '../src/town/plan.ts';
import list from '../tools/landmarks.json' with { type: 'json' };
import { miniSengkang } from './fixture.ts';

const town: TownData = importSengkang(miniSengkang()).file;
const kinds = Object.fromEntries(list.landmarks.map(l => [l.id, l.kind]));
const blocks = planBlocks(town, kinds), roads = new RoadIndex(town.roads);

test('every landmark has a kind the town knows how to draw', () => {
  const ids = list.landmarks.map(l => l.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const l of list.landmarks) assert.ok(l.kind in LANDMARK_SHAPE, l.kind);
});

test('blocks line the roads without covering them, each other, parks or water', () => {
  assert.ok(blocks.filter(b => b.kind !== 'landmark').length > 40, `only ${blocks.length} blocks`);
  for (const b of blocks) {
    assert.ok(!roads.touches(b, b.kind === 'landmark' ? 4 : 12), `block at ${b.x.toFixed(0)},${b.z.toFixed(0)} is on a road`);
    for (const c of [...corners(b), [b.x, b.z] as [number, number]]) assert.ok(!town.areas.some(a => inside(c, a.ring)), `block at ${b.x.toFixed(0)},${b.z.toFixed(0)} is in a park or water`);
  }
  for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) assert.ok(!overlap(blocks[i], blocks[j]), `blocks ${i} and ${j} overlap`);
});

test('the interchange gets a stand-in building; places without one get none', () => {
  assert.ok(blocks.some(b => b.id === 'interchange'));
  assert.ok(!blocks.some(b => b.id === 'sungei-punggol'));
});

test('trees stay off the roads and out of the water', () => {
  const trees = planTrees(town, blocks);
  assert.ok(trees.length > 50);
  for (const t of trees) { assert.ok(!roads.nearest(t[0], t[1], 0.5), `tree on a road at ${t}`); assert.ok(!town.areas.some(a => a.kind === 'water' && inside(t, a.ring))); }
});

test('water has walls along its edges, with a gap where the bridge crosses', () => {
  const walls = waterWalls(town);
  assert.ok(walls.length >= 4);
  const road = town.roads.find(r => r.id === 105)!, half = widthOf(road) / 2;
  // The water's north and south edges (z = 100 and 400) each need a gap where the bridge (x = -450) crosses them.
  for (const z of [100, 400]) {
    const edge = walls.filter(([p, q]) => Math.abs(p[1] - z) < 1 && Math.abs(q[1] - z) < 1);
    assert.ok(edge.length >= 2, `edge at z = ${z} has ${edge.length} pieces`);
    for (const [p, q] of edge) assert.ok(Math.max(p[0], q[0]) < -450 - half || Math.min(p[0], q[0]) > -450 + half, `wall across the bridge: ${p} to ${q}`);
  }
});

test('the start is on a road, in the left-hand lane, facing along it', () => {
  const s = startOn(town, [0, 0])!;
  assert.ok(s);
  assert.ok(roads.nearest(s.x, s.z, 0), 'start is not on a road');
  if (!s.road.oneway) {
    // Left of the centreline when facing along (tx, tz): with x east and z south, left is (tz, -tx).
    const hit = roads.nearest(s.x, s.z, 0)!, side = (s.x - hit.at[0]) * s.tz + (s.z - hit.at[1]) * -s.tx;
    assert.ok(side > 0.5, `start is ${side.toFixed(2)} m left of the centre line`);
  }
});
