import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './nb-1.ts';
import p2 from './nb-2.ts';

/** Part names and descriptions in nb, merged from batches. */
export default { ...p1, ...p2 } satisfies PartTexts;
