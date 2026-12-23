// Writes public/map/test.json: the made-up layout the tests use, so the game can be tried before the real extract exists.
// Usage: npm run build:test-map. Open the game with ?map=test.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-expect-error plain JavaScript tool
import { importSengkang } from './import-sengkang.mjs';
import { miniSengkang } from '../tests/fixture.ts';

const { file } = importSengkang(miniSengkang());
file.source = { dataset: 'Made-up test layout', provider: 'Shin Sekai tests (not real map data)', timestamp: '', licence: 'same licence as the game', licenceUrl: 'https://github.com/TheBooleanJulian/shin-sekai/blob/dev/LICENSE', attributionUrl: 'https://github.com/TheBooleanJulian/shin-sekai/blob/dev/tests/fixture.ts' };
mkdirSync(new URL('../public/map/', import.meta.url), { recursive: true });
writeFileSync(new URL('../public/map/test.json', import.meta.url), JSON.stringify(file) + '\n');
console.log(`public/map/test.json: ${file.roads.length} roads, ${file.areas.length} areas, ${file.places.length} landmarks`);
