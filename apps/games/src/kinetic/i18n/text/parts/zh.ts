import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './zh-1.ts';
import p2 from './zh-2.ts';

/** Part names and descriptions in zh, merged from batches. */
export default { ...p1, ...p2 } satisfies PartTexts;
