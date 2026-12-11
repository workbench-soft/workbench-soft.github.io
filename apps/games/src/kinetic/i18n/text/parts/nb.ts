import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './nb-1.ts';

/** Part names and descriptions in nb, merged from batches of at most 20 kinds. */
export default { ...p1 } satisfies PartTexts;
