import { W03_MECHANISM_MISSIONS } from './machine-w03-missions.ts';
import { CHAIN_MISSIONS } from './machine-chain-missions.ts';
import { COMBINED_DEVICE_MISSIONS } from './machine-combined-device-missions.ts';
import { W04_FAMILY_MISSIONS } from './machine-authored-w04-training.ts';
import { W18_LATE_MISSIONS, W18_MISSIONS } from './machine-authored-w18.ts';
import { WALLED_MISSIONS } from './walled/missions.ts';
import { SPATIAL_MISSIONS } from './spatial-missions/missions.ts';
import { LIGHT_MISSIONS } from './machine-light-missions.ts';
import { SURPRISE_MISSIONS } from './machine-surprise-missions.ts';
import { AIR_MISSIONS } from './machine-air-missions.ts';
import { ANIMAL_MISSIONS } from './machine-animal-missions.ts';
import { MONKEY_MISSIONS } from './machine-monkey-missions.ts';
import { LAMP_MISSIONS } from './machine-lamp-missions.ts';
import { WORKSHOP_MISSIONS } from './workshop/missions.ts';
import { WALLED3D_MISSIONS } from './walled3d/missions.ts';

/**
 * The newest authored missions, in their published order. Mission IDs come
 * from the position in `AUTHORED`, so new missions only append at the end.
 */
export const TAIL_MISSIONS = [
  ...W03_MECHANISM_MISSIONS,
  ...W04_FAMILY_MISSIONS,
  ...CHAIN_MISSIONS,
  ...COMBINED_DEVICE_MISSIONS,
  ...W18_MISSIONS,
  ...WALLED_MISSIONS,
  ...W18_LATE_MISSIONS,
  ...SPATIAL_MISSIONS,
  ...LIGHT_MISSIONS,
  ...SURPRISE_MISSIONS,
  ...AIR_MISSIONS,
  ...ANIMAL_MISSIONS,
  ...MONKEY_MISSIONS,
  ...LAMP_MISSIONS,
  ...WORKSHOP_MISSIONS,
  ...WALLED3D_MISSIONS,
];
