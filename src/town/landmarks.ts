// Our own content: landmark labels, and which car the player drives. Positions come from the map data.
import type { VehicleSpec } from '@tbj/drive-core/vehicle/spec.ts';
import list from '../../tools/landmarks.json' with { type: 'json' };
import { TOWN_CAR } from './car.ts';
import type { Landmark } from './scene.ts';

export const LANDMARKS: Landmark[] = list.landmarks.map(l => ({ id: l.id, label: l.label, kind: l.kind }));

/** The player's car follows Straits Run's convention: the Doyoda Aldis, a sound-alike of a current Corolla Altis, with no
 * maker's name or badge. Handling is Shin Sekai's softer town tune (src/town/car.ts). */
export const PLAYER_CAR: VehicleSpec = TOWN_CAR;
/** The GDD's default colour for the player's car. */
export const SILVER = 0xb9bec4;
