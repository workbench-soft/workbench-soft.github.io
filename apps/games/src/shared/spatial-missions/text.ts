import type { Lang } from '../langs.ts';
import type { WalledLine } from '../walled/text-types.ts';
import { SPATIAL_TEXT_01 } from './text-01.ts';
import { SPATIAL_TEXT_02 } from './text-02.ts';
import { SPATIAL_TEXT_03 } from './text-03.ts';
import { SPATIAL_TEXT_04 } from './text-04.ts';
import { SPATIAL_TEXT_05 } from './text-05.ts';
import { SPATIAL_TEXT_06 } from './text-06.ts';

/** Chapter 12 copy in mission order. Safe for the browser: no reference placements. */
export const SPATIAL_TEXT: readonly Record<Lang, WalledLine>[] = [
  SPATIAL_TEXT_01,
  SPATIAL_TEXT_02,
  SPATIAL_TEXT_03,
  SPATIAL_TEXT_04,
  SPATIAL_TEXT_05,
  SPATIAL_TEXT_06,
];
