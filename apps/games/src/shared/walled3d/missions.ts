import { WALLED3D_A } from './missions-a.ts';
import { WALLED3D_B } from './missions-b.ts';
import { WALLED3D_C } from './missions-c.ts';
import { WALLED3D_D } from './missions-d.ts';

/** CH05 spatial missions of chapter 11, Tunnels & Niches, in published order. */
export const WALLED3D_MISSIONS = [...WALLED3D_A, ...WALLED3D_B];

/** Later chapter 11 missions. Their IDs follow every mission published before them. */
export const WALLED3D_LATE_MISSIONS = [...WALLED3D_C, ...WALLED3D_D];

/** Published after the exact route of The twins, so they keep a list of their own. */
export { WALLED3D_E as WALLED3D_BLAST_MISSIONS } from './missions-e.ts';
