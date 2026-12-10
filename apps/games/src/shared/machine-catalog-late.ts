import { CHAIN_PARTS } from './machine-chain-catalog.ts';
import { FIRE_PARTS } from './machine-fire-catalog.ts';

/** The newest catalogue groups, in library order. W18 families append here. */
export const LATE_PARTS = {
  ...CHAIN_PARTS,
  ...FIRE_PARTS,
} as const;
