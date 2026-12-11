import type { PartTexts } from '../../../part-text-copy.ts';
import p1 from './nb-1.ts';
import p2 from './nb-2.ts';
import p3 from './nb-3.ts';
import p4 from './nb-4.ts';
import p5 from './nb-5.ts';
import p6 from './nb-6.ts';
import p7 from './nb-7.ts';
import p8 from './nb-8.ts';
import p9 from './nb-9.ts';
import p10 from './nb-10.ts';
import p11 from './nb-11.ts';
import p12 from './nb-12.ts';

/** Part names and descriptions in nb, merged from batches. */
export default {
  ...p1,
  ...p2,
  ...p3,
  ...p4,
  ...p5,
  ...p6,
  ...p7,
  ...p8,
  ...p9,
  ...p10,
  ...p11,
  ...p12,
} satisfies PartTexts;
