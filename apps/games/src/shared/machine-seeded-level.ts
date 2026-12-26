import type { Level } from './machine-level-types.ts';
import { generateV2 } from './machine-v2-generator.ts';
import { generateV3 } from './machine-v3-generator.ts';
import { isV3Level } from './machine-v3-id.ts';

export const seededLevel = (id: number): Level => (isV3Level(id) ? generateV3(id) : generateV2(id)).level;
