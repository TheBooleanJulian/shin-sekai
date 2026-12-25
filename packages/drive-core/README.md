# @tbj/drive-core (pinned copy)

Straits Run's shared driving code, copied unchanged for Shin Sekai: road building and collision (`roads/`), car physics and
model (`vehicle/`), controls (`input/`), camera, quality presets and sky (`core/`), engine sound (`audio/`) and traffic
(`traffic/`), plus `game/netfile.ts`, which `roads/chunk.ts` still imports, and `tools/svy21.mjs` for map coordinates.

| | |
|---|---|
| Source | [TheBooleanJulian/straits-run](https://github.com/TheBooleanJulian/straits-run), `main` |
| Commit | `3ba7e61` (merge of pull request #24, 23 December 2026) |
| Version | `0.1.0-straits-run.3ba7e61` |

**Don't edit these files here.** Change them in Straits Run, then copy them across again with
`npm run sync:drive-core -- <straits-run checkout> <commit>`, which also updates the version above. The launch plan
(decision 3) says the two games share a small versioned package and never import each other's code; Straits Run's own
`pending.md` keeps the real extraction until handling and phone tests are settled. This folder stands in for that package
until then, so Shin Sekai's imports (`@tbj/drive-core/...`) won't change when it arrives.

Shin Sekai uses `vehicle/`, `input/`, `core/`, `audio/` and `roads/collision.ts` so far. Its town roads are built by its own
code (`src/town/`), because Straits Run's road builder is made for expressways without junctions on the level.

Licence: as Straits Run (AGPLv3 or commercial), see `LICENSE`.
