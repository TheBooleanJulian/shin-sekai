// The minimap (top right) and the full town map (M): roads with their hierarchy, parks, water and the landmarks, north up.
import type { TownData, XZ } from '../town/plan.ts';
import { widthOf } from '../town/plan.ts';

const SCALE = 0.25; // pixels per metre on the stored picture

export class TownMap {
  private picture: HTMLCanvasElement;
  private origin: XZ;
  readonly town: TownData;
  readonly labels: Record<string, string>;

  constructor(town: TownData, labels: Record<string, string>) {
    this.town = town; this.labels = labels;
    const xs = town.roads.flatMap(r => r.pts.map(p => p[0])).concat(town.areas.flatMap(a => a.ring.map(p => p[0])));
    const zs = town.roads.flatMap(r => r.pts.map(p => p[1])).concat(town.areas.flatMap(a => a.ring.map(p => p[1])));
    const minX = Math.min(...xs) - 200, minZ = Math.min(...zs) - 200, maxX = Math.max(...xs) + 200, maxZ = Math.max(...zs) + 200;
    this.origin = [minX, minZ];
    const c = (this.picture = document.createElement('canvas')); c.width = Math.ceil((maxX - minX) * SCALE); c.height = Math.ceil((maxZ - minZ) * SCALE);
    const g = c.getContext('2d')!, at = (p: XZ): XZ => [(p[0] - minX) * SCALE, (p[1] - minZ) * SCALE];
    g.fillStyle = '#0b0e1a'; g.fillRect(0, 0, c.width, c.height);
    for (const a of town.areas) { g.fillStyle = a.kind === 'water' ? '#14425a' : a.kind === 'park' ? '#1d4a2a' : '#25502f'; g.beginPath(); a.ring.forEach((p, i) => { const [x, y] = at(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.fill(); }
    g.strokeStyle = '#14425a'; g.lineCap = 'round'; for (const r of town.rivers) { g.lineWidth = r.width * SCALE; g.beginPath(); r.pts.forEach((p, i) => { const [x, y] = at(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); }
    const rank = (cls: string) => cls.startsWith('trunk') || cls.startsWith('primary') ? 2 : cls.startsWith('secondary') ? 1 : 0;
    for (const pass of [0, 1, 2]) for (const r of town.roads) if (rank(r.cls) === pass) {
      g.strokeStyle = pass === 2 ? '#e8ecff' : pass === 1 ? '#9ca5d4' : '#6370b6'; g.lineWidth = Math.max(1.5, widthOf(r) * SCALE * 1.4); g.lineJoin = 'round';
      g.beginPath(); r.pts.forEach((p, i) => { const [x, y] = at(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
    }
  }

  private toPx(p: XZ): XZ { return [(p[0] - this.origin[0]) * SCALE, (p[1] - this.origin[1]) * SCALE]; }

  /** Draws the area around the player into `canvas`, `metres` across, north up. */
  draw(canvas: HTMLCanvasElement, x: number, z: number, facing: number, metres = 700, names = false) {
    const dpr = Math.min(2, devicePixelRatio), w = canvas.clientWidth * dpr, h = canvas.clientHeight * dpr;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d')!, k = w / (metres * SCALE), [px, py] = this.toPx([x, z]);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05060d'; g.fillRect(0, 0, w, h);
    g.setTransform(k, 0, 0, k, w / 2 - px * k, h / 2 - py * k); g.drawImage(this.picture, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (const p of this.town.places) {
      const [lx, ly] = this.toPx(p.at), sx = w / 2 + (lx - px) * k, sy = h / 2 + (ly - py) * k;
      if (sx < -40 || sy < -40 || sx > w + 40 || sy > h + 40) continue;
      g.fillStyle = '#ff2bd6'; g.beginPath(); g.arc(sx, sy, 4 * dpr, 0, Math.PI * 2); g.fill();
      if (names) { g.font = `${12 * dpr}px "IBM Plex Sans", system-ui, sans-serif`; g.fillStyle = '#e8ecff'; g.fillText(this.labels[p.id] ?? p.id, sx + 7 * dpr, sy + 4 * dpr); }
    }
    // The player: an arrow pointing the way the car faces.
    g.translate(w / 2, h / 2); g.rotate(-facing); g.fillStyle = '#00e5ff'; g.beginPath(); g.moveTo(0, -9 * dpr); g.lineTo(6 * dpr, 7 * dpr); g.lineTo(0, 3 * dpr); g.lineTo(-6 * dpr, 7 * dpr); g.closePath(); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0);
  }
}
