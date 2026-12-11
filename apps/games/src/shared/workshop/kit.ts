import { part } from '../machine-puzzle-builder.ts';
import type { Meta } from '../walled/builder.ts';

// Shared scenery of chapter 13: floor beams at y 420 and dominoes standing on them.
export const floors = (...xs: number[]) => xs.map((x, i) => part('challenge-floor-' + i, 'longBeam', x, 420));
export const low = (x: number, id = 'challenge-floor') => part(id, 'longBeam', x, 470);
export const domino = (id: string, x: number) => part(id, 'domino', x, 379);
export const topple = (id: string, x: number) => [{ id, kind: 'topple' as const, x, y: 379 }];
export type WorkshopMeta = Omit<Meta, 'perturbation'>;
