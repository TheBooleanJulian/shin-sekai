# Handover: Shin Sekai on Straits Run's map

**Updated:** 25 December 2026. **Branches:** `feature/map-sync` (this work, pull request into `dev`), built on
`feature/drivable-sengkang` (pull request 5). Never merge to `main` from here.

Read `docs/plans/2026-12-25-map-sync.md` first, then `docs/plans/2026-12-22-web-launch.md` and the GDD.

## Where things stand

- **One map with Straits Run.** `packages/straits-run/` (imported as `@tbj/straits-run`), `public/map/` and
  `public/roads/` are an unchanged copy of Straits Run 0.27.2 (`330971b`), made by `npm run sync:straits-run -- <checkout>`.
  `packages/straits-run/SYNC.json` records the commit and a hash of every file; `tests/sync.test.ts` fails if any is edited.
- **The game:** `src/main.ts` wires Straits Run's world (expressways, streets, buildings, furniture, trees, signs, ground,
  water, hills, minimap and full map) for exploring. `src/start.ts` starts on Sengkang East Way (Straits Run's own Sengkang
  start) or `?at=x,z`. `src/car.ts` is the Aldis's softer town tune on top of Straits Run's car. MUSEKU
  (`src/companion/museku.ts`) hovers beside the car holding the Accurova camera.
- **Checks:** `npm test` passes 10 tests (sync check, Sengkang corridors on the map, a drive along Sengkang East Way,
  handling, models). `npm run build` and `tsc` pass. Nothing has been opened in a browser.
- **Gone:** Shin Sekai's own flat-town builder, its Overpass importer and query, its landmark list and the test map.

## What is not done

1. **A drive in a browser**, on desktop and a mid-range phone: `npm run dev`. How it looks, the frame rate in town and
   MUSEKU's look all need checking.
2. **Open decisions for Julian** (in the map sync plan): the sharing mechanism; whether street traffic, buses, lights and
   weather come across next; the plate text.
3. **Later steps:** MUSEKU following on foot and riding along, walking, entering the car (step 3); missions, dialogue and
   cutscenes.

## Notes for the next agent

- Never edit `packages/straits-run/`, `public/map/` or `public/roads/` here. Fix Straits Run in a pull request into its
  `dev`, then sync on a Shin Sekai feature branch.
- Straits Run's handling was approved by Julian on 22 December 2026; don't retune its car. Shin Sekai's tune is its own.
- Follow `AGENTS.md` in `TheBooleanJulian/tbj-brand`. This repository is public: no secrets or personal data.
