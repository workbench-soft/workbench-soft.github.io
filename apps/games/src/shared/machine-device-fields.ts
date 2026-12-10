import type { RunnerProfile } from './machine-runner-profile.ts';
import type { ToyProfile } from './machine-toy-profile.ts';
import type { PropProfile } from './machine-prop-profile.ts';

// PartSpec fields of the W18 genre families (G06–G10). Each family adds
// one optional profile here so `machine-materials.ts` stays small.
export type DeviceFields = {
  toy?: ToyProfile;
  runner?: RunnerProfile;
  /** G04 pipes, containers, special balls and fragile targets. */
  prop?: PropProfile;
  /** A `signal: 'sensor'` part whose level physics sets, not contact. */
  remoteSensor?: true;
};
