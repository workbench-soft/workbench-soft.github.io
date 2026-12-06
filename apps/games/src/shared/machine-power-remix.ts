import { AUTHORED } from './machine-authored.ts';
import { buildPowerRemix } from './machine-power-remix-builder.ts';

export { POWER_START, POWER_COUNT, isPowerLevel } from './machine-power-remix-builder.ts';

// Reference recipes are used only by authoritative verification and tests.
export const powerRemix = (index: number) => buildPowerRemix(index, AUTHORED);
