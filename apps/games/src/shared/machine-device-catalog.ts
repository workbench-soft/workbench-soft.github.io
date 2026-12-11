import { CATAPULTS } from './machine-catapult-catalog.ts';
import { CHAIN_PARTS } from './machine-chain-catalog.ts';
import { RUNNER_PARTS } from './machine-runner-catalog.ts';
import { PIPE_PARTS } from './machine-pipe-catalog.ts';
import { PROP_PARTS } from './machine-prop-catalog.ts';
import { NAIL_PARTS } from './machine-nail-catalog.ts';
import { SURPRISE_PARTS } from './machine-surprise-catalog.ts';
import { FIRE_PARTS } from './machine-fire-catalog.ts';
import { APPLIANCE_PARTS } from './machine-appliance-catalog.ts';
import { LAUNCHER_PARTS } from './machine-launcher-catalog.ts';
import { LIGHT_PARTS } from './machine-light-catalog.ts';
import { AIR_PARTS } from './machine-air-catalog.ts';
import { ANIMAL_PARTS } from './machine-animal-catalog.ts';

// The tail of PARTS. W18 genre families append their part objects here,
// after the W03 catapults and chains, so `machine-catalog.ts` stays small.
export const DEVICE_PARTS = {
  ...CATAPULTS,
  ...CHAIN_PARTS,
  ...RUNNER_PARTS,
  ...FIRE_PARTS,
  ...APPLIANCE_PARTS,
  ...PIPE_PARTS,
  ...PROP_PARTS,
  ...LAUNCHER_PARTS,
  ...NAIL_PARTS,
  ...LIGHT_PARTS,
  ...SURPRISE_PARTS,
  ...AIR_PARTS,
  ...ANIMAL_PARTS,
} as const;
