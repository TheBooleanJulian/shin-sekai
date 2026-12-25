// The player's car in Shin Sekai: the Doyoda Aldis from Straits Run (@tbj/drive-core), retuned for town driving.
import { TUNER, type VehicleSpec } from '@thebooleanjulian/world/vehicle/spec.ts';

/** Softer arcade settings, as the launch plan asks: gentler pull, a planted rear that doesn't swing round when you lift
 * mid-corner, smoother steering and a softer ride. Same body, wheels and engine sound as Straits Run's car. */
export const TOWN_CAR: VehicleSpec = {
  ...TUNER,
  id: 'aldis-town',
  torque: TUNER.torque.map(([rpm, nm]) => [rpm, Math.round(nm * 0.42)] as [number, number]),
  gripFront: 1.2, gripRear: 1.45, stiffness: 9,
  spring: 38000, damper: 3800,
  steerRate: 2.6, stability: 0.85,
  brakeForce: 17500, brakeFront: 0.66,
};
