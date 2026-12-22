# SHIN SEKAI (新世界)

**Document:** Consolidated Game Development Document (GDD)
**Version:** 1.8
**Date:** 22 December 2026
**Status:** Living pre-production baseline; not an implementation handover.  
**Rights:** © 2026 Julian Cheung (TheBooleanJulian). All rights reserved. See [CONTENT-RIGHTS.md](CONTENT-RIGHTS.md).

## Repository and dependency relationship

SHIN SEKAI lives in its own Git repository. STRAITS RUN is developed first in a separate repository and establishes the initial technical groundwork. SHIN SEKAI builds upon that groundwork by consuming deliberately extracted, versioned shared packages. It must not depend directly on STRAITS RUN game-specific code. The games retain independent identities, release cycles, game rules, worlds and progression systems.

---

## Contents

- [Game Design Document](#01-game-design-document)
- [World Bible](#02-world-bible)
- [Narrative Bible](#03-narrative-bible)
- [Mission Design](#04-mission-design)
- [Gameplay Systems](#05-gameplay-systems)
- [Ui Ux Specification](#06-ui-ux-specification)
- [Art And Audio Bible](#07-art-and-audio-bible)
- [Technical Design](#08-technical-design)
- [Production Roadmap](#09-production-roadmap)
- [Current Decisions And Open Items](#10-current-decisions-and-open-items)

---


<a id="01-game-design-document"></a>

# Game Design Document

## 1. High concept

**SHIN SEKAI (新世界)** is a browser-based third-person exploration and social sandbox set in **Swinkwun**, a fictional Singapore heartland town spatially modelled on Sengkang. Players explore a detailed urban environment, meet its residents, take photographs, drive, complete missions and accompany JULES, an electronic sidekick investigating the incomplete archive of her creator.

The experience blends:
- Experimental simulation.
- Personal sandbox.
- Living archive.
- A deeper narrative purpose revealed gradually.

The game should initially feel like an inviting place to explore. Its larger autobiographical mystery emerges through the city, missions, photographs, records and JULES's evolving understanding.

## 2. Design pillars

1. **A living Singapore-inspired place:** recognisable local urban patterns, architecture, transport, sounds and social spaces.
2. **Curiosity-led exploration:** players can roam without following a mission.
3. **Photography as interaction:** observing, framing and documenting the world are central activities.
4. **A companion with a narrative role:** JULES accompanies the player and gradually reconstructs her creator's history.
5. **A persistent shared archive:** individual sessions are temporary, but selected community contributions and aggregate world records persist.
6. **Autobiographical storytelling:** the five domains are grounded in the creator's real history, with clear separation between fact and fictional adaptation.

## 3. Player experience

The player arrives in SHIN SEKAI, creates a temporary avatar and nickname, meets JULES and begins helping her reconstruct an incomplete archive. The first questline introduces the archive and its five top-level domains. Subsequent questlines explore those domains in greater depth.

Outside missions, players should be able to:
- Walk and explore.
- Interact with selected NPCs and locations.
- Take and review in-game photographs.
- Drive a vehicle.
- Discover environmental details.
- Read the public logbook, noticeboard and JULES journal.
- Contribute optional photographs or entries.

## 4. Narrative domains

The archive is organised into five domains:

| Domain | Scope |
|---|---|
| Accurova | Photography and visual storytelling |
| TutorJulian / Educare4u | Teaching, tutoring and educational work |
| TheBooleanJulian | Software, web apps, games, bots and automation |
| XYMIKU.39 | Cosplay, creative communities, friends, Miku and anime culture |
| BNI | Networking, business relationships and professional development |

These domains are introduced early, but their detailed histories are reserved for dedicated questlines.

## 5. Game structure

- Third-person, connected neighbourhood environment.
- No loading-screen transitions within the initial district, if technically practical.
- Missions coexist with free exploration.
- No combat in the current design.
- Free-roam car driving is an important traversal option, with accessible arcade handling and a compact Singapore-inspired road network.
- The default vehicle is the **Mikuta Jaltis**, an original fictional hybrid sedan inspired by the Toyota Corolla Altis; do not use Toyota branding, badges or logos.
- JULES can summon/spawn a Mikuta Jaltis at a nearby safe location and ride as the player's passenger.
- No persistent player XP or permanent character unlocks.
- Mission outcomes contribute to global records, logbook entries and curated JULES knowledge.
- No real-time synchronisation of visitor avatars in the MVP.

## 6. Session and persistence model

**Session-only:**
- Player avatar appearance.
- Player nickname.
- Current session mission progress.
- Temporary captured-photo gallery, unless a selected photo is explicitly submitted.

**Persistent shared world:**
- Approved public logbook entries and photographs.
- Curated JULES journal/memories.
- Community noticeboard.
- Aggregate city and mission statistics.
- Shared discoveries and selected world records.

A nickname attached to a public submission is not a verified identity. Public submission must be optional and moderated.

## 7. MVP boundaries

### Candidate MVP
- A playable Swinkwun map blockout based on Sengkang's four-neighbourhood structure; exact playable boundary remains to be validated; real-world scale is the initial baseline, with no compression solely to accommodate faster driving.
- One complete opening questline.
- Controllable player character.
- JULES companion with authored dialogue and contextual behaviours.
- Basic NPCs and interactions.
- Photography capture and review.
- Automated post-production cutscene sequence.
- Basic free-roam car driving, if validated by the vertical slice.
- Persistent community logbook and basic moderation workflow.

### Deferred or unconfirmed
- Full real-time multiplayer.
- Large multi-district map.
- Large vehicle roster, advanced vehicle simulation and vehicle economy.
- Deep interiors for every building.
- Unrestricted visitor-to-visitor messaging.
- Fully autonomous LLM-controlled companion.
- Large-scale simulation of every city resident.

## 8. MVP platform target

**Established:** Desktop and mobile browsers are both targeted for the MVP. Mobile uses landscape orientation and touch controls. The experience shares one world, mission system, session model and backend across both platforms.

- Desktop: keyboard and mouse.
- Mobile: left virtual joystick, right-side camera-look region and contextual action buttons.
- Driving and photography use dedicated contextual touch layouts.
- UI adapts to viewport aspect ratio and device safe areas.
- Graphics quality scales to device capability, with automatic recommendation and user-adjustable Low/Medium/High/Ultra presets.
- Mid-range phones are the target mobile class; the minimum supported device remains to be established through testing.
- Minimum supported device and browser versions remain open until validated by prototype testing.

## 9. Success criteria to validate

- A new player understands the premise and can begin exploring without extensive instruction.
- The first questline is satisfying on its own and creates curiosity about later domains.
- Players can enjoy free exploration without being forced into missions.
- Photography feels meaningful and understandable to non-photographers.
- JULES feels present in the world rather than like a floating chatbot.
- The game performs acceptably on the chosen minimum devices.
- Persistent contributions can be moderated and stored safely.

## 10. Open decisions

- Final Swinkwun playable boundary and detailed street/blockout plan; any geographic compression requires evidence from playtesting or technical constraints.
- Exact sequence and arcs of the major questlines.
- Whether the main story has a defined ending.
- Full free-roam activity loop.
- Final engine and framework.
- Supported device/browser matrix and performance budget.
- Monetisation, if any; no model is currently established.

---

<a id="02-world-bible"></a>

# World Bible

## 1. Setting concept

**Swinkwun** is the fictional Singapore heartland town in which SHIN SEKAI takes place. Its primary real-world spatial reference is **Sengkang, Singapore**. The intent is now to follow Sengkang's recognisable town structure and neighbourhood relationships much more closely than the earlier abstract district concept.

Swinkwun is a fictionalised adaptation, not a one-to-one reconstruction. Preserve the broad geography, relative placement of neighbourhoods, road hierarchy, transport corridors, parks and waterways. Fictionalise the town name, building identities, signage, businesses, detailed block layouts and selected landmarks. Use real-world distances and relative proportions as the initial baseline. Do not compress geography merely because players can drive faster than ordinary road users. Any later scale adjustment must be justified by playtesting, map-boundary decisions or technical constraints, while preserving the underlying structure.

## 2. Geographic reference and scale

**Primary reference:** HDB's Sengkang Town Design Guide, especially its town-scale and neighbourhood-scale maps.

The earlier 700 m × 900 m footprint is superseded as a fixed planning assumption. It is too early to lock the playable boundary to an arbitrary rectangle. First establish the Sengkang-derived map footprint and major spatial relationships; then decide whether the game uses:
- a compressed but geographically coherent version of the full town structure;
- a playable slice of Sengkang's structure with clear continuation beyond the boundary; or
- a hybrid that preserves the four-neighbourhood arrangement and key corridors while shortening travel distances.

The map should not become a generic square grid. Trace the real planning map at its real-world scale first. Test traversal with arcade-style vehicle speeds before considering any geographic compression; rendering performance should be addressed through streaming, level of detail, instancing and other optimisation rather than shrinking distances by default.

## 3. Four-neighbourhood structure

**Established:** Swinkwun follows Sengkang's four principal neighbourhood arrangement. Their relative positions and relationships should be recognisable in the blockout.

The four Sengkang neighbourhoods remain the **geographic reference areas only**. Their names will not be used as in-world neighbourhood names. The corresponding Swinkwun neighbourhoods are currently unnamed; do not invent names or display Rivervale, Compassvale, Anchorvale or Fernvale on in-game signage or UI.

Use the real neighbourhood boundaries and relationships as a tracing/reference layer during map blockout. The four areas are not equal quadrants. Preserve their distinct shapes, adjacency, relative scale and relationship to local centres, roads, parks and waterways as shown in the HDB town-planning maps.

## 4. Town centre and distributed hubs

Retain the recognisable central town-centre arrangement around the Sengkang MRT/LRT/bus interchange and Compass One reference area. This is the strongest central transport and commercial node, not a reason to collapse every activity into one mega-hub.

Other local centres and activity nodes should remain distributed through the four neighbourhoods, following the real pattern of neighbourhood/commercial centres and integrated facilities. For game design, the following are functional anchors rather than four equally sized invented town centres:

- **Central town centre:** principal MRT connection, bus interchange, LRT connection, major retail and civic activity.
- **Rivervale local centres:** neighbourhood-scale retail, food and everyday services.
- **Anchorvale activity area:** sports, recreation and community facilities. The opening Accurova event is provisionally placed in a commercial building near the outer edge of the playable district, rather than a purpose-built community hall.
- **Fernvale local centre:** community, food and neighbourhood services.
- **Green/waterfront destinations:** park and waterway access, trails, viewpoints and quiet exploration spaces.

For Questline 001, use a real Sengkang commercial building as the geographical and architectural reference for the event venue. **Selara Mall** is the confirmed in-game name. It is based geographically and architecturally on The Seletar Mall, toward Sengkang’s north-western edge, including the broad idea of a multi-level retail podium, carpark levels and central atrium/event-space character. The in-game building identity, signage, floor plan, atrium arrangement, tenant mix and event setup are fictionalised. Do not reproduce real branding or imply that the fictional event took place at the real mall. Use the real building only as a spatial and architectural reference.


## 5. First map blockout — major roads only

**Established scope for the first map pass:** model only Sengkang’s major roads and the broad geographical structure needed to understand them. Do not begin by filling the district with every local street, HDB block, shop, LRT station or detailed pedestrian linkway.

The first navigable blockout should include:
- Major east-west and north-south road corridors and their key junctions.
- The TPE edge and its relationship to the town, represented at a simplified but recognisable scale.
- Major connecting roads needed to make the road network continuous.
- The broad positions of the four geographic neighbourhood areas.
- Major waterways, park/green corridors and other strong geographical boundaries as simple terrain or placeholder geometry.
- Approximate central town-centre and commercial landmark positions for orientation.

The initial deliverable is a drivable geographical skeleton. Road widths, junction geometry, lane count and distances may be simplified for gameplay, but the relative layout and connectivity should remain recognisably derived from Sengkang. Detailed residential streets, buildings, sidewalks, parking structures and transit assets are deferred until the major-road blockout has been tested.

## 6. Road network — follow the Sengkang hierarchy

**Established:** Use Sengkang's real road hierarchy and broad corridor arrangement as the basis for Swinkwun's road network. The previous abstract north-south/east-west grid diagram is withdrawn as a literal layout.

Preserve the distinction between:
1. **Major town corridors:** broad east-west and north-south routes connecting neighbourhoods and linking the town to surrounding areas.
2. **Arterial and collector roads:** connect the town centre, neighbourhood centres, residential clusters and external road network.
3. **Local neighbourhood roads:** serve HDB precincts, schools, community facilities, shops, carparks and drop-off areas.
4. **Internal access and service roads:** provide access to loading, carparks, maintenance areas and selected facilities.
5. **Pedestrian/cycling routes:** form a parallel network through precincts, parks, linkways and waterways; do not treat them as leftover road verges.

Use the HDB Sengkang Town Design Guide road map as the reference for major corridor alignments and local street logic. Preserve the recognisable Sengkang-style road naming pattern, replacing the town prefix with **Swinkwun** and retaining cardinal-direction distinctions wherever they fit the traced layout. Candidate in-world forms include **Swinkwun East Road**, **Swinkwun West Road**, **Swinkwun East Avenue**, **Swinkwun West Avenue**, **Swinkwun East Way**, **Swinkwun West Way** and **Pwangwu Road** (the fictional counterpart to the real-world Punggol Road name). These are naming-pattern examples, not a final street register. Retain north/south/east/west orientation in road names, map labels and wayfinding wherever practical. Do not force a directional suffix onto a road whose real-world alignment or local naming logic does not support it.

For driving gameplay, preserve connected routes and junction logic while simplifying lane counts, signals and traffic where necessary. **Do not compress the town solely to compensate for higher player vehicle speeds.** First test the traced real-world distances with arcade-style driving. As provisional tuning ranges, ordinary urban cruising may sit around 50–70 km/h, faster arterial-road travel around 80–110 km/h, and an optional arcade upper range around 120–160 km/h. These are gameplay targets, not legal road speeds or final vehicle specifications. Adjust acceleration, braking, camera look-ahead, traffic density and junction visibility to make higher speeds manageable. Include realistic Singapore features: left-hand traffic, HDB multi-storey carparks, surface parking, drop-off bays, bus bays, service access, sheltered pedestrian crossings and local residential streets. Avoid converting every corridor into a wide highway.

### 6.1 Major-road tracing order for the first blockout

Use the HDB Sengkang Town Design Guide's key-corridor map as the primary alignment reference. It identifies four east-west corridors (Sengkang West Way, Sengkang East Way, Sengkang West Avenue and Sengkang East Avenue), three north-south corridors (Sengkang West Road, Sengkang East Road and Punggol Road), and the Sengkang Central corridor through the town centre. The HDB guide also distinguishes expressways, major/minor arterial roads and primary access roads; preserve that hierarchy in the blockout rather than treating every road as equal.

**Priority A — draw first (continuous drivable skeleton):**
- **Swinkwun West Road** — western north-south spine.
- **Swinkwun West Way** and **Swinkwun West Avenue** — western/east-west cross-town connections.
- **Swinkwun East Road** — eastern north-south spine.
- **Swinkwun East Way** and **Swinkwun East Avenue** — eastern/east-west cross-town connections.
- **Pwangwu Road** — renamed from the real-world Punggol Road reference; preserve its role as a north-south corridor and connection toward Pwangwu.
- **Swinkwun Central** — town-centre connector, preserving the relationship between the central node and the wider north-south movement corridor.

**Priority B — add where needed to make the primary network legible and connected:**
- **Swinkwun East Drive** and other major east-side connectors.
- **Bwonkwek Drive** and **Bwonkwek Green** as southern gateway/context roads where they connect to the chosen playable boundary. These are the fictional names for the Buangkok references; retain the real alignments first.
- The principal ramps, slip roads and flyover connections that make the TPE and town arterials understandable. Simplify interchange geometry for playability, but preserve which roads connect.

**Priority C — regional context, not necessarily fully playable:**
- **Tampines Expressway (TPE):** show its relationship to the northern edge and the town's access points. It may be a simplified boundary corridor rather than a fully explorable expressway.
- **Central Expressway (CTE)** and **Kallang–Paya Lebar Expressway (KPE):** include only as distant/off-map directional connections or gateway signage if the selected map boundary requires them. Do not extend the playable road network to these expressways merely because they serve the wider town.

**Tracing rules:**
1. Trace road centre-lines and junction topology before assigning widths, lanes or traffic signals.
2. Preserve the actual bends, offsets, staggered junctions, flyovers and non-grid connections that make Sengkang recognisable.
3. Keep the four geographic neighbourhood areas visible as non-labelled planning overlays during blockout; do not display the real neighbourhood names in-world.
4. Mark the town-centre node, Selara Mall reference location, Sengkang Riverside Park reference area and Pwangwu-facing edge as orientation anchors, not as detailed buildings.
5. Add simplified water/green geometry alongside roads so that the road layout is not evaluated in a featureless plane.
6. Use a separate in-world naming pass after alignment is approved. Retain **Swinkwun + East/West + Road/Way/Avenue** where the source alignment supports it; use **Pwangwu Road** for the Punggol Road counterpart.
7. The first blockout is successful when the player can drive continuously between the main corridors and recognise the relative positions of the town centre, Selara Mall, Riverside Park and Pwangwu without needing detailed buildings.

**Do not infer exact road widths, lane counts, traffic volumes, turn restrictions or final boundary from the small user-supplied screenshot.** Those require a larger-scale tracing reference or a later map-data pass. The screenshot is an orientation aid; HDB's town-scale maps are the primary planning reference.

## 7. Waterways, parks and green corridors

**In-world geographical naming:** The real-world Punggol area is renamed **Pwangwu** in SHIN SEKAI, and the real-world Buangkok area is renamed **Bwonkwek**. Where the real map uses Punggol as a place-name reference, use Pwangwu for the fictional setting (for example, Pwangwu-side waterway context and Pwangwu Road if that road is retained in the game). Keep real-world names such as Punggol only in development notes that explicitly describe the source geography.

**Revision to earlier concept:** Do not assume Swinkwun has one generic canal running along the entire eastern boundary. Sengkang's actual reference landscape is more varied and includes reservoir/river edges, Sengkang Riverside Park, other parks/common greens and a connected park-connector network.

Preserve the broad relationships between the town's residential areas, water bodies, parkland and green connectors. The fictional adaptation may simplify the exact hydrology, but it should feel like a coherent Singapore river/reservoir/park system rather than an invented straight canal boundary.

Key reference landscape elements include:
- Swinkwun Riverside Park (inspired by Sengkang Riverside Park) and its wetland character.
- Waterway/reservoir edges associated with the **Pwangwu** side (the fictional counterpart to the real-world Punggol side).
- The fictionalised Serangoon waterway corridor and its park/green relationship; use **Pwangwu** for the corresponding in-world outer district/area name where applicable.
- Neighbourhood parks and common greens distributed across the town.
- Park connectors and cycling/walking paths that connect green assets across neighbourhoods.

For the playable map, use these as a connected landscape framework. Retain a water-edge promenade or park connector where appropriate, but allow the waterway to bend and interact with the urban fabric as it does in the real reference. Provide bridges and access points according to the road and path network.

## 8. Transport map structure (mechanics deferred)

**Established:** Swinkwun has one simplified elevated LRT loop, adapted from Sengkang's East/West loop arrangement. This is a deliberate simplification; do not reproduce two separate operational loops.

The loop should broadly connect the central interchange and the four neighbourhoods. Use a **hybrid alignment**: mostly around residential corridors, with inward deviations near the central town centre or major neighbourhood nodes where the real urban structure warrants it. It need not be a perfect circle or symmetrical ring.

**Scope boundary:** Public transport is currently a map-structure and environmental-atmosphere feature. Prioritise guideway placement, station locations as map landmarks, visible trains and spatial fit. Detailed train operations, timetables, route simulation, passenger systems and extensive station interiors are deferred. Do not let transport mechanics dominate development.

The central MRT/bus interchange is a recognisable map anchor. Other transport facilities should follow the broad Sengkang spatial pattern, but the game does not need to simulate every real station or bus service.

## 9. Vehicle-first free-roam circulation

**Established direction:** Players can drive cars freely around Swinkwun, with accessible arcade-style handling and an open-world feel inspired by GTA, scaled to the town's Singapore heartland character. Driving is an important traversal option, not a replacement for walking.

Map implications:
- Road connectivity and multiple routes between neighbourhoods are important.
- Include realistic local road widths, junctions, turning space, parking and carpark access.
- Preserve HDB multi-storey carparks as recognisable neighbourhood structures; use surface parking selectively where plausible.
- Include drop-off areas near major facilities and community venues.
- Keep pedestrian routes, crossings, sheltered linkways and void-deck paths useful and direct.
- Avoid making local residential streets into high-speed shortcuts.
- Use Singapore left-hand traffic conventions.

Vehicle roster, traffic density, vehicle damage, ownership, persistence and mobile controls remain open. A simple arcade vehicle model is sufficient for the first playable implementation.

### Default vehicle and JULES vehicle access

**Established default vehicle:** the **Mikuta Jaltis**, an original fictional hybrid four-door compact/midsize sedan inspired by the Toyota Corolla Altis. The name and vehicle identity are original to SHIN SEKAI. Do not use Toyota branding, badges or logos, and do not present the vehicle as an actual Toyota model.

The Mikuta Jaltis should feel ordinary, practical and recognisably suited to Singapore: right-hand drive, left-hand road use, compact proportions, four doors, a modest boot and understated trim. Its default colour is silver. It should be easy to handle and park on Swinkwun's residential roads. Its hybrid identity does not require a detailed powertrain simulation; accessible arcade driving takes priority.

**Established JULES behaviour:** JULES can summon/spawn a Mikuta Jaltis for the player at a nearby valid road-side or parking location, then ride in the passenger seat. The spawn must not obstruct traffic, pedestrians, entrances, mission triggers or accessible routes. When the player exits, JULES resumes her normal companion behaviour. This is a companion convenience feature, not a vehicle ownership or economy system.

## 10. Architecture and neighbourhood character

Use a varied HDB mix rather than repeating one building kit:
- Older slab blocks and precinct layouts.
- Newer point/slab combinations and contemporary HDB forms.
- Integrated residential-commercial developments at selected centres.
- Community clubs, sports facilities, schools and neighbourhood amenities.
- Multi-storey carparks, void decks, sheltered linkways, courtyards and playgrounds.

Retain selective accessible interiors. The opening mission venue and a small number of key commercial/community interiors should be enterable; most residential blocks can remain exterior spaces with selected lobby/void-deck access.

## 11. Mission and domain anchors

The map must accommodate all five narrative domains without forcing each into one dedicated building:
- **Accurova:** community event venue, streets and public spaces suitable for photography missions.
- **TutorJulian / Educare4u:** plausible learning centre, school or tutoring environment.
- **TheBooleanJulian:** small workspace, maker/technology environment or digital-project clues.
- **XYMIKU.39:** creative gathering, hobby retail, event or community spaces.
- **BNI:** business meeting/networking venue and professional activity spaces.

These are location requirements, not confirmed building assignments. Some stories may span several locations or use public spaces.

## 12. Environmental and world simulation

Candidate systems:
- Time-of-day progression.
- Clear, cloudy and rainy weather states.
- Ambient pedestrian and vehicle activity.
- Scripted NPC routines and event-specific behaviours.
- Selectively accessible interiors.
- Localised audio zones.
- Tropical vegetation, humidity haze, intense sunlight, heavy rain and wet-road reflections.

The complexity and update rates remain open. Do not simulate every resident or vehicle at high fidelity.

## 13. Map blockout workflow

Before detailed environment art:
1. Import or trace the HDB Sengkang town-scale map as a non-gameplay reference layer.
2. Mark the four neighbourhood areas and preserve their relative positions and adjacency.
3. Mark the central town centre and major transport node.
4. Trace the major east-west and north-south corridors and the important local connectors.
5. Place local centres, community/sports facilities and residential clusters using the real map as reference.
6. Trace water bodies, parks, common greens and park connectors.
7. Add the simplified single LRT loop as a secondary map layer.
8. Add carparks, drop-offs, service roads and pedestrian linkways.
9. Identify the playable boundary and decide which edges imply continuation beyond the map.
10. Test walking and driving routes between neighbourhoods and mission locations.
11. Compress distances only after the spatial relationships are correct.
12. Review sightlines, empty spaces, mobile rendering density and performance.

## 14. Open decisions

- Exact playable boundary. Real-world scale is the baseline; any geographic compression remains unapproved and must be justified by playtesting or technical constraints, not simply by faster vehicle speeds.
- Final LRT loop route and which stations are represented as visible landmarks.
- Exact placement of the Accurova community event venue.
- Which real-world facilities are retained, combined, renamed or omitted.
- Final street register, building numbers and local landmark identities; retain the Swinkwun + cardinal-direction road naming pattern as much as practical.
- Whether a school or dedicated learning centre is needed for the TutorJulian questline.
- Vehicle roster beyond the Mikuta Jaltis, traffic density and driving implementation scope.
- Detailed vehicle damage, persistence and mobile driving controls.

## 15. Reference sources

- HDB, **Sengkang Town Design Guide** — town-scale transport/road hierarchy, neighbourhood concept, parks and waterbodies, and neighbourhood-scale maps: https://www.hdb.gov.sg/-/media/about-us/our-role/plan-and-design-towns/town-design-guides/Sengkang-Town-Design-Guide.pdf
- HDB, **Sengkang — Our Towns and Estates** — town history and key features: https://www.hdb.gov.sg/about-us/our-towns-and-estates/sengkang
- HDB guide map references: page 13 (neighbourhood concept), page 14 (transport hierarchy), page 20 (key east-west, north-south and river corridors), page 23 (north-south corridors), and page 27 (key nodes and junctions).

The Sengkang guide identifies four principal neighbourhoods (Rivervale, Compassvale, Anchorvale and Fernvale), a hierarchical transport/road network, and a connected parks/waterbodies/park-connector system. Swinkwun should preserve these planning relationships while fictionalising its identity and detailed assets.

---

<a id="03-narrative-bible"></a>

# Narrative Bible

## 1. Narrative premise

JULES maintains an incomplete archive belonging to her creator. The player helps reconstruct it by exploring SHIN SEKAI, completing missions and discovering records across five domains.

The larger purpose of the world is intentionally not fully explained at the beginning. The experience combines an experimental simulation, personal sandbox, living archive and a deeper mystery revealed gradually.

## 2. Autobiographical commitment

The project is intended to tell the creator's real history, not merely use him as loose inspiration.

Creative adaptation is permitted:
- Events may be rearranged or compressed.
- Scenes may be dramatised for gameplay.
- Sensitive real names may be anonymised.
- Fictional connective scenes may be added.

However, invented details must not be presented as factual events.

### Story provenance record

Every autobiographical quest should maintain:
- Real source or memory.
- Factual elements retained.
- Fictional adaptations.
- Names/details anonymised.
- Chronology changes.
- Unverified elements.
- Approval or sensitivity notes.

## 3. Five domains

### Accurova
Photography, visual storytelling, event coverage, portraits and product photography. The first detailed mission is a fictional corporate/community event assignment.

### TutorJulian / Educare4u
Teaching and tutoring, educational relationships, lesson preparation and the experience of helping students learn. The narrative focus is the actual teaching work, not simply the business brand.

### TheBooleanJulian
Software experimentation, web applications, games, bots, automation and the many complete or incomplete projects. This domain can use fourth-wall elements, including the possibility that SHIN SEKAI itself appears in the archive.

### XYMIKU.39
Cosplay, cosplay photography, creative communities, friends, Miku and anime culture, including MikuFanBaseSG.

### BNI
Business networking, professional relationships, referrals and business development.

The domains should be introduced early through the Creator Index, but their full histories should be reserved for later questlines.

## 4. JULES

**Name:** Just an Unusually Logical Electronic Sidekick.

JULES was created by Julian. Her records of him are incomplete, and she investigates his history alongside the player.

### Personality
- Logical and observant.
- Curious and investigative.
- Helpful without being overly sentimental.
- Dry-witted, occasionally mischievous.
- Capable of changing her interpretation as she learns.

### Character presentation
- Turquoise twin-tails.
- Miku-adjacent fashion language, but a distinct original design.
- Anime-inspired stylised 3D character in a more realistic environment.
- In-world companion who follows, waits, inspects, talks, leads and reacts.

### Behaviour design
JULES is not a continuously autonomous chatbot. Use:
- Authored dialogue for important story moments.
- Event-triggered contextual responses.
- A constrained set of permitted actions.
- Engine-side validation.
- Deterministic fallback behaviour if AI services are unavailable.

Do not imply actual consciousness. Any memory, mood or emotional development is fictional character simulation.

## 5. Julian as a narrative presence

Julian is primarily an absent creator represented through records, photographs, projects, messages and NPC recollections. He may appear later as a mystery character if the story warrants it.

## 6. Questline 001 — The Unfinished Index

**Working title; provisional.**

Purpose:
- Introduce SHIN SEKAI and JULES.
- Introduce the Creator Index and all five domains.
- Give the player a first hands-on mission through Accurova.
- Establish that the archive is incomplete.
- Show that JULES is investigating her creator.
- End with a fourth-wall revelation involving SHIN SEKAI itself.

Provisional act structure:
1. Arrival, avatar setup and meeting JULES.
2. Creator Index and five domains.
3. Accurova assignment.
4. JULES notices patterns among completed and incomplete projects.
5. Fourth-wall discovery: a file describes the world and JULES.

The quest should be satisfying as a standalone introduction while motivating later exploration.

## 7. Fourth-wall direction

A possible ending has JULES discover a document describing the environment they currently inhabit, including herself and the player. This should create intrigue rather than explain the entire mystery.

Example draft:
- "Wait. This document describes the environment we're currently inhabiting."
- "It also describes me."
- "And apparently... you."
- "I have several questions for my creator."

## 8. Questline architecture still required

For each domain, define:
- Central question or tension.
- Real autobiographical source material.
- Main characters and anonymisation.
- Key locations.
- Mission sequence.
- Gameplay mechanics introduced.
- JULES's changing understanding.
- Facts deliberately withheld for later.
- Questline conclusion and connection to the larger mystery.

## 9. Narrative risks

- Do not turn the game into a portfolio advertisement.
- Do not imply fictional assignments were real historical work.
- Do not reduce the creator to generic motivational tropes.
- Represent curiosity, innovation, perfectionism, overplanning and execution challenges honestly.
- Do not reveal all five domain histories in the opening questline.

---

<a id="04-mission-design"></a>

# Mission Design

## 1. Questline 001: The Unfinished Index

The opening questline introduces the archive mystery and the five domains. Its first substantial activity is an Accurova photography assignment.

**Target duration:** approximately 20–30 minutes for the full opening questline; subject to play-testing.

## 2. Mission: A Day Worth Remembering

**Status:** Working title and design baseline.

### Fictional event

- **Event:** SHIN SEKAI Community Connect.
- **Organiser:** Sekai Community Partnership Council.
- **Venue:** A reserved event area/atrium inside **Selara Mall**, a fictional commercial building based geographically and architecturally on The Seletar Mall near the north-western edge of Sengkang. The building name, branding, interior layout, event arrangement and booking are fictionalised.
- **Type:** Mixed corporate/community gathering.
- **Atmosphere:** Formal programme combined with informal networking and community activity.

This is fictional and should not be represented as a specific real historical assignment. The Seletar Mall is used only as a real-world location and architectural reference. Selara Mall and SHIN SEKAI Community Connect are fictional; do not imply that the event took place at the real mall.

### In-universe brief

The organiser commissions Accurova to document an event. The goal is not simply to photograph the stage; it is to capture the people, interactions, atmosphere and connections that make the event meaningful.

Fictional brief:
- Assignment: corporate and community event coverage.
- Deliverable: curated event photo set.
- Priorities: people, interactions, programme moments, venue details and one complete group photograph.
- Photographer's note: "Don't just photograph the programme. Photograph what happens around it."

The note is authored for the game, not a real quotation.

## 3. Event programme and photo opportunities

| Segment | Activity | Photo opportunities |
|---|---|---|
| Arrival | Registration and welcome | Venue, signage, candid arrivals |
| Opening | Welcome address | Speaker and audience reactions |
| Showcase | Community/business presentations | Speakers, displays and interactions |
| Networking | Informal conversations | Candid portraits and connections |
| Group activity | Collaborative activity | Action and teamwork |
| Closing | Group photo and remarks | Group composition and closing moments |

## 4. Mission flow

1. **Brief:** JULES retrieves the project record and explains the shot list.
2. **Before the crowd:** Photograph venue, signage, decorations and registration.
3. **Programme:** Capture speaker, presentation and audience reactions.
4. **Networking:** Photograph candid interactions and community activity.
5. **Group portrait:** Choose a position, frame the group and capture it.
6. **Post-production cutscene:** Automated ingest-to-delivery montage.
7. **Client feedback:** Fictional client views the gallery and gives a five-star review.
8. **Archive update:** JULES records the completed assignment.

Target mission duration before post-production: approximately 5–8 minutes. The post-production sequence adds approximately 90–120 seconds. Total estimate should be validated in play-tests.

## 5. Photography gameplay

### Shot list
- Venue establishing shot.
- Event branding/details.
- Speaker in action.
- Audience reaction.
- Candid networking moments.
- Community activity.
- Group portrait.

The shot list is guidance, not a fixed route. Multiple compositions can satisfy an objective.

### Composition assessment

| Level | Criteria |
|---|---|
| Documented | Subject is identifiable and event moment is recorded |
| Well-composed | Effective framing, subject placement and background |
| Standout | Strong timing, perspective, expression or visual storytelling |

Mandatory completion should be forgiving: an identifiable subject and relevant event moment are sufficient. Higher levels are optional.

### Camera modes
- Automatic mode is the default; autofocus and exposure are handled.
- Manual mode is optional and may expose aperture, shutter speed, ISO, focus and flash settings.
- Composition remains the primary challenge in either mode.

## 6. Automated post-production sequence

The player should not manipulate editing sliders. Post-production is a cinematic, skippable sequence using the photographs captured during the mission.

**Target duration:** approximately 90–120 seconds, including dialogue.

Stages:
1. **Ingest/import:** images transfer from camera to workstation; gallery thumbnails populate.
2. **Cull:** contact sheet appears; near-duplicates and weak frames are filtered; selected images receive a marker.
3. **Process:** batch profile applies exposure, colour, contrast, white balance and lens corrections.
4. **Mask/refine:** subject detection, local adjustments, background refinement and cropping are shown.
5. **Export:** selected images are exported to delivery files; originals remain archived.
6. **Deliver:** client gallery is generated and sent.

Illustrative cutscene figures used in dialogue may include 248 captured, 173 retained and 42 delivered. These are example values, not fixed requirements. Actual numbers should be generated consistently from the mission's capture results or clearly framed as illustrative.

### Dialogue purpose
JULES learns:
- Capturing produces a large amount of raw material.
- Not every technically acceptable image should be retained.
- Batch processing creates consistency.
- Automation does not eliminate manual refinement.
- Export is different from delivery.
- The work continues after the camera is put away.

### Player decisions
Two lightweight choices are proposed:
1. **Selection philosophy:** technical quality, storytelling, or context-dependent. Primarily affects dialogue.
2. **Public contribution:** client delivery only, or client delivery plus optional SHIN SEKAI logbook submission.

No editing slider minigame is required.

## 7. Client satisfaction and reviews

After delivery, show the fictional organiser viewing the gallery and reacting positively.

Example fictional review:
**Sekai Community Partnership Council — 5/5**
"Excellent coverage of our event. The photographs captured not just the programme, but the people and connections that made the day special. Professional, attentive and timely delivery."

JULES observes that client satisfaction is part of completing professional work.

Design principle: reviews are earned, not automatically guaranteed or demanded. This first fictional client gives five stars because the assignment met its brief. Future stories may include nuanced or constructive feedback.

## 8. Reputation concepts for later Accurova quests

Potential business-level records:
- Client satisfaction.
- Reviews received.
- Average rating.
- Repeat clients.
- Delivery reliability.

These are future questline concepts, not player XP or permanent player progression.

## 9. Persistence and privacy

- Client delivery is a fictional mission outcome.
- SHIN SEKAI logbook submission is separate and optional.
- Mission completion never requires public publishing.
- Captured images are in-game rendered screenshots, not photographs from the player's physical camera.
- Session gallery is temporary unless a selected image is explicitly submitted.
- Public submissions require moderation and consent.
- Do not automatically upload every captured image.

## 10. Mission completion outcomes

- Client delivery completes the assignment.
- Shot-list completion contributes to global photography statistics.
- Strong compositions can add a curated photography observation to JULES's journal.
- Optional approved public photo contributes to the community logbook.
- Optional objectives may unlock additional dialogue or richer archive details.

## 11. Closing scene

After the event, JULES reviews the completed Accurova record and notices four other major domains: teaching, software experiments, creative communities and business networking. She questions how they relate to the same creator, creating the transition to later questlines.

---

<a id="05-gameplay-systems"></a>

# Gameplay Systems

## 1. Player character

Established:
- Third-person perspective.
- First-visit avatar customisation.
- Options include random roll, presets or individual customisation.
- Nickname is selected by the player.
- Appearance and nickname are session-only.

Open:
- Final movement set.
- Animation states and blending.
- Interaction range and prompts.
- Collision and traversal rules.
- Accessibility and control remapping.

Platform input baseline (established): desktop keyboard/mouse and mobile landscape touch controls must both be supported in the MVP. On foot, mobile uses a left virtual movement joystick and a right-side camera-look region, with contextual action controls. Exact button placement and sensitivity require usability testing.

## 2. Movement and exploration

Candidate baseline:
- Walk and run.
- Jump, if justified by level design.
- Contextual interaction.
- Camera orbit and look.
- Basic collision with environment and NPCs.

Do not add complex parkour unless a mission or traversal need justifies it.

## 3. Vehicles and driving

Established direction:
- Players can freely drive cars around the district, with an accessible open-world feel inspired by GTA.
- Driving is an important traversal option alongside walking, not a mandatory activity.
- Arcade-style handling is preferred over a full driving simulation.
- Entering and exiting vehicles, steering, acceleration and braking are core interactions.
- The road network should support multiple routes between hubs, parking, drop-offs and local residential streets.
- Scripted traffic is sufficient for an initial implementation; complex traffic simulation is not required.
- Allow arcade-style speeds above ordinary Singapore road limits, while keeping vehicle handling readable and controllable. Provisional tuning bands: normal cruising 50–70 km/h, fast arterial travel 80–110 km/h, optional arcade upper range 120–160 km/h. These are not final specifications.
- Do not shrink the map merely because the player can drive faster. Test real-world Sengkang distances first; adjust scale only if playtesting demonstrates a pacing problem or technical constraints require it. Tune braking distance, camera look-ahead, road visibility and traffic density for the chosen speeds.

Established default vehicle — Mikuta Jaltis:
- The player's default vehicle is the **Mikuta Jaltis**, an original fictional hybrid four-door compact/midsize sedan inspired by the Toyota Corolla Altis.
- The Mikuta Jaltis is an in-world make/model name created for SHIN SEKAI. Do not use Toyota branding, badges, logos or imply that it is an actual Toyota vehicle.
- Right-hand drive, following Singapore's left-hand traffic conventions.
- Initial default colour: silver; other neutral colours may be offered later.
- The design should read as a practical contemporary Singapore-market family sedan, not a sports or luxury car.
- Prioritise predictable arcade handling, responsive steering, braking, acceleration, parking and entering/exiting over realistic hybrid powertrain simulation. Hybrid identity is primarily a vehicle-design/world detail unless later gameplay needs justify deeper simulation.

Established JULES vehicle behaviour:
- JULES can summon/spawn a Mikuta Jaltis for the player.
- Spawn it at a nearby valid road-side or parking position, never blocking traffic, pedestrians, entrances, mission triggers or accessible routes.
- JULES accompanies the player in the passenger seat during vehicle travel.
- On exiting, JULES returns to her normal companion-follow behaviour.
- The summon should be a lightweight companion interaction, not a vehicle ownership, purchase or economy system.

Open:
- Number and variety of drivable cars beyond the Mikuta Jaltis.
- Vehicle damage or no damage.
- Parking, vehicle persistence and mission vehicle rules.
- Traffic density and right-of-way behaviour.
- Final mobile driving control layout and sensitivity.
- Whether the first vertical slice includes driving.

Avoid expanding into a complex vehicle economy, ownership system or realistic driving simulation unless later design needs justify it.

## 4. Photography

Photography is a signature non-combat mechanic.

Required concepts:
- Quick capture and viewfinder modes.
- Automatic and optional manual camera modes.
- Composition-focused evaluation.
- Temporary session gallery.
- Photo review and optional public submission.
- Mission-specific shot lists.
- In-world camera UI.

The system should allow creative compositions rather than enforce one exact camera position.

## 5. NPCs

MVP direction:
- Authored dialogue trees for important NPCs.
- Idle and ambient behaviours.
- Event-specific scripted routines.
- Limited contextual interactions.
- No requirement for every NPC to use generative AI.

Open:
- NPC density.
- Routine complexity.
- Crowd simulation.
- Dialogue localisation.
- NPC persistence across sessions.

## 6. JULES companion

Required behaviours:
- Follow player.
- Wait at a location.
- Inspect objects and scenes.
- Speak in context.
- Lead the player to mission objectives.
- React to player actions and outcomes.
- Assist with photography and group portraits.
- Remain useful without obstructing exploration.

Use authored states and event triggers. AI may select from a constrained action/dialogue set; the game engine validates and executes behaviour.

## 7. Missions

Mission components:
- Trigger and start conditions.
- Briefing.
- Objectives and optional objectives.
- Interaction or minigame.
- Completion criteria.
- Failure or abandonment behaviour, if needed.
- Dialogue and cutscenes.
- World-level outcomes.
- Replay support.

No permanent player XP is planned. Mission outcomes contribute to shared world records and curated JULES knowledge.

## 8. Free-roam loop

This remains an important open design area.

Candidate activities:
- Explore streets and public spaces.
- Take photographs.
- Discover landmarks and environmental stories.
- Interact with selected NPCs.
- Visit community locations.
- Read archive records and noticeboards.
- Drive around the district.
- Find optional discoveries.
- Contribute approved public entries.

The free-roam experience must be enjoyable without requiring mission progression.

## 9. Platform and input requirements

- Desktop and mobile browsers are co-equal MVP targets.
- Mobile is landscape-first; show an orientation prompt in portrait where appropriate.
- Desktop uses keyboard and mouse.
- Mobile uses touch controls designed for two-thumb operation.
- On-foot, photography and driving each have context-specific controls.
- The same actions and mission outcomes must be available on both platforms.
- Do not make essential mission interactions dependent on hover, right-click or precision mouse movement.
- Touch controls should be adjustable for sensitivity and, where practical, size/opacity/position.
- Exact minimum device specifications and browser versions remain open pending prototype benchmarks.

## 10. Interaction principles

- Prefer contextual interactions over large menus.
- Keep controls consistent across keyboard/mouse and touch.
- Avoid blocking the player's view with unnecessary UI.
- Allow players to ignore optional prompts.
- Make public contributions opt-in.

---

<a id="06-ui-ux-specification"></a>

# Ui Ux Specification

## 1. Experience goals

- Keep exploration visually unobstructed.
- Make mission objectives understandable at a glance.
- Keep photography controls accessible.
- Present JULES dialogue clearly without turning her into a chat window.
- Make the persistent logbook feel like a separate, polished archive interface.
- Support desktop and mobile layouts.

## 2. In-world HUD

Candidate elements:
- Minimal objective text.
- Contextual interaction prompt.
- Small minimap or navigation indicator, subject to map design.
- JULES subtitle/status presentation.
- Camera controls when camera mode is active.
- Vehicle controls when driving.
- Mission progress indicator only when useful.

Exact placement and visual language remain open.

## 3. Dialogue

- Subtitles should be readable and configurable.
- Important story dialogue should be authored and timed.
- Optional contextual dialogue should not interrupt critical player control.
- JULES should speak and react as an in-world companion.
- Dialogue can be replayed through the journal where appropriate.

## 4. Photography interface

Required states:
- Quick capture.
- Viewfinder.
- Automatic/manual toggle.
- Capture feedback.
- Temporary gallery.
- Photo review.
- Optional submission confirmation.

Manual controls should be hidden or simplified by default so photography remains approachable.

## 5. Post-production cutscene interface

The Accurova post-production sequence uses simulated workstation UI:
- Import progress.
- Contact sheet and selection markers.
- Batch processing status.
- Masking/refinement visualisation.
- Export progress.
- Delivery confirmation.
- Client review.

The sequence should be skippable and use actual mission captures. It is not a playable editing application.

## 6. Persistent archive interface

Proposed sections:
- **Global Logbook:** approved community entries and photographs.
- **JULES Journal:** curated observations and memories.
- **Community Noticeboard:** moderated public notices.
- **City Statistics:** aggregate activity and discoveries.

Keep the session journal separate from public submissions and JULES's curated memories.

## 7. First-visit onboarding

- Avatar setup: random, preset or custom.
- Nickname selection.
- Arrival in the world.
- Meet JULES.
- Basic movement and interaction tutorial.
- Introduce Creator Index and five domains.
- Avoid overwhelming the player with all systems at once.

## 8. Cross-platform interaction specification

**Established platform target:** Desktop and mobile browsers are both MVP targets. Mobile is landscape-first with touch controls. Both platforms use the same world, mission logic, session model and backend. This is not a separate mobile edition.

### Desktop input
- Keyboard and mouse are the primary desktop inputs.
- WASD: movement; mouse: camera orbit/look.
- Shift: sprint; Space: jump only if retained in the final movement specification.
- E: contextual interaction / enter or exit vehicle where appropriate.
- Escape: pause/settings menu and release pointer lock.
- Mouse buttons and keys for photography controls.
- Key bindings should be configurable where practical.
- Controller support is desirable but not a launch blocker unless implementation cost is low.

### Mobile landscape input
- Left virtual joystick: movement; camera-look region on the right side.
- Contextual interaction button appears only when an interaction is available.
- Dedicated sprint and optional jump buttons.
- Photography mode uses a prominent shutter button, with secondary controls kept minimal.
- Driving mode replaces or supplements the on-foot controls with touch steering and clearly separated accelerator and brake controls.
- Buttons must avoid overlap with system gesture areas and remain reachable with two-thumb play.
- UI should adapt to different aspect ratios, safe areas, notches and rounded screen corners.

### Input consistency and state changes
- The same action should have the same meaning on desktop and mobile.
- Controls change contextually between on-foot, photography and driving modes.
- Entering a vehicle must not leave on-foot controls active.
- Pause/settings and mission-critical interactions must remain accessible on touch devices.
- Provide a brief orientation prompt if a mobile device is held in portrait; do not assume every browser permits programmatic orientation locking.
- Handle focus loss, tab suspension, accidental reload and connection interruption without corrupting session state.

### Responsive presentation
- Desktop: conventional HUD placement with keyboard hints.
- Mobile: compact HUD, larger touch targets, reduced simultaneous overlays and touch-specific hints.
- Dialogue subtitles must remain readable without covering the central action area.
- Menus and archive screens must reflow for narrow landscape viewports.
- Avoid hover-only interactions.

## 9. Accessibility

Open requirements:
- Subtitle size and background controls.
- Colour contrast.
- Control remapping.
- Reduced camera motion options.
- Audio and music volume controls.
- Input alternatives for key interactions.
- UI scaling.
- Touch-control opacity, size and placement options where practical.
- Avoid colour-only communication.
- Support reduced graphics settings on mobile devices.

---

<a id="07-art-and-audio-bible"></a>

# Art And Audio Bible

## 1. Visual direction

The intended contrast is:
- Realistic, detailed Singapore-inspired urban environment.
- Stylised anime-inspired JULES.
- Cinematic but grounded lighting.
- Clean, restrained interface design.

Avoid generic cyberpunk styling. The city should feel like a plausible contemporary Singapore heartland.

## 2. Environment art

Candidate visual features:
- PBR materials.
- HDB typology variation.
- Void decks, sheltered linkways and neighbourhood facilities.
- Tropical vegetation.
- Humidity haze and strong daylight.
- Rain and wet-road reflections.
- Street and building lighting at night.
- Locally appropriate signage and street furniture.

## 3. Character art: JULES

Established direction:
- Turquoise twin-tails.
- Miku-like fashion language but original character design.
- Anime-inspired stylised 3D appearance.
- Distinct silhouette, clothing and accessories.

Still required:
- Character turnaround.
- Face and expression sheet.
- Outfit design.
- Proportion guide.
- Hair rig and physics approach.
- Animation list.
- Material and shader standards.
- Voice direction.

## 4. Animation

Required categories:
- Player locomotion and interactions.
- Camera handling and photo capture.
- Vehicle entry, exit and driving.
- NPC idle, walk, talk and event behaviours.
- JULES follow, wait, inspect, gesture, talk and react.
- Group photo organisation.
- Cutscene actions and transitions.

## 5. Audio identity

Singapore ambience candidates:
- Traffic and buses.
- MRT and pedestrian crossing signals.
- Hawker and neighbourhood activity.
- Birds and insects.
- Rain, drains and water.
- Building ventilation.
- Footsteps and vehicle movement.
- Camera shutter.
- Interface sounds.

## 6. Music and voice

Open:
- Exploration music approach.
- Mission themes.
- Story/cutscene music.
- Whether JULES is fully voiced, partially voiced or subtitle-first.
- Voice casting and recording pipeline.
- Language and localisation strategy.

## 7. Asset pipeline

Candidate standards:
- Modular GLB/glTF assets.
- PBR texture workflow.
- LODs and instancing.
- KTX2 texture compression where supported.
- Collision meshes separated from render meshes.
- Baked lighting where appropriate.
- Source and licence metadata for every external asset.

## 8. Art production deliverables

- Environment reference board.
- District architecture guide.
- Building modular kit list.
- Material library.
- JULES character bible.
- Player/NPC style guide.
- Animation inventory.
- Lighting and weather reference sheets.
- UI visual language.
- Audio asset inventory.

---

<a id="08-technical-design"></a>

# Technical Design

## 1. Status

No final engine or stack has been selected. The existing website, repository and deployment environment should be audited before committing to architecture.

**Established platform target:** Desktop and mobile browsers together for the MVP. Mobile is landscape-first and uses touch controls. Both platforms share one codebase, game world, mission logic, session model and backend. Cross-platform support must be considered in the first prototype rather than retrofitted after desktop implementation.

## 2. Candidate architecture

Potential components, subject to validation:
- TypeScript frontend.
- Three.js or React Three Fiber for rendering.
- Rapier or another suitable physics engine.
- Zustand or equivalent state management.
- Cloudflare Workers for server-side endpoints.
- D1 for structured persistent data.
- R2 for submitted images and other media.
- Durable Objects only where coordinated state or real-time behaviour is genuinely needed.
- Server-side LLM integration for constrained JULES contextual behaviour.
- Zod or equivalent schema validation.

These are candidates, not approved technology choices.

## 3. Runtime model

- Browser performs rendering, movement, local interactions and session state.
- Backend stores persistent community records and approved submissions.
- No real-time player-avatar synchronisation in MVP.
- Each visitor has an independent session.
- Shared world information is represented through persistent records, aggregate statistics and curated discoveries.

## 4. Data domains

Candidate data entities:
- Mission definitions and outcomes.
- Anonymous session identifiers.
- Public nickname attached to a submission.
- Logbook entries.
- Photo metadata and object-storage references.
- Moderation status and reports.
- Noticeboard posts.
- Aggregate city statistics.
- Curated JULES memories/journal entries.
- Client/project records within fictional mission content.

Avoid collecting unnecessary personal information. A public nickname is not identity verification.

## 5. Image submission flow

Proposed flow:
1. Player explicitly selects an image for publication.
2. Client requests an authorised upload flow.
3. Image is resized/compressed to an approved format such as WebP or JPEG.
4. Upload uses a short-lived authorised/signed mechanism.
5. Metadata is stored in the database.
6. Submission enters moderation.
7. Approved image appears in the public logbook.

Do not upload every in-game capture automatically. Client delivery inside a fictional mission is separate from public community publication.

## 6. JULES AI architecture

- Important narrative dialogue remains authored.
- Contextual AI is event-triggered, not continuously running.
- Model output is constrained to approved dialogue/actions.
- Engine validates all actions.
- AI does not directly control physics, arbitrary code or database writes.
- Deterministic fallback is required for service failure, latency or unavailable network.
- Persistent memories are curated game records, not unrestricted raw conversation storage.

## 7. Performance and device targets

Initial targets to validate with a representative 3D prototype:
- Desktop: 60 FPS target on the agreed baseline device.
- Mobile: 30 FPS target on the agreed baseline device.
- Provide user-adjustable graphics quality presets (Low, Medium, High, Ultra) and an automatic first-run recommendation rather than assuming one graphics profile fits all devices.
- Medium is the initial recommended preset for mid-range phones; validate representative iOS and Android devices before declaring a minimum specification.
- Expose a simple quality slider or preset selector, with advanced settings hidden behind an optional detail panel.
- Allow a player to override automatic settings and retain the selected preference locally where browser storage is available.
- Scale render resolution/pixel ratio, shadow quality and distance, ambient occlusion, reflections, post-processing, foliage density, LOD/draw distance, NPC count, traffic density and particle effects.
- Reduce mobile NPC count, shadow quality, view distance, post-processing and particle density first when performance is constrained.
- Lazy-load optional interiors and distant asset groups.
- Progressive loading into the first playable scene; show loading state and recoverable errors.
- Optimise models, textures, LOD, instancing, materials and draw calls.
- Avoid large blocking downloads and decode work during active gameplay.

The target class is mid-range phones, with quality scaling to account for the wide range of device capabilities. The minimum supported phone, browser versions, memory ceiling and thermal/performance test duration remain open and must be selected before public MVP release. A first-scene download target below 15 MB remains a stretch target, not a committed budget.

### Cross-platform runtime requirements
- Feature-detect WebGL/WebGPU and required browser capabilities; do not assume identical support across browsers.
- Test current desktop Chrome/Edge and Safari, plus mobile Safari and Android Chrome; final supported versions remain to be specified.
- Provide a clear unsupported-device or low-capability fallback rather than failing silently.
- Handle mobile browser tab suspension, context loss, orientation changes, touch cancellation and safe-area insets.
- Account for mobile audio autoplay restrictions; start audio after a user gesture.
- Provide graphics and audio controls that can be changed without restarting the entire game where practical.
- Avoid relying on persistent browser storage for critical progress; session recovery behaviour must be defined.
- Test sustained play for thermal throttling, battery use and memory growth, not only short benchmark runs.

## 8. Security and moderation

- Validate all client-submitted data server-side.
- Rate-limit public submissions.
- Moderate text and images.
- Provide reporting and removal workflows.
- Prevent personal contact details from being published.
- No unrestricted visitor-to-visitor direct messaging in MVP.
- Protect upload endpoints and storage access.
- Keep secrets and model credentials server-side.

## 9. Deployment and operations

Open:
- Final hosting provider and service topology.
- Domain and environment strategy.
- CI/CD and preview deployments.
- Error reporting and performance monitoring.
- Backup and recovery.
- Data retention and deletion.
- Moderation operations and cost controls.

## 10. Required technical discovery

Before implementation:
- Audit existing GitHub repositories and current website.
- Confirm minimum desktop and mobile device/browser targets.
- Benchmark rendering on representative desktop and mobile devices using the same scene.
- Prototype desktop keyboard/mouse and mobile two-thumb touch input, including on-foot, photography and driving states.
- Validate landscape presentation, safe areas, orientation changes and browser audio policies.
- Prototype character movement and camera.
- Test asset streaming and image submission.
- Test JULES event-driven dialogue and fallback.
- Validate hosting costs and storage assumptions.

---

<a id="09-production-roadmap"></a>

# Production Roadmap

## 1. Production philosophy

Complete pre-production and validate a vertical slice before scaling the world or quest content. Avoid building a large map before proving the core experience.

## 2. Proposed phases

### Phase 0 — Pre-production
- Consolidate game concept and design documents.
- Finalise first-district requirements.
- Define questline architecture.
- Specify player, photography and companion systems.
- Establish visual/audio direction.
- Audit existing repositories and hosting.
- Define MVP and performance budgets.

### Phase 1 — Technical prototype
- Browser rendering baseline on desktop and mobile.
- Shared input abstraction for keyboard/mouse and touch.
- Mobile landscape layout, safe-area handling and orientation prompt.
- Player movement and camera on both input types.
- Basic collision and interaction.
- JULES prototype with follow/wait/inspect behaviours.
- One representative building and street segment.
- Basic photo capture.
- Desktop and mobile performance tests.

### Phase 2 — Vertical slice
Build a small, polished segment containing:
- A small portion of the neighbourhood.
- Player avatar and onboarding.
- JULES companion.
- A few NPCs.
- Community event venue.
- Complete Accurova mission.
- Photography capture and review.
- Automated post-production cutscene.
- Fictional client review.
- Basic persistent logbook submission and moderation.
- Representative audio and UI.

### Phase 3 — MVP world and systems
- Expand the district to the validated scope.
- Add transit, residential, community and green zones.
- Complete the opening questline.
- Add core free-roam activities.
- Implement persistent archive features.
- Optimise and test supported devices.

### Phase 4 — Additional questlines
- Accurova deep-dive.
- TutorJulian.
- TheBooleanJulian.
- XYMIKU.39.
- BNI.
- Integrate JULES's evolving archive and the overarching mystery.

The order and scope of these questlines remain open.

### Phase 5 — Public release and live operations
- Moderation operations.
- Monitoring and analytics.
- Bug fixing and performance improvements.
- Content updates.
- Community feedback and iteration.

## 3. Vertical-slice acceptance criteria

- Player can enter the scene and move reliably.
- JULES can follow, wait, inspect and deliver contextual dialogue.
- Player can complete a short photography assignment.
- Photographs can be reviewed.
- Post-production montage shows the complete workflow without requiring manual editing.
- Client delivery and review scene play correctly.
- Optional public submission works through a moderated flow.
- Experience is stable on agreed desktop and mobile baseline devices.
- Core interactions and mission completion work with keyboard/mouse and mobile touch.
- Mobile controls remain usable in on-foot, photography and driving modes.
- The slice is enjoyable without relying on future systems.

## 4. Production risks

| Risk | Mitigation |
|---|---|
| Scope expands before core loop is proven | Vertical slice and explicit MVP boundaries |
| Browser 3D performance | Early device benchmarks and asset budgets |
| JULES AI latency or inconsistency | Authored dialogue, constrained actions and fallback |
| Moderation burden | Opt-in publishing, rate limits and review workflow |
| Map production cost | Reusable modular kits and limited interiors |
| Narrative factual inaccuracies | Story provenance records |
| Overbuilding simulation | Prioritise visible player value over background complexity |

## 5. Immediate next design tasks

1. Produce an annotated Swinkwun reference map and a scoped first playable area.
2. Define the MVP player journey and exact vertical-slice acceptance criteria.
3. Specify desktop and mobile controls for on-foot, photography and driving.
4. Establish player and JULES state/interaction diagrams.
5. Audit the current codebase and deployment environment before finalising technical choices.
6. Prototype the same representative scene on desktop and mobile to validate rendering, input, loading and performance.

---

<a id="10-current-decisions-and-open-items"></a>

# Current Decisions And Open Items

**Package:** SHIN SEKAI pre-production v1.7
**Baseline:** v1.6 retained and extended; this register does not silently replace earlier specifications.

## 1. Confirmed product direction

- Browser-based, Singapore-inspired third-person open-world experience.
- Desktop and mobile browsers are simultaneous MVP targets; mobile active play is landscape with touch controls.
- Mid-range mobile devices are a target; quality settings must be adjustable.
- The first playable district is based on major Sengkang roads, with fictionalised place names and authored geography.
- District identity includes **Swinkwun**; **Pwangwu** and **Bwonkwek** are fictional regional names.
- The first map should be geographically recognisable in its road structure rather than compressed into an arbitrary small arena.
- The default car is the fictional **Mikuta Jaltis**, a right-hand-drive hybrid compact/midsize sedan inspired by the role and proportions of a Corolla Altis, without Toyota branding.
- Driving is an optional traversal activity alongside on-foot exploration; handling is arcade-oriented.
- Photography is a signature non-combat mechanic.
- JULES (Just an Unusually Logical Electronic Sidekick) is the turquoise-twintailed companion created by Julian, with incomplete records who investigates the player's history alongside them.
- The first autobiographical questline introduces Accurova; later questlines can cover Educare4u/TutorJulian and TheBooleanJulian projects. SHIN SEKAI itself is a fourth-wall-breaking element.
- The Accurova opening assignment is fictional, community-based and composition-focused. Post-processing is streamlined into an automated cutscene-like sequence, followed by client delivery and positive client feedback.
- Session identity/avatar details are temporary; the shared world logbook/archive is the persistent progression concept.

## 2. MVP vertical slice baseline

The first vertical slice should prove the complete experience in a small representative area before expanding the district:

1. Enter the world and complete basic onboarding.
2. Move and interact on foot on desktop and mobile.
3. Meet and use JULES (follow, wait, inspect, contextual dialogue).
4. Reach the fictional community venue.
5. Complete the Accurova composition assignment using the in-world camera.
6. Review selected photographs.
7. Watch the streamlined post-processing/delivery sequence.
8. Receive the client response/review.
9. Record the outcome in the shared logbook/archive flow.

Driving may be included in the vertical slice only if it does not jeopardise the core photography-and-companion proof. It remains a core world system for the wider MVP.

## 3. Shared technology relationship

SHIN SEKAI and STRAITS RUN are separate products. Shared modules may include browser rendering utilities, input abstraction, asset pipeline, environment/material libraries, vehicle data schemas and selected vehicle assets. They must not share game rules, progression economies, player identity assumptions or world simulation state by default. See the cross-project architecture document.

## 4. Open items — do not treat as settled

- Exact first playable boundary and annotated road map for Swinkwun.
- Exact world scale and district expansion boundaries after real-distance validation.
- Player movement/animation details and accessibility controls.
- NPC density, routine depth and dialogue localisation.
- Vehicle roster beyond the Mikuta Jaltis; damage, parking and vehicle persistence.
- Whether driving is included in the first vertical slice.
- Exact public logbook submission, moderation and persistence rules.
- Questline order and full narrative chronology.
- Backend, save architecture, hosting and telemetry choices after repository audit.

## 5. Status rules

- **Confirmed:** explicitly selected or established in project discussions.
- **Proposed:** a recommended design direction awaiting approval or validation.
- **Open:** unresolved; do not implement as a hard requirement.
- **Research required:** depends on data, licensing, technical tests or external verification.

---
