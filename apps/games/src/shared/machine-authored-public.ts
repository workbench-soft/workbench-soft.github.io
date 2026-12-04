import data from './machine-authored-public.json' with { type: 'json' };
import type { Level } from './machine-level-types.ts';

// Generated from authoring sources. No reference parts or connections are shipped.
export const AUTHORED_LEVELS = data as Level[];
export const authoredId = (index: number) => -2 - index;
export const authoredLevelAt = (id: number): Level | undefined => AUTHORED_LEVELS[-2 - id];
