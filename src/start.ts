// Where a drive starts and how the car is put on a road, the way Straits Run does it (its src/main.ts, putAt and inTown).
// No browser APIs here, so the tests can check it on the real map.
import { placeOf } from '@tbj/straits-run/game/places.ts';
import { EDGE, LANE_W } from '@tbj/straits-run/game/streets.ts';
import { frameAt, levelAt, type Frame, type Strip, type StripIndex } from '@tbj/straits-run/roads/strip.ts';
import type { Car } from '@tbj/straits-run/vehicle/car.ts';

/** A spot on a road: the strip, metres along it, and on a two-way street whether the car faces against the strip's direction. */
export interface OnRoad { strip: Strip; s: number; back?: boolean }

/** Straits Run's own start in Sengkang town (its "Sengkang East Way" start place), so both games begin on the same spot. */
export function startSpot(): { x: number; z: number; name: string } {
  const st = placeOf('sengkang-town').street; if (!st) throw new Error("Straits Run's places no longer list a Sengkang street start");
  return st;
}

/** The road nearest a point, preferring the named street. The map squares round it must be loaded. */
export function onStreet(all: StripIndex, x: number, z: number, name?: string): OnRoad | null {
  const hits = all.at(x, z, 40).filter(h => !name || h.strip.street?.name === name).sort((a, b) => Math.abs(a.lateral) - Math.abs(b.lateral));
  return hits[0] ? { strip: hits[0].strip, s: hits[0].s } : null;
}

/** Puts the car on the road: on a two-way street, in the lane next to the middle on the left, facing the way it was going. */
export function placeOnRoad(car: Car, at: OnRoad): Frame {
  const f = frameAt(at.strip, at.s), st = at.strip.street, i = Math.max(0, at.strip.s.findIndex(v => v >= at.s)), way = st && at.back ? -1 : 1;
  const mid = st && !st.one ? -f.half + EDGE + st.f[i] * LANE_W : 0, lat = st ? (st.one ? 0 : mid - (way * LANE_W) / 2) : 0, px = f.x - f.tz * lat, pz = f.z + f.tx * lat;
  car.place(px, levelAt(at.strip, f, px, pz), pz, f.tx * way, f.tz * way); return f;
}
