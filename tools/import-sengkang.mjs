// Turns an OpenStreetMap extract of Sengkang into public/map/sengkang.json: the town's major roads with their real names,
// junctions, parks, water and the positions of the landmarks in tools/landmarks.json. Node standard library only.
// Usage: npm run import:sengkang  (reads data/source/osm-sengkang.json, saved from tools/osm-sengkang-query.txt)
//        node tools/import-sengkang.mjs <extract.json> <out.json>   (used by the tests)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svy21 } from '../packages/drive-core/tools/svy21.mjs';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const config = JSON.parse(readFileSync(here('./sengkang.config.json'), 'utf8'));
const marks = JSON.parse(readFileSync(here('./landmarks.json'), 'utf8')).landmarks;

/** Origin: the middle of the box, so coordinates stay small. x is east, z is south (as in Straits Run), in metres. */
export function frame(box) {
  const [e0, n0] = svy21((box.south + box.north) / 2, (box.west + box.east) / 2);
  const round = v => Math.round(v * 10) / 10;
  return g => { const [e, n] = svy21(g.lat, g.lon); return [round(e - e0), round(n0 - n)]; };
}

const ROAD_LEVEL = t => t.tunnel === 'yes' ? -1 : t.bridge && t.bridge !== 'no' ? Math.max(1, Number(t.layer) || 1) : 0;
/** Lanes in the direction(s) a way carries: tagged lanes, or a sensible guess for its class. */
function lanes(t, oneway) {
  const n = Number(t.lanes);
  if (n > 0) return Math.min(oneway ? 6 : 8, n);
  const guess = { trunk: 3, primary: 3, secondary: 2, tertiary: 2 }[t.highway?.replace('_link', '')] ?? 1;
  return t.highway?.endsWith('_link') ? 1 : oneway ? guess : 2;
}

/** Joins member ways of a multipolygon (or plain closed ways) into closed rings. */
function rings(lines) {
  const out = [], open = lines.map(l => [...l]).filter(l => l.length > 1), same = (a, b) => Math.abs(a[0] - b[0]) < 0.05 && Math.abs(a[1] - b[1]) < 0.05;
  while (open.length) {
    let ring = open.shift(), grew = true;
    while (!same(ring[0], ring.at(-1)) && grew) {
      grew = false;
      for (let i = 0; i < open.length; i++) {
        const l = open[i];
        if (same(ring.at(-1), l[0])) ring = ring.concat(l.slice(1));
        else if (same(ring.at(-1), l.at(-1))) ring = ring.concat(l.slice(0, -1).reverse());
        else if (same(ring[0], l.at(-1))) ring = l.concat(ring.slice(1));
        else if (same(ring[0], l[0])) ring = l.slice(1).reverse().concat(ring);
        else continue;
        open.splice(i, 1); grew = true; break;
      }
    }
    if (same(ring[0], ring.at(-1)) && ring.length > 3) out.push(ring.slice(0, -1));
  }
  return out;
}
const centroid = pts => { let x = 0, z = 0; for (const p of pts) { x += p[0]; z += p[1]; } return [Math.round(x / pts.length), Math.round(z / pts.length)]; };
const area = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); };

export function importSengkang(raw, cfg = config, landmarks = marks) {
  const xz = frame(cfg.box), classes = new Set(cfg.classes), always = new Set(cfg.alwaysNames);
  const ways = raw.elements.filter(e => e.type === 'way' && e.geometry?.length > 1);

  // 1. Roads: the major classes, plus named town roads the GDD lists whatever their class.
  const kept = ways.filter(w => w.tags?.highway && (classes.has(w.tags.highway) || always.has(w.tags.name)) && w.tags.area !== 'yes');
  const uses = new Map(); for (const w of kept) for (const n of w.nodes) uses.set(n, (uses.get(n) ?? 0) + 1);
  const roads = kept.map(w => {
    const t = w.tags, oneway = t.oneway === 'yes' || t.oneway === '1' || t.highway.endsWith('_link') && t.oneway !== 'no' || t.junction === 'roundabout';
    const pts = w.geometry.map(xz), reverse = t.oneway === '-1';
    return { id: w.id, name: t.name ?? '', ref: t.ref ?? '', cls: t.highway, oneway: oneway || reverse, lanes: lanes(t, oneway || reverse), level: ROAD_LEVEL(t), pts: reverse ? pts.reverse() : pts,
      // Where this road meets another kept road: point indices, so the game can join surfaces and stop markings there.
      joins: w.nodes.map((n, i) => uses.get(n) > 1 ? i : -1).filter(i => i >= 0).map(i => reverse ? w.nodes.length - 1 - i : i) };
  });
  const junctions = [], seen = new Set();
  for (const w of kept) w.nodes.forEach((n, i) => { if (uses.get(n) > 1 && !seen.has(n)) { seen.add(n); junctions.push([...xz(w.geometry[i]), uses.get(n)]); } });

  // 2. Parks and water, as closed rings; rivers drawn as lines become ribbons in the game.
  const isPark = t => /^(park|garden|nature_reserve|pitch|stadium|playground|sports_centre)$/.test(t.leisure ?? '');
  const isWater = t => t.natural === 'water' || t.waterway === 'riverbank' || /^(reservoir|basin)$/.test(t.landuse ?? '');
  const areas = [];
  const addArea = (t, lines) => { const kind = isWater(t) ? 'water' : isPark(t) ? (t.leisure === 'park' || t.leisure === 'garden' || t.leisure === 'nature_reserve' ? 'park' : 'field') : null; if (!kind) return; for (const r of rings(lines)) if (area(r) > 400) areas.push({ kind, name: t.name ?? '', ring: r }); };
  for (const w of ways) if (w.tags && !w.tags.highway && w.nodes[0] === w.nodes.at(-1)) addArea(w.tags, [w.geometry.map(xz)]);
  for (const r of raw.elements.filter(e => e.type === 'relation' && e.members))
    addArea(r.tags ?? {}, r.members.filter(m => m.type === 'way' && m.role !== 'inner' && m.geometry?.length > 1).map(m => m.geometry.map(xz)));
  const rivers = ways.filter(w => /^(river|canal)$/.test(w.tags?.waterway ?? '')).map(w => ({ name: w.tags.name ?? '', width: Number(w.tags.width) || (w.tags.waterway === 'river' ? 24 : 12), pts: w.geometry.map(xz) }));

  // 3. Landmark positions, from our own list of what to look for.
  const features = raw.elements.filter(e => e.tags && (e.type === 'node' ? e.lat !== undefined : e.geometry?.length || e.members));
  const where = e => e.type === 'node' ? xz(e) : e.geometry ? centroid(e.geometry.map(xz)) : centroid(e.members.flatMap(m => (m.geometry ?? []).map(xz)));
  const places = [], missing = [];
  for (const l of landmarks) {
    const hit = l.match.map(m => features.find(e => e.tags[m.key] === m.value && new RegExp(m.name, 'i').test(e.tags.name ?? ''))).find(Boolean);
    if (hit) places.push({ id: l.id, at: where(hit) }); else missing.push(l.id);
  }

  const names = new Set(roads.map(r => r.name));
  return {
    file: {
      version: 1,
      source: { dataset: 'OpenStreetMap', provider: 'OpenStreetMap contributors', timestamp: raw.osm3s?.timestamp_osm_base ?? '', licence: 'Open Database Licence 1.0', licenceUrl: 'https://opendatacommons.org/licenses/odbl/1-0/', attributionUrl: 'https://www.openstreetmap.org/copyright' },
      box: cfg.box, roads, junctions, areas, rivers, places,
    },
    report: { roads: roads.length, km: roads.reduce((s, r) => s + r.pts.reduce((d, p, i) => i ? d + Math.hypot(p[0] - r.pts[i - 1][0], p[1] - r.pts[i - 1][1]) : 0, 0), 0) / 1000, junctions: junctions.length, parks: areas.filter(a => a.kind !== 'water').length, water: areas.filter(a => a.kind === 'water').length, rivers: rivers.length, places: places.length,
      missingCorridors: cfg.corridors.filter(n => !names.has(n)), missingLandmarks: missing },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = process.argv[2] ?? here('../data/source/osm-sengkang.json'), out = process.argv[3] ?? here('../public/map/sengkang.json');
  let raw; try { raw = JSON.parse(readFileSync(src, 'utf8')); } catch (e) { console.error(`Can't read ${src}. Run the query in tools/osm-sengkang-query.txt at an Overpass server (for example overpass-turbo.eu, Export > raw data) and save the answer there.`); process.exit(1); }
  const { file, report } = importSengkang(raw);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(file).replaceAll('{"id"', '\n{"id"') + '\n');
  console.log(`${report.roads} road pieces, ${report.km.toFixed(1)} km, ${report.junctions} junctions, ${report.parks} parks and fields, ${report.water} water areas, ${report.rivers} rivers, ${report.places} landmarks`);
  if (report.missingCorridors.length) console.log(`Not found in the extract (check the box or the names): ${report.missingCorridors.join(', ')}`);
  if (report.missingLandmarks.length) console.log(`Landmarks not found: ${report.missingLandmarks.join(', ')}`);
}
