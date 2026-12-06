import { AUTHORED } from './machine-authored.ts';
import { buildRemix } from './machine-remix-builder.ts';

export { REMIX_START, REMIX_COUNT } from './machine-remix-builder.ts';

// Reference recipes are used only by authoritative verification and tests.
export const remixLevel = (index: number) => buildRemix(index, AUTHORED);
