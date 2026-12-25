// A small made-up Sengkang in OpenStreetMap's Overpass format, in metres from the box's centre (x east, z south).
// It is not real map data: only enough to test the importer and the town planner.
const LAT0 = (1.372 + 1.41) / 2, LON0 = (103.862 + 103.912) / 2;
const geo = ([x, z]: [number, number]) => ({ lat: LAT0 - z / 110574, lon: LON0 + x / (111320 * Math.cos((LAT0 * Math.PI) / 180)) });

let next = 1;
const ids = new Map<string, number>();
/** Same key, same node: that is how ways share a junction. */
const node = (x: number, z: number) => { const k = `${x},${z}`; if (!ids.has(k)) ids.set(k, next++); return ids.get(k)!; };
const way = (id: number, tags: Record<string, string>, pts: [number, number][]) => ({ type: 'way', id, tags, nodes: pts.map(p => node(...p)), geometry: pts.map(geo) });

export function miniSengkang() {
  next = 1; ids.clear();
  const xs = (z: number, from: number, to: number, at: number[]) => [from, ...at, to].map(x => [x, z] as [number, number]);
  return {
    osm3s: { timestamp_osm_base: '2026-12-23T00:00:00Z' },
    elements: [
      // A dual carriageway east-west: eastbound keeps left, so it is the northern one (smaller z).
      way(101, { highway: 'primary', name: 'Sengkang East Way', oneway: 'yes', lanes: '3' }, xs(-8, -800, 800, [-450, 0])),
      way(102, { highway: 'primary', name: 'Sengkang East Way', oneway: 'yes', lanes: '3' }, xs(8, 800, -800, [0, -450])),
      // A two-way road north-south across it.
      way(103, { highway: 'secondary', name: 'Sengkang East Road', lanes: '4' }, [[0, -600], [0, -8], [0, 8], [0, 600]]),
      // A road over the water, on a bridge.
      way(104, { highway: 'tertiary', name: 'Anchorvale Road' }, [[-450, -8], [-450, 8], [-450, 90]]),
      way(105, { highway: 'tertiary', name: 'Anchorvale Road', bridge: 'yes', layer: '1' }, [[-450, 90], [-450, 410]]),
      way(106, { highway: 'tertiary', name: 'Anchorvale Road' }, [[-450, 410], [-450, 600]]),
      // A residential street that should be left out, and one the GDD names that should be kept.
      way(107, { highway: 'residential', name: 'Some Lane' }, [[200, 100], [400, 100]]),
      way(108, { highway: 'residential', name: 'Sengkang Central' }, [[0, 300], [300, 300]]),
      // A park, and water drawn as a multipolygon of two halves.
      way(201, { leisure: 'park', name: 'Sengkang Riverside Park' }, [[200, -400], [500, -400], [500, -150], [200, -150], [200, -400]]),
      way(301, {}, [[-600, 100], [-300, 100], [-300, 400]]),
      way(302, {}, [[-300, 400], [-600, 400], [-600, 100]]),
      { type: 'relation', id: 401, tags: { type: 'multipolygon', natural: 'water', name: 'Sungei Punggol' }, members: [
        { type: 'way', ref: 301, role: 'outer', geometry: [[-600, 100], [-300, 100], [-300, 400]].map(p => geo(p as [number, number])) },
        { type: 'way', ref: 302, role: 'outer', geometry: [[-300, 400], [-600, 400], [-600, 100]].map(p => geo(p as [number, number])) }] },
      // Landmarks: the station as a node, the mall as an outline.
      { type: 'node', id: 501, tags: { railway: 'station', name: 'Sengkang' }, ...geo([60, 60]) },
      way(502, { shop: 'mall', name: 'Compass One' }, [[90, 90], [170, 90], [170, 150], [90, 150], [90, 90]]),
    ],
  };
}
