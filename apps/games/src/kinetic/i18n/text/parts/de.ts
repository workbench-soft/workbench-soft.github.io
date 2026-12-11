import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './de-1.ts';
import p2 from './de-2.ts';
import p3 from './de-3.ts';
import p4 from './de-4.ts';
import p5 from './de-5.ts';
import p6 from './de-6.ts';

/** Part names and descriptions in de, merged from batches. */
export default { ...p1, ...p2, ...p3, ...p4, ...p5, ...p6 } satisfies PartTexts;
