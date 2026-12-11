import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './fr-1.ts';
import p2 from './fr-2.ts';

/** Part names and descriptions in fr, merged from batches. */
export default { ...p1, ...p2 } satisfies PartTexts;
