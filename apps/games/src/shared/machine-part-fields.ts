import type { W03Fields } from './machine-w03-fields.ts';
import type { W18Fields } from './machine-w18-fields.ts';

/** Optional mechanism flags of later work packages, joined into `PartSpec`. */
export type ExtraPartFields = W03Fields & W18Fields;
