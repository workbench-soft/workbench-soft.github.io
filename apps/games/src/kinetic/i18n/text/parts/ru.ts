import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './ru-1.ts';
import p2 from './ru-2.ts';

/** Part names and descriptions in ru, merged from batches. */
export default { ...p1, ...p2 } satisfies PartTexts;
