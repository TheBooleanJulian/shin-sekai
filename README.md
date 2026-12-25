# Shin Sekai (新世界)

Browser-based third-person exploration game set in Sengkang, a Singapore heartland town. Early prototype of step 2 of the
[launch plan](docs/plans/2026-12-22-web-launch.md): drive Sengkang's real streets in the Doyoda Aldis, on the same map as
[Straits Run](https://github.com/TheBooleanJulian/straits-run), with MUSEKU hovering beside you holding the Accurova camera.
Walking, dialogue, missions and cutscenes come later. The two games are one universe and one map.

- [Launch plan](docs/plans/2026-12-22-web-launch.md)
- [Sharing the map and engine with Straits Run](docs/plans/2026-12-25-map-sync.md)
- [Game design document](SHIN_SEKAI_GDD_v1_9.md)

```
npm install
npm run dev              # http://localhost:8797
npm run dev:phone        # port 8798, open to other devices on your Wi-Fi
npm test
npm run build
```

Drive with WASD or arrows, Space for the handbrake, C to change camera, R to go back to the road, M for the map,
N to mute, Esc to pause. Touch and gamepads work too. The drive starts on Sengkang East Way, Straits Run's own Sengkang
start. In the address: `?at=x,z` (map metres, as Straits Run's F3 shows them) starts on the road nearest that spot.

## Map and engine: shared with Straits Run

The engine and the map come from [thebooleanjulian-world](https://github.com/TheBooleanJulian/thebooleanjulian-world), imported as `@thebooleanjulian/world`
and pinned to one commit in `package.json`. It is the same world Straits Run runs on. `npm run world:assets` (run before
dev, build and test) copies its built map into `public/map/` and `public/roads/`, which are kept out of git. To change the
map or the engine, open a pull request into `thebooleanjulian-world`'s `dev`, written so both games keep working, then move both games
to the new commit. Shin Sekai's own code (`src/`) only puts the pieces together. See the
[map sync plan](docs/plans/2026-12-25-map-sync.md).

The map is OpenStreetMap data under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/)
(© OpenStreetMap contributors), with heights from Copernicus DEM GLO-30; details in thebooleanjulian-world's
`data/roads/LICENSE.md`. It must stay publicly downloadable while the game is public. **Keep our own content in separate
files.**

## Where things are

| Folder | Contents |
|---|---|
| `src/main.ts` | The game loop: the shared world, wired for exploring |
| `src/start.ts`, `src/car.ts` | Where the drive starts, and the Aldis's softer town tune |
| `src/companion/` | MUSEKU |
| `src/ui/` | Styles |
| `tools/` | MUSEKU's export script |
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

<!-- tbj:license:start · managed by thebooleanjulian-brand — edits inside are overwritten -->
## License

This project is dual licensed.

- **Community Edition** — [GNU Affero General Public License v3 (AGPLv3)](LICENSE). Free to use, modify, and self-host. If you distribute a modified version or run it as a network service, you must make the corresponding source available.
- **Commercial License** — for organisations that want to embed, modify, or distribute this software without AGPLv3's obligations. See [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md).
<!-- tbj:license:end -->
