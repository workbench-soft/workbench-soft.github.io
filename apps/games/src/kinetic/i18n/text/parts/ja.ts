import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './ja-1.ts';
import p2 from './ja-2.ts';

/** Part names and descriptions in ja, merged from batches. */
export default { ...p1, ...p2 } satisfies PartTexts;
