import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './nb-1.ts';
import p2 from './nb-2.ts';
import p3 from './nb-3.ts';
import p4 from './nb-4.ts';

/** Part names and descriptions in nb, merged from batches. */
export default { ...p1, ...p2, ...p3, ...p4 } satisfies PartTexts;
