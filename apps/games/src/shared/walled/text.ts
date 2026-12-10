import type { Lang } from '../langs.ts';
import type { WalledLine } from './text-types.ts';
import { TEXT_01 } from './text-01.ts';
import { TEXT_02 } from './text-02.ts';
import { TEXT_03 } from './text-03.ts';
import { TEXT_04 } from './text-04.ts';
import { TEXT_05 } from './text-05.ts';
import { TEXT_06 } from './text-06.ts';
import { TEXT_07 } from './text-07.ts';
import { TEXT_08 } from './text-08.ts';
import { TEXT_09 } from './text-09.ts';
import { TEXT_10 } from './text-10.ts';
import { TEXT_11 } from './text-11.ts';
import { TEXT_12 } from './text-12.ts';

/** Chapter 11 copy in mission order. Safe for the browser: no reference placements. */
export const WALLED_TEXT: readonly Record<Lang, WalledLine>[] = [
  TEXT_01,
  TEXT_02,
  TEXT_03,
  TEXT_04,
  TEXT_05,
  TEXT_06,
  TEXT_07,
  TEXT_08,
  TEXT_09,
  TEXT_10,
  TEXT_11,
  TEXT_12,
];
