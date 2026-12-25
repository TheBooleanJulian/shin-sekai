# Shin Sekai (新世界)

Browser-based third-person exploration game set in Sengkang, a Singapore heartland town. Early prototype of step 2 of the
[launch plan](docs/plans/2026-12-22-web-launch.md): drive the town's main roads in the Doyoda Aldis, past generated HDB
blocks, parks, water and landmarks, with MUSEKU hovering beside you holding the Accurova camera. Walking, dialogue, missions
and cutscenes come later. It shares Straits Run's driving code: the two games are one universe.

- [Launch plan](docs/plans/2026-12-22-web-launch.md)
- [Game design document](SHIN_SEKAI_GDD_v1_9.md)

```
npm install
npm run build:test-map   # a made-up layout, for trying the game before the real map is in
npm run dev              # http://localhost:8797 (add ?map=test for the made-up layout)
npm run dev:phone        # port 8798, open to other devices on your Wi-Fi
npm test
npm run build
```

Drive with WASD or arrows, Space for the handbrake, C to change camera, R to go back to the last road, M for the map,
N to mute, Esc to pause. Touch and gamepads work too. In the address: `?at=x,z` (metres from the map's centre) to start
elsewhere, `?time=night` (or `morning`, `day`, `sunset`).

## Map data

Sengkang's major roads (with their real names), parks, water and the positions of the landmarks come from one
OpenStreetMap extract:

1. Run the query in `tools/osm-sengkang-query.txt` at an Overpass server (for example overpass-turbo.eu, then Export, raw
   data) and save the answer as `data/source/osm-sengkang.json`.
2. `npm run import:sengkang` writes `public/map/sengkang.json`. It reports any of the GDD's key corridors or landmarks it
   couldn't find; the box and the road classes it keeps are in `tools/sengkang.config.json`.

`public/map/sengkang.json` is OpenStreetMap data under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/)
(© OpenStreetMap contributors), so it must stay publicly downloadable while the game is public; the game's credits link to
it. **Keep our own content in separate files**: `tools/landmarks.json` holds which features count as landmarks and what
the game calls them (businesses and organisations get fictional or generic labels).

Everything else is invented: road widths and markings, the HDB-like blocks (generated along the roads, not real
footprints), trees and the landmarks' stand-in buildings. The town is flat.

## Where things are

| Folder | Contents |
|---|---|
| `src/town/` | The town: planning (`plan.ts`, no three.js), scene and colliders (`scene.ts`), landmark labels and the player's car |
| `src/companion/` | MUSEKU |
| `src/ui/`, `src/main.ts` | HUD, map and the game loop |
| `packages/drive-core/` | Straits Run's shared driving code, pinned to one commit and imported as `@tbj/drive-core`. Don't edit it here; see its README |
| `tools/` | Map importer, landmark list, MUSEKU's export script |
| `public/models/` | `museku/museku.glb` (from the `museku` repository) and `props/accurova-camera.glb` (from `accurova-3dmodel`) |

## Models

- **MUSEKU** (Multifunctional Utility System for Exploration, Knowledge and Understanding) is a work in progress in the
  `museku` repository (`instagram/oc/blender/v2/museku_v2.blend`, `dev` at `cff6101`). To refresh her:
  `blender -b museku_v2.blend -P tools/museku/export_museku_glb.py -- public/models/museku/museku.glb` (Blender 5.3, or
  the `bpy` 5.3 Python package). The script drops the studio array and her own camera, removes the outline shells and
  bakes the cel colours; the game re-applies toon shading. No rig or animation yet.
- **Accurova camera:** `models/game/camera_d850-style_24-70_accurova_game.glb` from `accurova-3dmodel` (`dev` at
  `2d9de29`), at real size, held where her own camera was.

**Story, characters and other creative content: all rights reserved.** The licences below cover the software only. See
[CONTENT-RIGHTS.md](CONTENT-RIGHTS.md).

<!-- tbj:license:start · managed by tbj-brand — edits inside are overwritten -->
## License

This project is dual licensed.

- **Community Edition** — [GNU Affero General Public License v3 (AGPLv3)](LICENSE). Free to use, modify, and self-host. If you distribute a modified version or run it as a network service, you must make the corresponding source available.
- **Commercial License** — for organisations that want to embed, modify, or distribute this software without AGPLv3's obligations. See [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md).
<!-- tbj:license:end -->
