// The player's car in Shin Sekai: the Doyoda Aldis from Straits Run (@thebooleanjulian/world), retuned for town driving.
import { TUNER, type VehicleSpec } from '@thebooleanjulian/world/vehicle/spec.ts';

/** Softer arcade settings, as the launch plan asks: gentler pull, a planted rear that doesn't swing round when you lift
 * mid-corner, smoother steering and a softer ride. Same body, wheels and engine sound as Straits Run's car. */
export const TOWN_CAR: VehicleSpec = {
  ...TUNER,
  id: 'aldis-town',
  // Straits Run 0.30 brought the Aldis itself down to about 100 kW, so the town tune now takes only 5% off its pull
  // (it was 42% of the old, far stronger engine). 0 to 60 km/h stays near 3.8 s, as before.
  torque: TUNER.torque.map(([rpm, nm]) => [rpm, Math.round(nm * 0.95)] as [number, number]),
  gripFront: 1.2, gripRear: 1.45, stiffness: 9,
  spring: 38000, damper: 3800,
  steerRate: 2.6, stability: 0.85,
  brakeForce: 17500, brakeFront: 0.66,
};
