import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './fr-1.ts';
import p2 from './fr-2.ts';
import p3 from './fr-3.ts';
import p4 from './fr-4.ts';
import p5 from './fr-5.ts';
import p6 from './fr-6.ts';

/** Part names and descriptions in fr, merged from batches. */
export default { ...p1, ...p2, ...p3, ...p4, ...p5, ...p6 } satisfies PartTexts;
