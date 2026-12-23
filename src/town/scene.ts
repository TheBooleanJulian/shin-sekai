// Builds Sengkang from public/map/sengkang.json: ground, roads with markings, junctions, parks, water, blocks, landmarks and
// trees, with the colliders the car needs. The town is flat: every surface sits at ground level (y = 0).
import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GROUP } from '@tbj/drive-core/roads/collision.ts';
import { corners, planBlocks, planTrees, RoadIndex, waterWalls, widthOf, type Block, type Road, type TownData, type XZ } from './plan.ts';

const Y = { park: 0.012, water: 0.02, road: 0.03, junction: 0.034, mark: 0.045 };
/** HDB-like facade colours: off-white, cream, pale grey, sage, sky and peach. */
const TONES = [0xeceae4, 0xe8dfcc, 0xd9dcdf, 0xcfdccf, 0xcfdbe6, 0xead6c8];

/** A flat strip following a polyline, `left` and `right` metres either side of it (negative is fine). */
function ribbon(pts: XZ[], left: number, right: number, y: number, keep?: (p: XZ) => boolean, dash?: [number, number]): THREE.BufferGeometry | null {
  const pos: number[] = [], idx: number[] = [];
  const normal = (i: number): XZ => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    return [dz / l, -dx / l]; // points to the left of the direction of travel (x east, z south)
  };
  // Resample every 2 m so dashes and gaps can be cut anywhere.
  const dense: { p: XZ; n: XZ; s: number }[] = []; let s = 0;
  for (let i = 0; i < pts.length; i++) {
    if (i) {
      const a = pts[i - 1], b = pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), steps = Math.max(1, Math.ceil(len / 2)), na = normal(i - 1), nb = normal(i);
      for (let k = 1; k <= steps; k++) { const t = k / steps, n: XZ = [na[0] + (nb[0] - na[0]) * t, na[1] + (nb[1] - na[1]) * t], l = Math.hypot(...n) || 1; dense.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n: [n[0] / l, n[1] / l], s: s + len * t }); }
      s += len;
    } else dense.push({ p: pts[0], n: normal(0), s: 0 });
  }
  let open = -1;
  for (let i = 0; i < dense.length; i++) {
    const d = dense[i], on = (!keep || keep(d.p)) && (!dash || d.s % (dash[0] + dash[1]) < dash[0]);
    if (on) {
      const v = pos.length / 3;
      pos.push(d.p[0] + d.n[0] * left, y, d.p[1] + d.n[1] * left, d.p[0] - d.n[0] * right, y, d.p[1] - d.n[1] * right);
      if (open >= 0) idx.push(v - 2, v, v - 1, v - 1, v, v + 1);
      open = v;
    } else open = -1;
  }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // Faces were wound for a left-pointing normal on x-east, z-south ground; make sure they face up.
  const n = g.getAttribute('normal'); if (n.count && n.getY(0) < 0) { g.setIndex(idx.map((_, k) => idx[k - (k % 3) + [0, 2, 1][k % 3]])); g.computeVertexNormals(); }
  return g;
}

function shape(ring: XZ[], y: number) {
  const s = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g;
}

function windows(lit: boolean) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d')!;
  g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = lit ? '#ffd9a0' : '#7d8a96'; g.fillRect(10, 14, 44, 26);
  if (!lit) { g.fillStyle = '#c9ced2'; g.fillRect(0, 46, 64, 6); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/** One block as a box whose sides are mapped in storeys and bays, plus its flat roof. */
function blockGeometry(b: Block): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const c = corners(b), side: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i < 4; i++) {
    const p = c[i], q = c[(i + 1) % 4], len = Math.hypot(q[0] - p[0], q[1] - p[1]), v = side.length / 3;
    side.push(p[0], 0, p[1], q[0], 0, q[1], q[0], b.h, q[1], p[0], b.h, p[1]);
    const top = (b.h - 3.5) / 2.8;
    uv.push(0, -3.5 / 2.8, len / 3.4, -3.5 / 2.8, len / 3.4, top, 0, top);
    idx.push(v, v + 2, v + 1, v, v + 3, v + 2);
  }
  const walls = new THREE.BufferGeometry(); walls.setAttribute('position', new THREE.Float32BufferAttribute(side, 3)); walls.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); walls.setIndex(idx); walls.computeVertexNormals();
  // Make the walls face outwards (the corners may run either way round).
  const n = walls.getAttribute('normal'), out = new THREE.Vector2(c[0][0] + c[1][0] - 2 * b.x, c[0][1] + c[1][1] - 2 * b.z);
  if (n.getX(0) * out.x + n.getZ(0) * out.y < 0) { walls.setIndex(idx.map((_, k) => idx[k - (k % 3) + [0, 2, 1][k % 3]])); walls.computeVertexNormals(); }
  const roof = shape(c, b.h);
  for (const g of [walls, roof]) { const col = new THREE.Color(b.kind === 'landmark' ? b.tone : TONES[b.tone % TONES.length]), n = g.getAttribute('position').count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
  if (!roof.getAttribute('uv')) roof.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(roof.getAttribute('position').count * 2), 2));
  return [walls, roof];
}

function label(text: string) {
  const c = document.createElement('canvas'), g = c.getContext('2d')!, font = '600 44px "Chakra Petch", system-ui, sans-serif';
  g.font = font; const w = Math.ceil(g.measureText(text).width) + 48; c.width = w; c.height = 76;
  g.font = font; g.fillStyle = 'rgba(5,6,13,0.78)'; g.fillRect(0, 0, w, 76); g.fillStyle = '#00e5ff'; g.fillRect(0, 72, w, 4);
  g.fillStyle = '#e8ecff'; g.textBaseline = 'middle'; g.fillText(text, 24, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false })); s.scale.set(w / 5, 76 / 5, 1); s.renderOrder = 5; return s;
}

export interface Landmark { id: string; label: string; kind: string }

export class Town {
  readonly group = new THREE.Group();
  readonly index: RoadIndex;
  readonly blocks: Block[];
  readonly labels: THREE.Sprite[] = [];
  readonly bounds: { minX: number; minZ: number; maxX: number; maxZ: number };
  private facade: THREE.MeshStandardMaterial;
  readonly data: TownData;

  constructor(data: TownData, landmarks: Landmark[], physics: RAPIER.World) {
    this.data = data;
    this.index = new RoadIndex(data.roads);
    const all = data.roads.flatMap(r => r.pts).concat(data.areas.flatMap(a => a.ring));
    this.bounds = { minX: Math.min(...all.map(p => p[0])), minZ: Math.min(...all.map(p => p[1])), maxX: Math.max(...all.map(p => p[0])), maxZ: Math.max(...all.map(p => p[1])) };
    const kinds = Object.fromEntries(landmarks.map(l => [l.id, l.kind])), names = Object.fromEntries(landmarks.map(l => [l.id, l.label]));
    const fixed = physics.createRigidBody(RAPIER.RigidBodyDesc.fixed());

    // Ground: one flat collider under everything, a little larger than the map.
    const b = this.bounds, cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2, hx = (b.maxX - b.minX) / 2 + 600, hz = (b.maxZ - b.minZ) / 2 + 600;
    physics.createCollider(RAPIER.ColliderDesc.cuboid(hx, 1, hz).setTranslation(cx, -1, cz).setCollisionGroups(GROUP.floor).setFriction(0.5), fixed);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(hx * 2 + 4000, hz * 2 + 4000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x7f8f6a, roughness: 1 }));
    ground.position.set(cx, 0, cz); ground.receiveShadow = true; this.group.add(ground);
    // The edge of the map: low walls just inside the ground's collider.
    for (const [x, z, sx, sz] of [[cx, cz - hz + 300, hx, 0.5], [cx, cz + hz - 300, hx, 0.5], [cx - hx + 300, cz, 0.5, hz], [cx + hx - 300, cz, 0.5, hz]])
      physics.createCollider(RAPIER.ColliderDesc.cuboid(sx, 3, sz).setTranslation(x, 3, z).setCollisionGroups(GROUP.wall), fixed);

    // Parks, fields and water.
    const area = (kind: string) => data.areas.filter(a => a.kind === kind).map(a => shape(a.ring, kind === 'water' ? Y.water : Y.park));
    const put = (geos: (THREE.BufferGeometry | null)[], mat: THREE.Material, shadows = false) => {
      const g = geos.filter((x): x is THREE.BufferGeometry => !!x); if (!g.length) return null;
      // mergeGeometries needs the same attributes on every piece: keep the ones the first piece has, add none.
      const keep = Object.keys(g[0].attributes).filter(k => g.every(x => x.getAttribute(k))); for (const x of g) for (const k of Object.keys(x.attributes)) if (!keep.includes(k)) x.deleteAttribute(k);
      const merged = mergeGeometries(g); if (!merged) throw new Error(`Could not merge the ${mat.name || mat.type} pieces`);
      const m = new THREE.Mesh(merged, mat); m.receiveShadow = shadows; this.group.add(m); return m;
    };
    put(area('park'), new THREE.MeshStandardMaterial({ color: 0x5f8f48, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), true);
    put(area('field'), new THREE.MeshStandardMaterial({ color: 0x7aa155, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), true);
    const water = new THREE.MeshStandardMaterial({ color: 0x2f6f88, roughness: 0.18, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    put([...area('water'), ...data.rivers.map(r => ribbon(r.pts, r.width / 2, r.width / 2, Y.water))], water);
    const edges = waterWalls(data), edge: THREE.BufferGeometry[] = [];
    for (const [p, q] of edges) {
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]), yaw = Math.atan2(q[1] - p[1], q[0] - p[0]), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
      physics.createCollider(RAPIER.ColliderDesc.cuboid(len / 2 + 0.3, 0.6, 0.3).setTranslation(mx, 0.6, mz).setRotation({ x: 0, y: Math.sin(-yaw / 2), z: 0, w: Math.cos(-yaw / 2) }).setCollisionGroups(GROUP.wall).setFriction(0.1), fixed);
      edge.push(new THREE.BoxGeometry(len + 0.6, 0.5, 0.5).rotateY(-yaw).translate(mx, 0.25, mz));
    }
    put(edge, new THREE.MeshStandardMaterial({ color: 0xb4b2aa, roughness: 0.9 }));

    // Roads, junctions and markings.
    const radius = data.junctions.map(([x, z]) => { const hits = data.roads.filter(r => r.pts.some(p => Math.hypot(p[0] - x, p[1] - z) < 0.5)); return Math.max(4, ...hits.map(r => widthOf(r) / 2 + 2)); });
    const clear = (p: XZ) => !data.junctions.some(([x, z], k) => Math.hypot(p[0] - x, p[1] - z) < radius[k] + 3);
    const asphalt: THREE.BufferGeometry[] = [], white: THREE.BufferGeometry[] = [], yellow: THREE.BufferGeometry[] = [];
    for (const r of data.roads) {
      const half = widthOf(r) / 2;
      asphalt.push(ribbon(r.pts, half, half, Y.road)!);
      const line = (off: number, w = 0.15, dash?: [number, number], into = white) => { const g = ribbon(r.pts, off + w / 2, -(off - w / 2), Y.mark, clear, dash); if (g) into.push(g); };
      if (r.oneway) {
        line(half - 0.5, 0.12, undefined, yellow); line(-(half - 0.5)); // yellow along the left kerb (left-hand traffic), white on the right
        for (let k = 1; k < r.lanes; k++) line(half - 0.6 - k * LANE_W(r), 0.12, [3, 9]);
      } else {
        line(half - 0.5, 0.12, undefined, yellow); line(-(half - 0.5), 0.12, undefined, yellow);
        if (r.lanes >= 4) { line(0.15); line(-0.15); } else line(0, 0.12, [3, 6]);
        const per = Math.floor(r.lanes / 2); for (let k = 1; k < per; k++) { line(k * LANE_W(r), 0.12, [3, 9]); line(-k * LANE_W(r), 0.12, [3, 9]); }
      }
    }
    data.junctions.forEach(([x, z], k) => asphalt.push(new THREE.CircleGeometry(radius[k], 24).rotateX(-Math.PI / 2).translate(x, Y.junction, z)));
    put(asphalt.filter(Boolean), new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), true);
    put(white, new THREE.MeshBasicMaterial({ color: 0xd8d8d2, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }));
    put(yellow, new THREE.MeshBasicMaterial({ color: 0xd6b23a, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }));

    // Blocks and landmarks, with box colliders.
    this.blocks = planBlocks(data, kinds);
    const walls: THREE.BufferGeometry[] = [], roofs: THREE.BufferGeometry[] = [], marks: THREE.BufferGeometry[] = [], markRoofs: THREE.BufferGeometry[] = [];
    for (const blk of this.blocks) {
      const [w, r] = blockGeometry(blk); (blk.kind === 'landmark' ? marks : walls).push(w); (blk.kind === 'landmark' ? markRoofs : roofs).push(r);
      physics.createCollider(RAPIER.ColliderDesc.cuboid(blk.w / 2, blk.h / 2, blk.d / 2).setTranslation(blk.x, blk.h / 2, blk.z).setRotation({ x: 0, y: Math.sin(-blk.yaw / 2), z: 0, w: Math.cos(-blk.yaw / 2) }).setCollisionGroups(GROUP.wall).setFriction(0.1), fixed);
    }
    this.facade = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true, map: windows(false), emissiveMap: windows(true), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.85 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x8c8f93, roughness: 0.95 });
    for (const m of [put(walls, this.facade, true), put(roofs, roofMat, true), put(marks, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.1 }), true), put(markRoofs, roofMat, true)]) if (m) m.castShadow = true;
    for (const p of data.places) {
      const blk = this.blocks.find(x => x.id === p.id), s = label(names[p.id] ?? p.id);
      s.position.set(blk?.x ?? p.at[0], (blk?.h ?? 0) + 18, blk?.z ?? p.at[1]); s.userData.id = p.id; this.labels.push(s); this.group.add(s);
    }

    // Trees: no colliders, so a car can't snag on one.
    const trees = planTrees(data, this.blocks), crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), trees.length);
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.26, 1, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0x5b4636, roughness: 1 }), trees.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
    trees.forEach(([x, z], i) => {
      const k = (Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1, size = 3 + Math.abs(k) * 2.2;
      m.compose(v.set(x, 0, z), q.identity(), sc.set(1, 2.6 + Math.abs(k), 1)); trunk.setMatrixAt(i, m);
      m.compose(v.set(x, 2.6 + size * 0.8, z), q.setFromAxisAngle(sc.set(0, 1, 0), k * 6), sc.set(size, size * 0.8, size)); crown.setMatrixAt(i, m);
      crown.setColorAt(i, col.setHSL(0.27 + Math.abs(k) * 0.06, 0.42, 0.26 + Math.abs(k) * 0.08));
    });
    crown.castShadow = trunk.castShadow = true; this.group.add(crown, trunk);
  }

  /** The road under a point, if any: for the name on screen. */
  roadAt(x: number, z: number): Road | null { return this.index.nearest(x, z, 1)?.r ?? null; }
  /** Inside the playable area (the box the map was cut to, with a margin)? */
  within(x: number, z: number) { const b = this.bounds; return x > b.minX - 250 && x < b.maxX + 250 && z > b.minZ - 250 && z < b.maxZ + 250; }
  night(n: number) { this.facade.emissiveIntensity = n * 1.1; }
  /** Labels shrink to a readable size close up. */
  update(camera: THREE.Camera) {
    for (const s of this.labels) { const d = camera.position.distanceTo(s.position), k = Math.min(1, Math.max(0.25, d / 600)); const w = (s.material.map!.image as HTMLCanvasElement).width; s.scale.set((w / 5) * k, (76 / 5) * k, 1); }
  }
}
const LANE_W = (r: Road) => r.oneway ? (widthOf(r) - 1.2) / r.lanes : (widthOf(r) - 1.8) / r.lanes;
