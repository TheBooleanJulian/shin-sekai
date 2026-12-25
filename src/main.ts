// Shin Sekai on Straits Run's map: the same island, streets, buildings, junctions, water and hills, starting in Sengkang.
// Everything under @thebooleanjulian/world is the engine and map that Shin Sekai shares with Straits Run (TheBooleanJulian/thebooleanjulian-world);
// this file only puts it together for exploring, with MUSEKU beside the car. No races, tolls, traffic or online play yet.
import './ui/style.css';
import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { CarSound } from '@thebooleanjulian/world/audio/carsound.ts';
import { ENGINES } from '@thebooleanjulian/world/audio/synth.ts';
import { ChaseCamera } from '@thebooleanjulian/world/core/chase.ts';
import { loadSettings, QUALITY, saveSettings, type Preset, type Time } from '@thebooleanjulian/world/core/quality.ts';
import { Sky } from '@thebooleanjulian/world/core/sky.ts';
import { Buildings } from '@thebooleanjulian/world/game/buildings.ts';
import { Furniture } from '@thebooleanjulian/world/game/furniture.ts';
import { Ground } from '@thebooleanjulian/world/game/ground.ts';
import { Island } from '@thebooleanjulian/world/game/island.ts';
import { LAND } from '@thebooleanjulian/world/game/mapfile.ts';
import { describe, loadNetwork } from '@thebooleanjulian/world/game/network.ts';
import { Scenery } from '@thebooleanjulian/world/game/scenery.ts';
import { Signs } from '@thebooleanjulian/world/game/signs.ts';
import { Solids } from '@thebooleanjulian/world/game/solids.ts';
import { StreetWorld } from '@thebooleanjulian/world/game/street-world.ts';
import { RoadWorld } from '@thebooleanjulian/world/game/world.ts';
import { Input } from '@thebooleanjulian/world/input/input.ts';
import { GRASS } from '@thebooleanjulian/world/roads/land.ts';
import { Atlas } from '@thebooleanjulian/world/ui/atlas.ts';
import { Minimap } from '@thebooleanjulian/world/ui/minimap.ts';
import { Car, rotate } from '@thebooleanjulian/world/vehicle/car.ts';
import { CarModel } from '@thebooleanjulian/world/vehicle/model.ts';
import { Skids } from '@thebooleanjulian/world/vehicle/skids.ts';
import { TOWN_CAR } from './car.ts';
import { Museku } from './companion/museku.ts';
import { startSpot, onStreet, placeOnRoad, type OnRoad } from './start.ts';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const STEP = 1 / 120;
/** Metres at which streets are drawn, as in Straits Run. */
const STREETS = 1000;
/** The GDD's default colour for the player's car. */
const SILVER = 0xb9bec4;

async function boot() {
  await RAPIER.init();
  const settings = loadSettings(), params = new URLSearchParams(location.search);
  $('status').textContent = 'Loading the roads…'; const net = await loadNetwork('/roads/network.bin');
  $('status').textContent = 'Loading the map…'; const island = await Island.load(net), city = new Buildings(island.ground);
  for (const id of ['credit', 'credit2']) { const a = (href: string, t: string) => Object.assign(document.createElement('a'), { href, textContent: t, target: '_blank', rel: 'noopener' }); $(id).append('Map data © ', a(net.source.attributionUrl, net.source.provider), ', available under the ', a(net.source.licenceUrl, net.source.licence), ', from ', a('https://github.com/TheBooleanJulian/thebooleanjulian-world/tree/main/data/roads', 'TheBooleanJulian World'), '. The lie of the land comes from Copernicus DEM GLO-30. Trees and many building heights are invented.'); }

  const canvas = $<HTMLCanvasElement>('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: QUALITY[settings.quality].antialias, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), sky = new Sky(scene, renderer), { sun, fog } = sky; sun.shadow.camera.far = 420; sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.06;
  const ground = new Ground(net.strips, island); scene.add(ground.mesh);

  // The world, wired as Straits Run wires it (its src/main.ts): expressways, streets, buildings, street furniture, trees, signs.
  const physics = new RAPIER.World({ x: 0, y: -9.81, z: 0 }); physics.timestep = STEP;
  const world = new RoadWorld(net, physics); world.wet = (x, z) => island.cover(x, z) === LAND.water;
  const streets = new StreetWorld(island, physics), furniture = new Furniture(island), scenery = new Scenery(net, island), signs = new Signs(net);
  scenery.blocked = (x, z) => city.covers(x, z); streets.walls = city; island.listeners.push(streets, city, furniture, scenery, ground);
  scene.add(streets.group, furniture.group, city.group, world.group, scenery.group, signs.group);
  const solids = new Solids(RAPIER, physics); for (const o of [scenery, furniture, signs]) o.solids = solids;

  const car = new Car(physics, TOWN_CAR), model = new CarModel(TOWN_CAR, SILVER, 'SKG 2026 S'), chase = new ChaseCamera(), skids = new Skids();
  scene.add(model.group, skids.mesh);
  const museku = new Museku(); scene.add(museku.group); void museku.load();
  const map = new Minimap($<HTMLCanvasElement>('map'), net); island.listeners.push(map);
  const atlas = new Atlas($<HTMLCanvasElement>('atlas-view'), net, island);

  const now = { p: new THREE.Vector3(), q: new THREE.Quaternion() }, old = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  const read = () => { const p = car.body.translation(), q = car.body.rotation(); now.p.set(p.x, p.y, p.z); now.q.set(q.x, q.y, q.z, q.w); };
  const yawNow = () => { const f = rotate(car.body.rotation(), { x: 0, y: 0, z: -1 }); return Math.atan2(-f.x, -f.z); };
  const putAt = (at: OnRoad) => {
    const draw = QUALITY[settings.quality].draw, f = placeOnRoad(car, at); world.update(f.x, f.z, 0, 0, draw, 0); streets.update(f.x, f.z, Math.min(draw, STREETS), 0); physics.step();
    placeOnRoad(car, at); read(); old.p.copy(now.p); old.q.copy(now.q); chase.snap(); car.grass = false; skids.lift(); last = at; off = 0;
  };

  // Start on Sengkang East Way, or on the street nearest ?at=x,z (map metres, as Straits Run's F3 shows them).
  const asked = params.get('at')?.split(',').map(Number), mine = asked?.length === 2 && asked.every(Number.isFinite), home = startSpot(), from = mine ? { x: asked[0], z: asked[1] } : home;
  await island.arrive(from.x, from.z, 700);
  const spawn = onStreet(island.all, from.x, from.z, mine ? undefined : home.name);
  if (!spawn) { $('status').textContent = 'There is no road near that spot.'; return; }
  let last: OnRoad = spawn, off = 0, roadName = '';

  let sound: CarSound | null = null, muted = false, playing = false, paused = true, hit = 0, scrape = false, backing = 0;
  const menu = $<HTMLDialogElement>('menu'), sheet = $<HTMLDialogElement>('atlas');
  const open = (d: HTMLDialogElement) => { if (!playing) return false; if (d.open) { d.close(); return false; } if (document.querySelector('dialog[open]')) return false; paused = true; input.clear(); d.showModal(); return true; };
  const showMap = () => { if (open(sheet)) { atlas.show(now.p.x, now.p.z, yawNow()); $('atlas-close').focus(); } };
  $('map-open').onclick = showMap; $('atlas-close').onclick = () => sheet.close(); $('atlas-in').onclick = () => atlas.zoomBy(1.6); $('atlas-out').onclick = () => atlas.zoomBy(1 / 1.6);
  for (const d of [menu, sheet]) d.addEventListener('close', () => { paused = false; canvas.focus(); });
  const nothing = () => {};
  const input = new Input($('app'), { codes: a => ({ gas: ['KeyW', 'ArrowUp'], brake: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], hand: ['Space'], camera: ['KeyC'], reset: ['KeyR'], map: ['KeyM'], mute: ['KeyN'] } as Record<string, string[]>)[a] ?? [],
    reset: () => { if (playing && !paused) putAt(last); }, pause: () => { open(menu); }, debug: () => { $('debug').hidden = !$('debug').hidden; }, mute: () => { muted = !muted; sound?.setVolume(muted ? 0 : settings.volume); },
    map: showMap, camera: () => chase.next(), signal: nothing, hazard: nothing, photo: nothing, chat: nothing, who: nothing, swap: nothing });
  $('camera').onclick = () => { chase.next(); canvas.focus(); };

  const resize = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); chase.camera.aspect = w / h; chase.camera.updateProjectionMatrix(); };
  const apply = () => {
    const q = QUALITY[settings.quality]; renderer.setPixelRatio(Math.min(devicePixelRatio, q.pixelRatio)); renderer.shadowMap.enabled = sun.castShadow = q.shadows > 0;
    if (q.shadows && sun.shadow.mapSize.x !== q.shadows) { sun.shadow.map?.dispose(); sun.shadow.map = null; sun.shadow.mapSize.set(q.shadows, q.shadows); }
    fog.near = q.draw * 0.3; fog.far = q.draw * 0.98; input.sensitivity = settings.steer; resize();
  };
  const setTime = (t: Time) => { sky.set(t); const n = sky.look.night; scenery.night(n); signs.night(n); model.night(n); };
  addEventListener('resize', resize);
  const touch = (on: boolean) => document.documentElement.classList.toggle('touch', on);
  touch(matchMedia('(pointer: coarse)').matches); addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touch(true); }); addEventListener('keydown', () => touch(false));
  const quality = $<HTMLSelectElement>('quality'), sens = $<HTMLInputElement>('sens'), time = $<HTMLSelectElement>('time'), volume = $<HTMLInputElement>('volume');
  quality.value = settings.quality; sens.value = String(settings.steer); volume.value = String(settings.volume); time.value = settings.time;
  quality.onchange = () => { settings.quality = quality.value as Preset; saveSettings(settings); apply(); };
  sens.oninput = () => { settings.steer = Number(sens.value); saveSettings(settings); apply(); };
  time.onchange = () => { settings.time = time.value as Time; saveSettings(settings); setTime(settings.time); };
  volume.oninput = () => { settings.volume = Number(volume.value); muted = false; saveSettings(settings); sound?.setVolume(settings.volume); };
  $('pause').onclick = () => { open(menu); }; $('resume').onclick = () => menu.close(); $('reset').onclick = () => putAt(last);
  $('home').onclick = () => { putAt(spawn); menu.close(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing && !paused) open(menu); });

  putAt(spawn); apply(); setTime(settings.time);
  { const q = QUALITY[settings.quality]; for (let i = 0; i < 180; i++) { car.update(STEP, { steer: 0, throttle: 0, brake: 0, handbrake: true }); physics.step(); } read(); old.p.copy(now.p); old.q.copy(now.q); scenery.update(now.p.x, now.p.z, q.draw, q.scenery, 400); city.update(now.p.x, now.p.z, q.draw, 400); streets.update(now.p.x, now.p.z, Math.min(q.draw, STREETS), 400); }

  let acc = 0, before = performance.now(), hudAt = 0; const pos = new THREE.Vector3(), rot = new THREE.Quaternion(), frames: number[] = [];
  const frame = (t: number) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, (t - before) / 1000)); if (t > before) { frames.push(t - before); if (frames.length > 240) frames.shift(); } before = t;
    const q = QUALITY[settings.quality];
    if (!paused) {
      input.update(dt); acc += dt;
      const v = car.body.linvel(); island.update(now.p.x, now.p.z, Math.max(STREETS + 300, q.draw + 200)); world.update(now.p.x, now.p.z, v.x, v.z, q.draw, 3); streets.update(now.p.x, now.p.z, Math.min(q.draw, STREETS), 1);
      while (acc >= STEP) { old.p.copy(now.p); old.q.copy(now.q); car.update(STEP, input.controls); car.engine.step(STEP, car.damage.total, input.controls.throttle); skids.update(car.telemetry); const was = car.body.linvel(); physics.step(); const is = car.body.linvel(); hit = Math.max(hit, Math.hypot(is.x - was.x, is.z - was.z)); car.collide(was); read(); acc -= STEP; }
      scrape = false; const shell = car.body.collider(0); physics.contactPairsWith(shell, o => physics.contactPair(shell, o, m => { if (m.numContacts() > 0) scrape = true; }));
      // As in Straits Run: off the road is allowed; back to the road only from water, from under the ground or upside down.
      const hits = island.all.at(now.p.x, now.p.z, 0.5).filter(h => Math.abs(h.y + car.spec.cgHeight - now.p.y) < 1.5).sort((a, b) => Math.abs(a.lateral) - Math.abs(b.lateral)), found = hits[0];
      const upright = rotate(car.body.rotation(), { x: 0, y: 1, z: 0 }).y > 0.4, deep = now.p.y - island.ground.at(now.p.x, now.p.z) - GRASS;
      const sunk = !found && deep < 1.6 && island.cover(now.p.x, now.p.z) === LAND.water && !island.all.at(now.p.x, now.p.z, 2.3).length, stuck = !upright || sunk || (!found && deep < -1.2);
      car.grass = !found && !island.all.at(now.p.x, now.p.z, 2.3).length;
      if (found) roadName = describe(net, found.strip, found.i).name;
      if (found && upright && car.telemetry.speed > 2) { const st = found.strip, back = !!st.street && !st.street.one && Math.sin(yawNow()) * -st.tx[found.i] + Math.cos(yawNow()) * -st.tz[found.i] < 0; last = { strip: st, s: st.street ? Math.max(4, Math.min(st.s[st.n - 1] - 4, found.s)) : found.s, back }; }
      if (!stuck) off = 0; else if ((off += dt) > (sunk ? 1.6 : 2.5)) putAt(last);
    } else { island.update(now.p.x, now.p.z, Math.max(STREETS + 300, q.draw + 200), 6); world.update(now.p.x, now.p.z, 0, 0, q.draw, 6); streets.update(now.p.x, now.p.z, Math.min(q.draw, STREETS), 2); }
    solids.update(now.p.x, now.p.z); furniture.update(paused ? 0 : dt, now.p.x, now.p.z, q.draw);
    const k = paused ? 1 : acc / STEP; pos.lerpVectors(old.p, now.p, k); rot.slerpQuaternions(old.q, now.q, k);
    model.group.position.copy(pos); model.group.quaternion.copy(rot);
    const tel = car.telemetry, fwd = rotate(rot, { x: 0, y: 0, z: -1 }), yaw = Math.atan2(-fwd.x, -fwd.z);
    model.update(car.anchors, tel.compression, tel.steer, tel.forward, tel.brake > 0.05, paused ? 0 : dt, { left: false, right: false, reverse: tel.gear < 0 });
    if (!paused) backing = tel.gear < 0 && tel.forward < 0.3 ? backing + dt : 0;
    chase.update(dt, pos, yaw, tel.speed, input.look, 3, backing > 0.25);
    sky.update(1, t / 1000); ground.update(pos.x, pos.z); signs.update(pos.x, pos.z, Math.min(1500, q.draw)); scenery.update(pos.x, pos.z, q.draw, q.scenery); city.update(pos.x, pos.z, q.draw);
    museku.update(paused ? 0 : dt, pos, yaw, tel.speed);
    if (sound) { sound.setLive(playing && !paused); if (!paused) sound.update(dt, { rpm: tel.rpm, idle: car.spec.idle, redline: car.spec.redline, throttle: tel.throttle, gear: tel.gear, speed: tel.speed, skid: Math.max(...tel.skid), grounded: tel.grounded, scrape, covered: false }, hit); }
    hit = 0;
    renderer.render(scene, chase.camera); skids.drawn();
    if (t - hudAt > 66 && playing) {
      hudAt = t; $('speed').textContent = String(Math.round(tel.speed * 3.6)); $('gear').textContent = tel.gear < 0 ? 'R' : String(tel.gear);
      $('road').textContent = roadName; $('place').hidden = !roadName; map.draw(pos.x, pos.z, yaw);
      if (!$('debug').hidden) { const s = [...frames].sort((a, b) => a - b); $('debug').textContent = `frame ${(s[s.length >> 1] || 0).toFixed(1)} ms\ndraw calls ${renderer.info.render.calls}, triangles ${renderer.info.render.triangles}\nx ${pos.x.toFixed(0)} z ${pos.z.toFixed(0)}\nmap squares ${island.squares.size}, streets ${streets.count}`; }
    }
  };
  requestAnimationFrame(frame);
  if (import.meta.env.DEV) Object.assign(window, { game: { car, island, museku, scene, chase, putAt } });

  // Browsers only allow sound after a click, tap or key press.
  const startSound = () => { try { sound ??= new CarSound(muted ? 0 : settings.volume, ENGINES[car.spec.engine]); if (sound.ctx.state === 'suspended') void sound.ctx.resume(); } catch (e) { console.warn('Sound is not available', e); } };
  const begin = () => { $('cover').hidden = true; $('play').hidden = false; playing = true; paused = false; canvas.focus(); };
  for (const e of ['pointerdown', 'keydown'] as const) addEventListener(e, () => { if (playing) startSound(); });
  $('status').hidden = true; $('start').hidden = false; $('start').onclick = () => { begin(); startSound(); }; $('start').focus();
}
boot().catch(e => { console.error(e); $('status').textContent = 'This browser could not start the 3D view. Try a current version of Chrome, Edge, Safari or Firefox with hardware acceleration turned on.'; });
