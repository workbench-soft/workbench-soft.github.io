import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './es-1.ts';
import p2 from './es-2.ts';

/** Part names and descriptions in es, merged from batches. */
export default { ...p1, ...p2 } satisfies PartTexts;
