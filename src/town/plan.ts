// Pure planning for the town: no three.js, so the tests can run it. Works from public/map/sengkang.json.
// Everything here that isn't in the map data (widths, setbacks, block sizes and heights, trees) is invented.

export type XZ = [number, number];
export interface Road { id: number; name: string; ref: string; cls: string; oneway: boolean; lanes: number; level: number; pts: XZ[]; joins: number[] }
export interface Area { kind: 'park' | 'field' | 'water'; name: string; ring: XZ[] }
export interface River { name: string; width: number; pts: XZ[] }
export interface TownData {
  version: number;
  source: { dataset: string; provider: string; timestamp: string; licence: string; licenceUrl: string; attributionUrl: string };
  box: { south: number; west: number; north: number; east: number };
  roads: Road[]; junctions: [number, number, number][]; areas: Area[]; rivers: River[]; places: { id: string; at: XZ }[];
}
export interface Block { x: number; z: number; yaw: number; w: number; d: number; h: number; tone: number; kind: 'slab' | 'point' | 'landmark'; id?: string }

export const LANE = 3.4;
/** Paved width of a road: its lanes plus a little edge on each side. A two-way road's lanes are both directions together. */
export const widthOf = (r: Pick<Road, 'lanes' | 'oneway'>) => r.lanes * LANE + (r.oneway ? 1.2 : 1.8);

/** Line segments of every road, in 60 m cells, for distance checks. */
export class RoadIndex {
  readonly cell = 60;
  private grid = new Map<string, { r: Road; i: number }[]>();
  readonly roads: Road[];
  constructor(roads: Road[]) {
    this.roads = roads;
    for (const r of roads) for (let i = 1; i < r.pts.length; i++) {
      const [a, b] = [r.pts[i - 1], r.pts[i]], pad = widthOf(r) / 2;
      for (let x = Math.floor((Math.min(a[0], b[0]) - pad) / this.cell); x <= Math.floor((Math.max(a[0], b[0]) + pad) / this.cell); x++)
        for (let z = Math.floor((Math.min(a[1], b[1]) - pad) / this.cell); z <= Math.floor((Math.max(a[1], b[1]) + pad) / this.cell); z++) {
          const k = `${x},${z}`; let l = this.grid.get(k); if (!l) this.grid.set(k, (l = [])); l.push({ r, i });
        }
    }
  }
  /** The nearest road within `reach` metres of its edge, with the closest point and the direction along it. */
  nearest(x: number, z: number, reach = 0): { r: Road; i: number; gap: number; at: XZ; dir: XZ; t: number } | null {
    let best: ReturnType<RoadIndex['nearest']> = null; const span = Math.ceil(reach / this.cell);
    const cx = Math.floor(x / this.cell), cz = Math.floor(z / this.cell), seen = new Set<string>();
    for (let gx = cx - span - 1; gx <= cx + span + 1; gx++) for (let gz = cz - span - 1; gz <= cz + span + 1; gz++) for (const { r, i } of this.grid.get(`${gx},${gz}`) ?? []) {
      const key = `${r.id}:${i}`; if (seen.has(key)) continue; seen.add(key);
      const a = r.pts[i - 1], b = r.pts[i], dx = b[0] - a[0], dz = b[1] - a[1], len2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / len2)), px = a[0] + dx * t, pz = a[1] + dz * t;
      const gap = Math.hypot(x - px, z - pz) - widthOf(r) / 2, l = Math.sqrt(len2);
      if (gap <= reach && (!best || gap < best.gap)) best = { r, i, gap, at: [px, pz], dir: [dx / l, dz / l], t };
    }
    return best;
  }
  /** True if a rectangle comes within `clear` metres of any road's edge. */
  touches(b: Block, clear: number) {
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw), pts: XZ[] = [];
    for (let u = -1; u <= 1; u += 0.5) for (let v = -1; v <= 1; v += 0.5) pts.push([b.x + c * u * b.w / 2 - s * v * b.d / 2, b.z + s * u * b.w / 2 + c * v * b.d / 2]);
    return pts.some(([x, z]) => !!this.nearest(x, z, clear)) || !!this.nearest(b.x, b.z, clear + Math.max(b.w, b.d) / 2);
  }
}

const boxes = new WeakMap<XZ[], [number, number, number, number]>();
export function inside(p: XZ, ring: XZ[]) {
  let b = boxes.get(ring);
  if (!b) { b = [Infinity, Infinity, -Infinity, -Infinity]; for (const [x, z] of ring) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], z); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], z); } boxes.set(ring, b); }
  if (p[0] < b[0] || p[1] < b[1] || p[0] > b[2] || p[1] > b[3]) return false;
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if (zi > p[1] !== zj > p[1] && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
}

/** Corners of a block, anticlockwise. */
export function corners(b: Pick<Block, 'x' | 'z' | 'yaw' | 'w' | 'd'>): XZ[] {
  const c = Math.cos(b.yaw), s = Math.sin(b.yaw), hw = b.w / 2, hd = b.d / 2;
  return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([u, v]) => [b.x + c * u - s * v, b.z + s * u + c * v] as XZ);
}
/** Do two rectangles overlap, with `gap` metres to spare? Separating axis test. */
export function overlap(a: Block, b: Block, gap = 0) {
  const grow = (q: Block): Block => ({ ...q, w: q.w + gap, d: q.d + gap }), A = corners(grow(a)), B = corners(b);
  for (const poly of [A, B]) for (let i = 0; i < 4; i++) {
    const p = poly[i], q = poly[(i + 1) % 4], nx = q[1] - p[1], nz = p[0] - q[0];
    const pa = A.map(v => v[0] * nx + v[1] * nz), pb = B.map(v => v[0] * nx + v[1] * nz);
    if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false;
  }
  return true;
}

/** Small deterministic random numbers from a position, so the town comes out the same every time. */
export function rand(x: number, z: number, k = 0) {
  let h = Math.imul(Math.round(x * 10) ^ 0x9e3779b1, 0x85ebca6b) ^ Math.imul(Math.round(z * 10) + k * 7919, 0xc2b2ae35);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/** Landmarks' stand-in buildings until they are modelled: footprint, height and colour by kind. */
export const LANDMARK_SHAPE: Record<string, { w: number; d: number; h: number; tone: number } | null> = {
  station: { w: 130, d: 38, h: 14, tone: 0xd8dde3 }, mall: { w: 120, d: 85, h: 26, tone: 0xe9e4da }, hospital: { w: 120, d: 70, h: 48, tone: 0xf2f2ef },
  sports: { w: 95, d: 70, h: 16, tone: 0xc9d4db }, civic: { w: 50, d: 36, h: 13, tone: 0xe2d7c4 }, park: null, water: null,
};

/** HDB-like blocks along both sides of the roads, kept off roads, parks, water and the landmarks' plots. */
export function planBlocks(town: TownData, kinds: Record<string, string>, opts = { max: 2400 }): Block[] {
  const index = new RoadIndex(town.roads), out: Block[] = [], cell = 80, grid = new Map<string, Block[]>();
  const blocked = (p: XZ) => town.areas.some(a => inside(p, a.ring));
  const near = (b: Block) => { const r: Block[] = []; const cx = Math.floor(b.x / cell), cz = Math.floor(b.z / cell); for (let x = cx - 1; x <= cx + 1; x++) for (let z = cz - 1; z <= cz + 1; z++) r.push(...(grid.get(`${x},${z}`) ?? [])); return r; };
  const add = (b: Block) => { out.push(b); const k = `${Math.floor(b.x / cell)},${Math.floor(b.z / cell)}`; let l = grid.get(k); if (!l) grid.set(k, (l = [])); l.push(b); };
  const fits = (b: Block, clear: number) => !index.touches(b, clear) && !corners(b).some(blocked) && !blocked([b.x, b.z]) && !near(b).some(o => overlap(b, o, 8));

  // Landmarks first, set back from the nearest road and turned to face it.
  for (const p of town.places) {
    const shape = LANDMARK_SHAPE[kinds[p.id] ?? ''];
    if (!shape) continue;
    const road = index.nearest(p.at[0], p.at[1], 400), yaw = road ? Math.atan2(road.dir[1], road.dir[0]) : 0;
    // The nearest spot that clears the roads, searched in rings of 8 m out to 200 m. None: the label stands alone.
    const spot = (): Block | null => {
      for (let r = 0; r <= 200; r += 8) for (let k = 0, n = Math.max(1, Math.round((2 * Math.PI * r) / 8)); k < n; k++) {
        const a = (k / n) * Math.PI * 2, b: Block = { x: p.at[0] + Math.cos(a) * r, z: p.at[1] + Math.sin(a) * r, yaw, ...shape, kind: 'landmark', id: p.id };
        if (fits(b, 6)) return b;
      }
      return null;
    };
    const b = spot(); if (b) add(b);
  }
  // Then rows of blocks along each road, on both sides, in two rows.
  for (const r of town.roads) {
    if (r.cls.endsWith('_link')) continue;
    const half = widthOf(r) / 2;
    for (let i = 1; i < r.pts.length && out.length < opts.max; i++) {
      const a = r.pts[i - 1], b = r.pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 20) continue;
      const tx = (b[0] - a[0]) / len, tz = (b[1] - a[1]) / len, yaw = Math.atan2(tz, tx);
      for (let s = 18; s < len - 10; s += 34) for (const side of [-1, 1]) for (const row of [0, 1]) {
        const k = rand(a[0] + tx * s, a[1] + tz * s, side * 3 + row), point = k < 0.3;
        const w = point ? 26 : 44 + Math.round(k * 24), d = point ? 26 : 15, set = half + 20 + row * 62 + k * 8;
        const storeys = point ? 16 + Math.floor(rand(a[0], s, 5) * 14) : 12 + Math.floor(rand(s, a[1], 6) * 10);
        const blk: Block = { x: a[0] + tx * s - tz * side * (set + d / 2), z: a[1] + tz * s + tx * side * (set + d / 2), yaw: point ? yaw + 0.3 * (k - 0.5) : yaw, w, d, h: 3.5 + storeys * 2.8, tone: Math.floor(rand(s, side, row) * 6), kind: point ? 'point' : 'slab' };
        if (fits(blk, 14)) add(blk);
      }
    }
  }
  return out;
}

/** Tree positions: along the roads' verges and scattered through the parks. */
export function planTrees(town: TownData, blocks: Block[], opts = { max: 9000 }): XZ[] {
  const index = new RoadIndex(town.roads), out: XZ[] = [], water = town.areas.filter(a => a.kind === 'water'), parks = town.areas.filter(a => a.kind === 'park');
  const clearOf = (p: XZ) => !water.some(a => inside(p, a.ring)) && !blocks.some(b => Math.abs(b.x - p[0]) < b.w && Math.abs(b.z - p[1]) < b.w && overlap({ ...b }, { x: p[0], z: p[1], yaw: 0, w: 3, d: 3, h: 0, tone: 0, kind: 'point' }, 2));
  for (const r of town.roads) {
    if (r.cls.endsWith('_link')) continue;
    const off = widthOf(r) / 2 + 3.2;
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / (len || 1), tz = (b[1] - a[1]) / (len || 1);
      for (let s = 9; s < len - 6 && out.length < opts.max; s += 16) for (const side of [-1, 1]) {
        const p: XZ = [a[0] + tx * s - tz * side * off, a[1] + tz * s + tx * side * off];
        if (!index.nearest(p[0], p[1], 1.5) && clearOf(p)) out.push(p);
      }
    }
  }
  for (const a of parks) {
    let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity; for (const [x, z] of a.ring) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z); }
    for (let x = minX; x < maxX && out.length < opts.max; x += 18) for (let z = minZ; z < maxZ; z += 18) {
      const p: XZ = [x + (rand(x, z, 1) - 0.5) * 12, z + (rand(x, z, 2) - 0.5) * 12];
      if (rand(x, z, 3) < 0.55 && inside(p, a.ring) && !index.nearest(p[0], p[1], 3) && clearOf(p)) out.push(p);
    }
  }
  return out;
}

/** Where to start: on the road nearest the given point, in the left-hand lane, facing along it. */
export function startOn(town: TownData, near: XZ): { x: number; z: number; tx: number; tz: number; road: Road } | null {
  const hit = new RoadIndex(town.roads.filter(r => !r.cls.endsWith('_link'))).nearest(near[0], near[1], 2000);
  if (!hit) return null;
  const { r, at, dir } = hit, lane = r.oneway ? 0 : LANE / 2; // left-hand traffic: the left half of a two-way road
  // Left of travel is (tz, -tx) with x east and z south.
  return { x: at[0] + dir[1] * lane, z: at[1] - dir[0] * lane, tx: dir[0], tz: dir[1], road: r };
}

/** Where a water edge needs a wall: every edge piece except where a road crosses it (a bridge). */
export function waterWalls(town: TownData): [XZ, XZ][] {
  const index = new RoadIndex(town.roads), out: [XZ, XZ][] = [];
  for (const a of town.areas) if (a.kind === 'water') for (let i = 0; i < a.ring.length; i++) {
    const p = a.ring[i], q = a.ring[(i + 1) % a.ring.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(len / 6));
    let from: XZ | null = null;
    for (let k = 0; k <= n; k++) {
      const s: XZ = [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n], road = !!index.nearest(s[0], s[1], 2);
      if (!road && !from) from = s;
      if ((road || k === n) && from) { const end: XZ = road ? [p[0] + ((q[0] - p[0]) * (k - 1)) / n, p[1] + ((q[1] - p[1]) * (k - 1)) / n] : s; if (Math.hypot(end[0] - from[0], end[1] - from[1]) > 0.5) out.push([from, end]); from = null; }
    }
  }
  return out;
}
