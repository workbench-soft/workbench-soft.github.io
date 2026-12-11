import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './zh-1.ts';
import p2 from './zh-2.ts';
import p3 from './zh-3.ts';
import p4 from './zh-4.ts';

/** Part names and descriptions in zh, merged from batches. */
export default { ...p1, ...p2, ...p3, ...p4 } satisfies PartTexts;
