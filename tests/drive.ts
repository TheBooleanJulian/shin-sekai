// Drives a car on flat ground without a browser, for the handling tests. Same physics and time step as the game.
import RAPIER from '@dimforge/rapier3d-compat';
import { GROUP } from '../packages/straits-run/src/roads/collision.ts';
import { Car, rotate, type Controls } from '../packages/straits-run/src/vehicle/car.ts';
import type { VehicleSpec } from '../packages/straits-run/src/vehicle/spec.ts';

export const STEP = 1 / 120;
const KMH = 1 / 3.6;

export async function track(spec: VehicleSpec) {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 }); world.timestep = STEP;
  const ground = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  world.createCollider(RAPIER.ColliderDesc.cuboid(5000, 1, 5000).setTranslation(0, -1, 0).setCollisionGroups(GROUP.floor).setFriction(0.5), ground);
  const car = new Car(world, spec);
  const run = (seconds: number, controls: Controls | ((t: number) => Controls), each?: () => void) => {
    for (let t = 0; t < seconds; t += STEP) { car.update(STEP, typeof controls === 'function' ? controls(t) : controls); world.step(); each?.(); }
  };
  const yaw = () => { const f = rotate(car.body.rotation(), { x: 0, y: 0, z: -1 }); return Math.atan2(-f.x, -f.z); };
  const yawRate = () => car.body.angvel().y;
  /** The angle between where the car points and where it is going, in degrees. */
  const drift = () => { const v = car.body.linvel(), s = Math.hypot(v.x, v.z); return s < 2 ? 0 : Math.abs(Math.atan2(car.telemetry.lateral, Math.abs(car.telemetry.forward))) * 180 / Math.PI; };
  /** Places the car on the ground, settled, rolling north at the given speed. */
  const start = (kmh = 0) => { car.place(0, 0, 0, 0, -1, kmh * KMH); run(0.5, { steer: 0, throttle: 0, brake: 0, handbrake: false }); if (kmh) car.body.setLinvel({ x: 0, y: 0, z: -kmh * KMH }, true); };
  return { car, world, run, yaw, yawRate, drift, start };
}

export const free: Controls = { steer: 0, throttle: 0, brake: 0, handbrake: false };
