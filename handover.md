# Handover: Shin Sekai on Straits Run's map

**Updated:** 25 December 2026. **Branches:** `feature/map-sync` (this work, pull request into `dev`), built on
`feature/drivable-sengkang` (pull request 5). Never merge to `main` from here.

Read `docs/plans/2026-12-25-map-sync.md` first, then `docs/plans/2026-12-22-web-launch.md` and the GDD.

## Where things stand

- **One world with Straits Run.** The engine and map come from `TheBooleanJulian/thebooleanjulian-world` (`@thebooleanjulian/world`), pinned in
  `package.json`. `npm run world:assets` copies the built map into `public/map/` and `public/roads/` (not in git).
- **The game:** `src/main.ts` wires the shared world (expressways, streets, buildings, furniture, trees, signs, ground,
  water, hills, minimap and full map) for exploring. `src/start.ts` starts on Sengkang East Way or `?at=x,z`. `src/car.ts`
  is the Aldis's softer town tune. MUSEKU (`src/companion/museku.ts`) hovers beside the car holding the Accurova camera.
- **Checks:** `npm test` passes 8 tests (Sengkang corridors on the map, a drive along Sengkang East Way, handling,
  models). `npm run build` and `tsc` pass. Nothing has been opened in a browser.

## What is not done

1. **thebooleanjulian-world must be public** before any build outside this environment can install it.
2. **A drive in a browser**, on desktop and a mid-range phone: `npm run dev`. How it looks, the frame rate in town and
   MUSEKU's look all need checking.
3. **Open decisions for Julian** (in the map sync plan): whether street traffic, buses, lights and weather come across
   next; the plate text.
4. **Later steps:** MUSEKU following on foot and riding along, walking, entering the car (step 3); missions, dialogue and
   cutscenes.

## Notes for the next agent

- Engine or map changes go to `thebooleanjulian-world` in a pull request into its `dev`; then move the pin here.
- Straits Run's handling was approved by Julian on 22 December 2026; don't retune its car. Shin Sekai's tune is its own.
- Follow `AGENTS.md` in `TheBooleanJulian/thebooleanjulian-brand`. This repository is public: no secrets or personal data.
