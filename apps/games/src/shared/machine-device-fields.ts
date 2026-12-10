import type { RunnerProfile } from './machine-runner-profile.ts';
import type { ToyProfile } from './machine-toy-profile.ts';
import type { FireProfile } from './machine-fire-profile.ts';
import type { Breakable } from './machine-blast-materials.ts';
import type { LauncherProfile } from './machine-launcher-profile.ts';

// PartSpec fields of the W18 genre families (G06–G10). Each family adds
// one optional profile here so `machine-materials.ts` stays small.
export type DeviceFields = {
  toy?: ToyProfile;
  runner?: RunnerProfile;
  /** A `signal: 'sensor'` part whose level physics sets, not contact. */
  remoteSensor?: true;
  /** G01: a flame, a spark, a charge or a rocket. */
  fire?: FireProfile;
  /** G01: the material a blast breaks, brick or wood. */
  breakable?: Breakable;
  /** G02: fires one temporary projectile a run. */
  launcher?: LauncherProfile;
  /** G03: marks what it touches as hit while it moves. */
  strike?: true;
};
