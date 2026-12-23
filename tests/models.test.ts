// Checks the two models the game loads, without a browser: MUSEKU and the Accurova camera prop.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/** The JSON part of a .glb file. */
function gltf(path: string) {
  const b = readFileSync(new URL(path, import.meta.url));
  assert.equal(b.toString('latin1', 0, 4), 'glTF');
  const len = b.readUInt32LE(12); assert.equal(b.readUInt32LE(16), 0x4e4f534a);
  return JSON.parse(b.toString('utf8', 20, 20 + len));
}
const triangles = (g: { meshes: { primitives: { indices?: number; attributes: { POSITION: number } }[] }[]; accessors: { count: number }[] }) =>
  g.meshes.flatMap(m => m.primitives).reduce((s, p) => s + (p.indices !== undefined ? g.accessors[p.indices].count : g.accessors[p.attributes.POSITION].count) / 3, 0);

test('MUSEKU has a camera socket, no outline shells and a sensible size', () => {
  const g = gltf('../public/models/museku/museku.glb');
  assert.ok(g.nodes.some((n: { name: string }) => n.name === 'Socket_Camera'), 'no Socket_Camera');
  assert.ok(!g.nodes.some((n: { name: string }) => n.name.startsWith('Prop_DSLR')), 'her old DSLR is still there');
  assert.ok(!g.materials.some((m: { name: string }) => /^(Outline|Invisible)/.test(m.name)));
  assert.ok(g.materials.every((m: { extras?: { toon?: number; unlit?: number } }) => m.extras && (m.extras.toon === 1 || m.extras.unlit === 1)), 'a material lost its toon or unlit flag');
  const t = triangles(g); assert.ok(t > 50_000 && t < 150_000, `${t} triangles`);
  assert.ok(!g.skins?.length && !g.animations?.length, 'expected plain meshes');
});

test('the Accurova camera is the light game version', () => {
  const g = gltf('../public/models/props/accurova-camera.glb');
  const t = triangles(g); assert.ok(t < 40_000, `${t} triangles`);
});
