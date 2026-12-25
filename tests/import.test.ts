import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error plain JavaScript tool
import { importSengkang } from '../tools/import-sengkang.mjs';
import { miniSengkang } from './fixture.ts';

const { file, report } = importSengkang(miniSengkang());

test('keeps the major roads and the named town roads, and leaves other streets out', () => {
  const names = new Set(file.roads.map((r: { name: string }) => r.name));
  for (const n of ['Sengkang East Way', 'Sengkang East Road', 'Anchorvale Road', 'Sengkang Central']) assert.ok(names.has(n), n);
  assert.ok(!names.has('Some Lane'));
});

test('reads direction, lanes and bridges', () => {
  const way = file.roads.filter((r: { name: string }) => r.name === 'Sengkang East Way'), road = file.roads.find((r: { name: string }) => r.name === 'Sengkang East Road');
  assert.ok(way.every((r: { oneway: boolean; lanes: number }) => r.oneway && r.lanes === 3));
  assert.equal(road.oneway, false); assert.equal(road.lanes, 4);
  assert.equal(file.roads.find((r: { id: number }) => r.id === 105).level, 1);
  // x runs east and z south: the eastbound carriageway (left-hand traffic) is the northern one.
  const east = way.find((r: { pts: number[][] }) => r.pts.at(-1)![0] > r.pts[0][0]), west = way.find((r: { pts: number[][] }) => r.pts.at(-1)![0] < r.pts[0][0]);
  assert.ok(east.pts[0][1] < west.pts[0][1]);
});

test('finds the junctions where kept roads meet', () => {
  // Sengkang East Road over both carriageways, Anchorvale Road at both, and its two joins at the bridge.
  assert.equal(file.junctions.length, 6);
  const road = file.roads.find((r: { name: string }) => r.name === 'Sengkang East Road');
  assert.deepEqual(road.joins, [1, 2]);
});

test('turns parks and multipolygon water into rings', () => {
  assert.equal(file.areas.filter((a: { kind: string }) => a.kind === 'park').length, 1);
  const water = file.areas.filter((a: { kind: string }) => a.kind === 'water');
  assert.equal(water.length, 1); assert.equal(water[0].ring.length, 4); assert.equal(water[0].name, 'Sungei Punggol');
});

test('places our landmarks from the map and lists what it could not find', () => {
  assert.deepEqual(file.places.map((p: { id: string }) => p.id).sort(), ['interchange', 'riverside-park', 'sungei-punggol', 'town-mall']);
  const station = file.places.find((p: { id: string }) => p.id === 'interchange');
  assert.ok(Math.abs(station.at[0] - 60) < 6 && Math.abs(station.at[1] - 60) < 6, `station at ${station.at}`);
  assert.ok(report.missingLandmarks.includes('hospital'));
  assert.ok(report.missingCorridors.includes('Punggol Road'));
  assert.equal(file.source.licence, 'Open Database Licence 1.0');
});
