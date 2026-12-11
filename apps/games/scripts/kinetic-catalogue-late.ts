// Categories that joined after M03, gathered so the family table stays short.
import { FIRE_CATEGORY } from './kinetic-catalogue-fire.ts';
import { LAUNCHER_CATEGORY } from './kinetic-catalogue-launchers.ts';
import { LIGHT_CATEGORY } from './kinetic-catalogue-light.ts';
import { SURPRISE_CATEGORY } from './kinetic-catalogue-surprises.ts';
import { AIR_CATEGORY } from './kinetic-catalogue-air.ts';
import { ANIMAL_CATEGORY } from './kinetic-catalogue-animals.ts';

export { TOY_CATEGORY } from './kinetic-catalogue-toys.ts';
/** W18 genre categories, in the order they joined; append new ones at the end. */
export const W18_CATEGORIES = [
  FIRE_CATEGORY,
  LAUNCHER_CATEGORY,
  LIGHT_CATEGORY,
  SURPRISE_CATEGORY,
  AIR_CATEGORY,
  ANIMAL_CATEGORY,
] as const;
