import data from './machine-authored-public.json' with { type: 'json' };
import type { Level } from './machine-level-types.ts';
import { expectedLength } from './machine-deferred-list.ts';

// Generated from authoring sources. No reference parts or connections are shipped.
export const AUTHORED_LEVELS = data as Level[];
/** Authored missions once loaded, known before the browser has their data. */
export const AUTHORED_COUNT = expectedLength(AUTHORED_LEVELS);
export const authoredId = (index: number) => -2 - index;
export const authoredLevelAt = (id: number): Level | undefined => AUTHORED_LEVELS[-2 - id];
