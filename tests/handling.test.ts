// The Aldis's softer town settings, checked on flat ground with the game's own physics. Straits Run's settings are the
// baseline: the town car should be calmer without losing the handbrake turn or tight steering.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TUNER } from '../packages/drive-core/src/vehicle/spec.ts';
import { TOWN_CAR } from '../src/town/car.ts';
import { PLAYER_CAR } from '../src/town/landmarks.ts';
import { free, STEP, track } from './drive.ts';

/** Largest angle between heading and travel after lifting off the throttle mid-corner at 70 km/h. */
async function liftOff(spec: typeof TUNER) {
  const d = await track(spec); let worst = 0;
  d.start(70); d.run(1, { ...free, steer: 0.7, throttle: 1 }); d.run(1.5, { ...free, steer: 0.7 }, () => { worst = Math.max(worst, d.drift()); });
  return worst;
}

test('the player drives the town settings', () => assert.equal(PLAYER_CAR, TOWN_CAR));

test('lifting off mid-corner no longer swings the rear round', async () => {
  assert.ok(await liftOff(TUNER) > 30, 'baseline changed: Straits Run\'s car used to slide here');
  const town = await liftOff(TOWN_CAR); assert.ok(town < 10, `${town.toFixed(1)} degrees`);
});

test('pulls away gently but still keeps up with town traffic', async () => {
  const d = await track(TOWN_CAR); let t = 0, at60 = 0;
  d.start(); d.run(10, { ...free, throttle: 1 }, () => { t += STEP; if (!at60 && d.car.telemetry.speed * 3.6 >= 60) at60 = t; });
  assert.ok(at60 > 3.3 && at60 < 6, `0 to 60 km/h in ${at60.toFixed(2)} s`);
});

test('stops from 60 km/h within 30 m', async () => {
  const d = await track(TOWN_CAR); d.start(60); const z = d.car.body.translation().z;
  d.run(5, { ...free, brake: 1 }); assert.ok(Math.abs(d.car.body.translation().z - z) < 30);
});

test('the handbrake turn and tight steering still work', async () => {
  const d = await track(TOWN_CAR); d.start(50); const y = d.yaw();
  d.run(1.2, { ...free, steer: 1, handbrake: true }); assert.ok(Math.abs(d.yaw() - y) > Math.PI / 3, 'handbrake turn too small');
  d.start(20); d.run(3, { ...free, steer: 1, throttle: 0.15 });
  const r = d.car.telemetry.speed / Math.abs(d.yawRate()); assert.ok(r < 7, `turning radius ${r.toFixed(1)} m at 20 km/h`);
});
