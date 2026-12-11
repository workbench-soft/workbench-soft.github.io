import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './ko-1.ts';
import p2 from './ko-2.ts';

/** Part names and descriptions in ko, merged from batches. */
export default { ...p1, ...p2 } satisfies PartTexts;
