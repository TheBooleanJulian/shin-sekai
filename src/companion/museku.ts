// MUSEKU (Multifunctional Utility System for Exploration, Knowledge and Understanding), the player's companion.
// For now she only keeps the player company: she hovers beside the car and turns with it. Following on foot, riding along,
// dialogue and missions come later (GDD part 2, section 6). Her model is a work in progress in the museku repository;
// tools/museku/export_museku_glb.py turns it into public/models/museku/museku.glb.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** The model is built 1.0 tall (soles to hair top); in the game she stands about 1.6 m. */
export const MUSEKU_HEIGHT = 1.6;
const HOVER = 0.35;
/** Where the Accurova camera's base sits below the old prop's origin, in model units (her prop was centred, this one sits on its base). */
const CAMERA_DROP = 0.066;

/** Cel-style materials in place of the glTF's plain ones: toon for painted parts, unlit for glowing ones. */
function restyle(root: THREE.Object3D) {
  const ramp = (() => { const d = new Uint8Array([80, 80, 80, 255, 170, 170, 170, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const made = new Map<THREE.Material, THREE.Material>();
  root.traverse(o => {
    const mesh = o as THREE.Mesh; if (!mesh.isMesh) return;
    mesh.castShadow = true;
    const swap = (m: THREE.Material) => {
      let n = made.get(m); if (n) return n;
      const src = m as THREE.MeshStandardMaterial, painted = !!(mesh.geometry.getAttribute('color')) && src.vertexColors, extras = src.userData ?? {};
      const opts = { transparent: src.transparent || src.opacity < 1, opacity: src.opacity, side: THREE.DoubleSide, vertexColors: painted };
      if (extras.unlit) n = new THREE.MeshBasicMaterial({ ...opts, color: painted ? 0xffffff : src.emissive.clone().multiplyScalar(Math.max(1, src.emissiveIntensity)), map: src.emissiveMap ?? null, toneMapped: false });
      else n = new THREE.MeshToonMaterial({ ...opts, color: src.color, gradientMap: ramp });
      n.name = m.name; made.set(m, n); return n;
    };
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material);
  });
}

export class Museku {
  readonly group = new THREE.Group();
  private body = new THREE.Group();
  private ready = false;
  private yaw = 0;
  private t = 0;
  private placed = false;

  /** Loads her model and hands her the Accurova camera. Resolves even if a file is missing, with a note in the console. */
  async load(model = '/models/museku/museku.glb', camera = '/models/props/accurova-camera.glb') {
    const loader = new GLTFLoader();
    try {
      const [her, cam] = await Promise.all([loader.loadAsync(model), loader.loadAsync(camera)]);
      restyle(her.scene); her.scene.traverse(o => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
      const socket = her.scene.getObjectByName('Socket_Camera');
      // The camera is modelled at real size in metres; she is scaled up as a whole, so it is scaled back down inside her.
      cam.scene.scale.setScalar(1 / MUSEKU_HEIGHT); cam.scene.position.y = -CAMERA_DROP; cam.scene.traverse(o => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
      if (socket) socket.add(cam.scene); else her.scene.add(cam.scene);
      // glTF from Blender: she faces +Z here (Blender -Y). The game's "forward" for a heading of 0 is -Z, so turn her round.
      her.scene.rotation.y = Math.PI;
      this.body.add(her.scene); this.body.scale.setScalar(MUSEKU_HEIGHT); this.group.add(this.body); this.ready = true;
    } catch (e) { console.warn('MUSEKU could not be loaded', e); }
  }

  /** Each frame: hover beside the driver's side of the car, a little behind, facing the way it faces. */
  update(dt: number, car: THREE.Vector3, facing: number, speed: number) {
    if (!this.ready) return;
    this.t += dt;
    const fx = -Math.sin(facing), fz = -Math.cos(facing), rx = Math.cos(facing), rz = -Math.sin(facing);
    // Right-hand drive: the driver sits on the right, so she waits by the right-hand side; at speed she drops further back.
    const back = 2.2 + Math.min(speed, 30) * 0.12, side = 2.4;
    const target = new THREE.Vector3(car.x - fx * back + rx * side, HOVER + Math.sin(this.t * 1.7) * 0.06, car.z - fz * back + rz * side);
    if (!this.placed || this.group.position.distanceTo(target) > 40) { this.group.position.copy(target); this.yaw = facing; this.placed = true; }
    else this.group.position.lerp(target, 1 - Math.exp(-dt * 4));
    const d = Math.atan2(Math.sin(facing - this.yaw), Math.cos(facing - this.yaw)); this.yaw += d * (1 - Math.exp(-dt * 3));
    this.group.rotation.set(0, this.yaw, Math.sin(this.t * 0.9) * 0.03);
  }
}
