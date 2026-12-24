import { AIR_PARTS } from '../shared/machine-air-catalog.ts';
import { ANIMAL_PARTS } from '../shared/machine-animal-catalog.ts';
import { APPLIANCE_PARTS } from '../shared/machine-appliance-catalog.ts';
import { DRAWN_PARTS } from '../shared/machine-drawn-catalog.ts';
import { FIRE_PARTS } from '../shared/machine-fire-catalog.ts';
import { LAUNCHER_PARTS } from '../shared/machine-launcher-catalog.ts';
import { LIGHT_PARTS } from '../shared/machine-light-catalog.ts';
import { NAIL_PARTS } from '../shared/machine-nail-catalog.ts';
import { PIPE_PARTS } from '../shared/machine-pipe-catalog.ts';
import { PROP_PARTS } from '../shared/machine-prop-catalog.ts';
import { RUNNER_PARTS } from '../shared/machine-runner-catalog.ts';
import { SURPRISE_PARTS } from '../shared/machine-surprise-catalog.ts';

/** Kinds whose names and descriptions live in the catalogue of their family. */
export const familyParts: ReadonlySet<string> = new Set(
  [
    AIR_PARTS,
    ANIMAL_PARTS,
    APPLIANCE_PARTS,
    DRAWN_PARTS,
    FIRE_PARTS,
    LAUNCHER_PARTS,
    LIGHT_PARTS,
    NAIL_PARTS,
    PIPE_PARTS,
    PROP_PARTS,
    RUNNER_PARTS,
    SURPRISE_PARTS,
  ].flatMap((parts) => Object.keys(parts)),
);
