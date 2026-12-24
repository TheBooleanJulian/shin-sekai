# Handover: Shin Sekai step 2 (drivable Sengkang)

**Updated:** 24 December 2026. **Branch:** `feature/drivable-sengkang`. **Pull request:** #5 into `dev` (open, not merged, no conflicts, no CI on this repo). Never merge to `main` from here.

Read `docs/plans/2026-12-22-web-launch.md` first (the approved plan and its Progress section), then the GDD.

## Where things stand

Done on this branch:

- **Shared driving code:** `packages/drive-core/` is an unchanged copy of Straits Run's shared folders, pinned to Straits Run `main` at `3ba7e61` and imported as `@tbj/drive-core`. Refresh with `npm run sync:drive-core`. No Straits Run file was changed.
- **Town builder:** `src/town/` (flat town, roads drawn on drivable ground, junctions, parks, water, generated HDB-like blocks, trees, labelled stand-in landmarks, colliders).
- **Map importer:** `tools/import-sengkang.mjs` (Node standard library only) with `tools/osm-sengkang-query.txt`, `tools/sengkang.config.json` and `tools/landmarks.json`.
- **MUSEKU:** `public/models/museku/museku.glb`, exported from the museku repo (`dev` at `cff6101`) by `tools/museku/export_museku_glb.py`; holds the Accurova camera (`public/models/props/accurova-camera.glb`, from accurova-3dmodel `dev` at `2d9de29`) at `Socket_Camera`. She hovers beside the car (`src/companion/museku.ts`).
- **Car:** the Doyoda Aldis with Shin Sekai's softer town tune in `src/town/car.ts` (`PLAYER_CAR` in `src/town/landmarks.ts`). Measured on flat ground: lift-off mid-corner at 70 km/h drifts about 2 degrees (Straits Run's tune about 50), 0 to 60 km/h about 3.7 s, stops from 60 km/h in about 26 m, handbrake turn kept.
- **Docs:** JULES renamed MUSEKU and the Mikuta Jaltis renamed the Doyoda Aldis in the GDD, plan and CONTENT-RIGHTS.
- **Checks:** `npm test` passes 20 tests (importer, planning, scene build with colliders, models, handling via `tests/drive.ts`). `npm run build` and `tsc` pass.

## What is not done

1. **Real Sengkang roads (the last part of step 2).** `public/map/sengkang.json` is not in the repo. The build environment's network refuses `overpass-api.de` and LTA DataMall, including in a fresh session. Next step once someone has the file:
   - Run `tools/osm-sengkang-query.txt` at overpass-turbo.eu, Export, raw OSM data.
   - Save it as `data/source/osm-sengkang.json`, run `npm run import:sengkang`, read the corridor and landmark report, tune `tools/sengkang.config.json`, commit `public/map/sengkang.json`.
   - Until then the game only runs with `?map=test` (made-up layout from `npm run build:test-map`).
2. **Nobody has driven it in a browser.** Looks, markings, labels, MUSEKU's toon shading, her following and the new handling all need a real drive (`npm run dev`, then `?map=test`), on desktop and a mid-range phone.
3. **Open decisions for Julian:**
   - A fictional name for the town-centre mall (`town-mall` in `tools/landmarks.json`, currently "Town centre mall").
   - The car's plate text reads STRAITS; it lives in drive-core, so change it in Straits Run and re-sync.
4. **Out of scope here:** MUSEKU following on foot and riding along, walking, entering the car (step 3); missions, dialogue and cutscenes (later steps); Straits Run's own work (separate task).

## Notes for the next agent

- Follow `AGENTS.md` in `TheBooleanJulian/tbj-brand`: `feature/*` into `dev` by PR, Conventional Commits, no secrets or personal data (this repo is public).
- Don't edit `packages/drive-core/` by hand; change Straits Run and re-sync.
- Vehicles follow Straits Run's naming convention (made-up sound-alike names, no maker badges).
