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
4. **Repository:** public (Julian's decision, 22 December 2026, replacing the earlier plan to start private). Keep private story
   sources, real names and personal details out of the repository.

## Steps

1. **Shared base, in Straits Run.** Road importer, generated road and collision, one car, chase camera, keyboard and
   touch controls, map streaming, quality presets. Test stretch: the TPE beside Sengkang.
   *Done when* a car drives it reliably on desktop and on a real mid-range phone.
2. **Sengkang you can drive.** Same importer on the major Sengkang roads with their actual names; junctions, simple water
   and parks, block-shaped HDBs, landmarks; the Mikuta Jaltis with softer arcade settings.
   *Done when* you can drive between all the main corridors and recognise the town.
3. **First public release: explore.** Walking, entering and leaving the car, building collision; JULES following,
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
| Town roads | LTA Road Section Line (Singapore Open Data Licence, attribution required). Heights, lanes and junction shapes partly by hand |
| Buildings | Generic HDB kits first. OpenStreetMap footprints need an ODbL review |
| JULES and people | Model, rig, animations, expressions; clearly distinct from Miku. Largest art gap |
| Story | Full script for the opening questline, with Julian's fact check |
| Hosting | Cloudflare Workers; files over 25 MiB in R2 |
| Data | None until step 5, then Supabase (own schema). Not D1, which the GDD lists as a candidate |
