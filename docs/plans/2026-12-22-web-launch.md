# Shin Sekai: plan to go live on the web

**Date:** 22 December 2026. **Status:** approved by Julian on 22 December 2026.

Straits Run had no game code when this was written, so its driving core is built first. Its map is expressways and this
game's is Sengkang's town roads: the importer and driving code carry over, not the finished map. The Tampines
Expressway (TPE) is the stretch both games use.

## Decisions

1. "Live" means the **explore release** (step 3). This reverses the GDD order, which put the photo mission first and
   made driving optional.
2. **Stack:** Three.js, TypeScript, Vite and Rapier, with plain HTML menus. No React or Zustand for now.
3. **Sharing:** prove driving inside Straits Run, then extract a small versioned package. No direct imports between games.
   Done on 25 December 2026: the package is `thebooleanjulian-world`.
4. **Repository:** public (Julian's decision, 22 December 2026, replacing the earlier plan to start private). Keep private story
   sources, real names and personal details out of the repository.

## Steps

1. **Shared base, in Straits Run.** Road importer, generated road and collision, one car, chase camera, keyboard and
   touch controls, map streaming, quality presets. Test stretch: the TPE beside Sengkang.
   *Done when* a car drives it reliably on desktop and on a real mid-range phone.
2. **Sengkang you can drive.** Same importer on the major Sengkang roads with their actual names; junctions, simple water
   and parks, block-shaped HDBs, landmarks; the Doyoda Aldis (Straits Run's car, replacing the Mikuta Jaltis on 23 December 2026) with softer arcade settings.
   *Done when* you can drive between all the main corridors and recognise the town.
3. **First public release: explore.** Walking, entering and leaving the car, building collision; MUSEKU following,
   scripted dialogue, summoning the car and riding along; camera mode with a temporary gallery; avatar and nickname;
   sound, loading, pause, settings and an unsupported-device message.
4. **Second release: the Accurova mission.** Selara Mall atrium, event NPCs, shot list, photo scoring, editing montage,
   client review, closing scene.
5. **Third release: shared logbook.** Photo submission, moderation queue, reporting and removal, rate limits, privacy
   and deletion policy.

Later: AI dialogue, traffic, weather, the LRT and the other four questlines.

## Gaps Straits Run does not cover

| Gap | Approach |
|---|---|
| Town roads | Straits Run's island map, which has every street, building and junction in Sengkang (from 25 December 2026, see `2026-12-25-map-sync.md`) |
| Buildings | Straits Run's buildings from OpenStreetMap footprints (ODbL, kept publicly downloadable) |
| MUSEKU and people | Model in progress in the `museku` repository (exported to `public/models/museku/`); rig, animations and expressions still needed; clearly distinct from Miku. Largest art gap |
| Story | Full script for the opening questline, with Julian's fact check |
| Hosting | Cloudflare Workers; files over 25 MiB in R2 |
| Data | None until step 5, then Supabase (own schema). Not D1, which the GDD lists as a candidate |

## Progress

**23 December 2026, step 2 started** (pull request from `feature/drivable-sengkang`):

- Game code exists: Three.js, TypeScript, Vite and Rapier, as decided. `npm run dev` opens it.
- Sharing: Straits Run hasn't extracted its package yet (its `pending.md` waits for the phone test). Until it does,
  `packages/drive-core/` holds an unchanged copy of Straits Run's shared folders, pinned to one commit and imported as
  `@tbj/drive-core`. Nothing imports from the Straits Run repository itself.
- Town roads use Shin Sekai's own builder (`src/town/`): Straits Run's builder makes expressways and has no junctions on
  the level. The town is flat, so the whole ground is drivable and the roads are drawn on it.
- Sengkang's roads, parks, water and landmark positions come from one OpenStreetMap extract
  (`tools/osm-sengkang-query.txt`, `npm run import:sengkang`). **The extract itself is still to download**: the build
  environment couldn't reach Overpass, so `public/map/sengkang.json` isn't in the repository yet.
- Blocks are generated HDB-like slabs and point blocks along the roads, not real footprints, so no ODbL review is needed
  for them yet. Landmarks are stand-in boxes with labels.
- MUSEKU hovers beside the car, holding the Accurova camera. Following on foot and riding along belong to step 3.
- **24 December 2026:** the Aldis has Shin Sekai's own softer town tune (`src/town/car.ts`), on top of Straits Run's
  car: about 40% of the pull, a planted rear, smoother steering, a softer ride and stronger brakes. On flat ground,
  lifting off mid-corner at 70 km/h now drifts about 2 degrees where Straits Run's settings slide about 50; 0 to 60 km/h
  takes about 3.7 s; it stops from 60 km/h in about 26 m; the handbrake turn and a 5 m turning radius at 20 km/h stay.
  `tests/handling.test.ts` checks these with the game's physics. Nobody has driven it in a browser yet.

- **25 December 2026:** Straits Run 0.30 retuned the Aldis itself to about 100 kW and a planted rear, so its own car no
  longer slides on lift-off (about 5 degrees). The town tune now keeps 95% of that pull instead of 42% of the old engine;
  0 to 60 km/h takes about 3.8 s and lifting off drifts about 2.5 degrees.

**25 December 2026, Julian:** Shin Sekai mirrors Straits Run's map and engine, and the other way round. Both games now
run on one shared world, `TheBooleanJulian/thebooleanjulian-world` (Straits Run's engine and built map, 0.31.2 as of 25 December), and Shin Sekai starts
on Sengkang East Way; its own town builder and Overpass importer are gone. Details in `2026-12-25-map-sync.md`.
