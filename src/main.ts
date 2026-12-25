// Shin Sekai, step 2 of the launch plan: Sengkang you can drive, with MUSEKU beside you.
// Driving, camera, controls, sound and sky come from @tbj/drive-core, a pinned copy of Straits Run's shared code.
import './ui/style.css';
import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { CarSound } from '@tbj/drive-core/audio/carsound.ts';
import { ENGINES } from '@tbj/drive-core/audio/synth.ts';
import { ChaseCamera } from '@tbj/drive-core/core/chase.ts';
import { loadSettings, QUALITY, saveSettings, TIMES, type Preset, type Time } from '@tbj/drive-core/core/quality.ts';
import { Sky } from '@tbj/drive-core/core/sky.ts';
import { Input } from '@tbj/drive-core/input/input.ts';
import { Car, rotate } from '@tbj/drive-core/vehicle/car.ts';
import { CarModel } from '@tbj/drive-core/vehicle/model.ts';
import { Skids } from '@tbj/drive-core/vehicle/skids.ts';
import { Museku } from './companion/museku.ts';
import { LANDMARKS, PLAYER_CAR, SILVER } from './town/landmarks.ts';
import { startOn, type TownData, type XZ } from './town/plan.ts';
import { Town } from './town/scene.ts';
import { TownMap } from './ui/townmap.ts';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const STEP = 1 / 120;

/** ?map=test loads the made-up layout from the tests (npm run build:test-map), for trying the game without the real map. */
async function loadTown(name: string): Promise<TownData | null> {
  const r = await fetch(`/map/${name === 'test' ? 'test' : 'sengkang'}.json`);
  if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return null;
  return r.json();
}

function credits(src: TownData['source']) {
  for (const id of ['credit', 'credit2']) {
    const link = (href: string, textContent: string) => Object.assign(document.createElement('a'), { href, textContent, target: '_blank', rel: 'noopener' });
    $(id).append('Map data © ', link(src.attributionUrl, src.provider), ', available under the ', link(src.licenceUrl, src.licence), '. ', link('https://github.com/TheBooleanJulian/shin-sekai/tree/dev/public/map', 'Get the map data'), '. Buildings, trees and road widths are invented.');
  }
}

async function boot() {
  await RAPIER.init();
  const settings = loadSettings(), params = new URLSearchParams(location.search), data = await loadTown(params.get('map') ?? '');
  if (!data) { $('status').textContent = "Sengkang's road data isn't built yet: see \"Map data\" in the README. To try the game on a made-up test layout, add ?map=test to the address."; return; }
  credits(data.source);

  const canvas = $<HTMLCanvasElement>('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: QUALITY[settings.quality].antialias, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), sky = new Sky(scene, renderer), { sun, fog } = sky, sc = sun.shadow.camera;
  sc.left = sc.bottom = -80; sc.right = sc.top = 80; sc.near = 10; sc.far = 400; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;

  const physics = new RAPIER.World({ x: 0, y: -9.81, z: 0 }); physics.timestep = STEP;
  const town = new Town(data, LANDMARKS, physics); scene.add(town.group);
  const labels = Object.fromEntries(LANDMARKS.map(l => [l.id, l.label])), map = new TownMap(data, labels);
  const car = new Car(physics, PLAYER_CAR), model = new CarModel(PLAYER_CAR, SILVER), chase = new ChaseCamera(), skids = new Skids();
  scene.add(model.group, skids.mesh);
  const museku = new Museku(); scene.add(museku.group); void museku.load();

  // Start on the road nearest the interchange, or nearest the given spot: ?at=x,z (metres from the map's centre).
  const asked = params.get('at')?.split(',').map(Number), centre = data.places.find(p => p.id === 'interchange')?.at ?? [0, 0];
  const spawn = startOn(data, (asked?.length === 2 && asked.every(Number.isFinite) ? asked : centre) as XZ);
  const now = { p: new THREE.Vector3(), q: new THREE.Quaternion() }, old = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  const read = () => { const p = car.body.translation(), q = car.body.rotation(); now.p.set(p.x, p.y, p.z); now.q.set(q.x, q.y, q.z, q.w); };
  let last = spawn ? { x: spawn.x, z: spawn.z, tx: spawn.tx, tz: spawn.tz } : { x: 0, z: 0, tx: 0, tz: -1 }, sinceRoad = 0;
  const putAt = (at: typeof last) => { car.place(at.x, 0, at.z, at.tx, at.tz); physics.step(); read(); old.p.copy(now.p); old.q.copy(now.q); chase.snap(); skids.lift(); };

  let sound: CarSound | null = null, muted = false, playing = false, paused = true, hit = 0, scrape = false, backing = 0;
  const menu = $<HTMLDialogElement>('menu'), sheet = $<HTMLDialogElement>('atlas');
  const open = (d: HTMLDialogElement) => { if (!playing) return false; if (d.open) { d.close(); return false; } if (document.querySelector('dialog[open]')) return false; paused = true; input.clear(); d.showModal(); return true; };
  const facingNow = () => { const f = rotate(car.body.rotation(), { x: 0, y: 0, z: -1 }); return Math.atan2(-f.x, -f.z); };
  let zoom = 3200; const drawAtlas = () => map.draw($<HTMLCanvasElement>('atlas-view'), now.p.x, now.p.z, facingNow(), zoom, true);
  const showMap = () => { if (open(sheet)) { drawAtlas(); $('atlas-close').focus(); } };
  $('map-open').onclick = showMap; $('atlas-close').onclick = () => sheet.close();
  $('atlas-in').onclick = () => { zoom = Math.max(600, zoom / 1.6); drawAtlas(); }; $('atlas-out').onclick = () => { zoom = Math.min(9000, zoom * 1.6); drawAtlas(); };
  sheet.addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat) { e.preventDefault(); e.stopPropagation(); sheet.close(); } });
  for (const d of [menu, sheet]) d.addEventListener('close', () => { paused = false; canvas.focus(); });
  const input = new Input($('app'), { reset: () => { if (playing && !paused) putAt(last); }, pause: () => { open(menu); }, debug: () => { $('debug').hidden = !$('debug').hidden; }, mute: () => { muted = !muted; sound?.setVolume(muted ? 0 : settings.volume); }, map: showMap, camera: () => chase.next(), signal: () => {} });
  $('camera').onclick = () => { chase.next(); canvas.focus(); };

  const apply = () => {
    const q = QUALITY[settings.quality]; renderer.setPixelRatio(Math.min(devicePixelRatio, q.pixelRatio)); renderer.shadowMap.enabled = sun.castShadow = q.shadows > 0;
    if (q.shadows && sun.shadow.mapSize.x !== q.shadows) { sun.shadow.map?.dispose(); sun.shadow.map = null; sun.shadow.mapSize.set(q.shadows, q.shadows); }
    fog.near = q.draw * 0.3; fog.far = q.draw * 0.98; input.sensitivity = settings.steer; resize();
  };
  const setTime = (t: Time) => { sky.set(t); const n = sky.look.night; town.night(n); model.night(n); };
  const resize = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); chase.camera.aspect = w / h; chase.camera.updateProjectionMatrix(); };
  addEventListener('resize', resize);
  const touch = (on: boolean) => document.documentElement.classList.toggle('touch', on);
  touch(matchMedia('(pointer: coarse)').matches); addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touch(true); }); addEventListener('keydown', () => touch(false));
  const quality = $<HTMLSelectElement>('quality'), sens = $<HTMLInputElement>('sens'), time = $<HTMLSelectElement>('time'), volume = $<HTMLInputElement>('volume');
  quality.value = settings.quality; sens.value = String(settings.steer); volume.value = String(settings.volume);
  const askedTime = params.get('time') as Time; if (TIMES.includes(askedTime)) settings.time = askedTime; time.value = settings.time;
  quality.onchange = () => { settings.quality = quality.value as Preset; saveSettings(settings); apply(); };
  sens.oninput = () => { settings.steer = Number(sens.value); saveSettings(settings); apply(); };
  time.onchange = () => { settings.time = time.value as Time; saveSettings(settings); setTime(settings.time); };
  volume.oninput = () => { settings.volume = Number(volume.value); muted = false; saveSettings(settings); sound?.setVolume(settings.volume); };
  $('pause').onclick = () => { open(menu); }; $('resume').onclick = () => menu.close(); $('reset').onclick = () => putAt(last);
  $('home').onclick = () => { if (spawn) putAt({ x: spawn.x, z: spawn.z, tx: spawn.tx, tz: spawn.tz }); menu.close(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing && !paused) open(menu); });

  putAt(last); apply(); setTime(settings.time);
  let acc = 0, before = performance.now(), hudAt = 0; const pos = new THREE.Vector3(), rot = new THREE.Quaternion(), frames: number[] = [];
  const frame = (t: number) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, (t - before) / 1000)); if (t > before) { frames.push(t - before); if (frames.length > 240) frames.shift(); } before = t;
    if (!paused) {
      input.update(dt); acc += dt;
      while (acc >= STEP) { old.p.copy(now.p); old.q.copy(now.q); car.update(STEP, input.controls); skids.update(car.telemetry); const was = car.body.linvel(); physics.step(); const is = car.body.linvel(); hit = Math.max(hit, Math.hypot(is.x - was.x, is.z - was.z)); read(); acc -= STEP; }
      scrape = false; const shell = car.body.collider(0); physics.contactPairsWith(shell, o => physics.contactPair(shell, o, m => { if (m.numContacts() > 0) scrape = true; }));
      // Remember the last spot on a road, facing along it, for R. Off the map or upside down for 2.5 s: back there.
      const road = town.index.nearest(now.p.x, now.p.z, 0), upright = rotate(car.body.rotation(), { x: 0, y: 1, z: 0 }).y > 0.4;
      if (road && upright && car.telemetry.speed > 2) { const v = car.body.linvel(), sgn = Math.sign(v.x * road.dir[0] + v.z * road.dir[1]) || 1; last = { x: now.p.x, z: now.p.z, tx: road.dir[0] * sgn, tz: road.dir[1] * sgn }; }
      if (!upright || !town.within(now.p.x, now.p.z) || now.p.y < -5) { if ((sinceRoad += dt) > 2.5) { putAt(last); sinceRoad = 0; } } else sinceRoad = 0;
    }
    const k = paused ? 1 : acc / STEP; pos.lerpVectors(old.p, now.p, k); rot.slerpQuaternions(old.q, now.q, k);
    model.group.position.copy(pos); model.group.quaternion.copy(rot);
    const tel = car.telemetry, fwd = rotate(rot, { x: 0, y: 0, z: -1 }), yaw = Math.atan2(-fwd.x, -fwd.z);
    model.update(car.anchors, tel.compression, tel.steer, tel.forward, tel.brake > 0.05, paused ? 0 : dt, { left: false, right: false, reverse: tel.gear < 0 });
    if (!paused) backing = tel.gear < 0 && tel.forward < 0.3 ? backing + dt : 0;
    chase.update(dt, pos, yaw, tel.speed, input.look, 3, backing > 0.25);
    sky.update(pos, 1, t / 1000); museku.update(paused ? 0 : dt, pos, yaw, tel.speed); town.update(chase.camera);
    if (sound) {
      sound.setLive(playing && !paused);
      if (!paused) sound.update(dt, { rpm: tel.rpm, idle: PLAYER_CAR.idle, redline: PLAYER_CAR.redline, throttle: tel.throttle, gear: tel.gear, speed: tel.speed, skid: Math.max(...tel.skid), grounded: tel.grounded, scrape, covered: false }, hit);
    }
    hit = 0;
    renderer.render(scene, chase.camera); skids.drawn();
    if (t - hudAt > 66 && playing) {
      hudAt = t; $('speed').textContent = String(Math.round(tel.speed * 3.6)); $('gear').textContent = tel.gear < 0 ? 'R' : String(tel.gear);
      const r = town.roadAt(pos.x, pos.z); $('road').textContent = r?.name || (r ? 'Unnamed road' : ''); $('place').hidden = !r;
      map.draw($<HTMLCanvasElement>('map'), pos.x, pos.z, yaw);
      if (!$('debug').hidden) { const s = [...frames].sort((a, b) => a - b); $('debug').textContent = `frame ${(s[s.length >> 1] || 0).toFixed(1)} ms\ndraw calls ${renderer.info.render.calls}, triangles ${renderer.info.render.triangles}\nx ${pos.x.toFixed(0)} z ${pos.z.toFixed(0)}\nblocks ${town.blocks.length}`; }
    }
  };
  requestAnimationFrame(frame);
  if (import.meta.env.DEV) Object.assign(window, { game: { car, town, museku, scene, chase, putAt } });

  // Browsers only allow sound after a click, tap or key press.
  const startSound = () => { try { sound ??= new CarSound(muted ? 0 : settings.volume, ENGINES[PLAYER_CAR.engine]); if (sound.ctx.state === 'suspended') void sound.ctx.resume(); } catch (e) { console.warn('Sound is not available', e); } };
  const begin = () => { $('cover').hidden = true; $('play').hidden = false; playing = true; paused = false; canvas.focus(); };
  for (const e of ['pointerdown', 'keydown'] as const) addEventListener(e, () => { if (playing) startSound(); });
  $('status').hidden = true; $('start').hidden = false; $('start').onclick = () => { begin(); startSound(); }; $('start').focus();
}
boot().catch(e => { console.error(e); $('status').textContent = 'This browser could not start the 3D view. Try a current version of Chrome, Edge, Safari or Firefox with hardware acceleration turned on.'; });
