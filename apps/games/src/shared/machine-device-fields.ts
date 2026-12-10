import type { RunnerProfile } from './machine-runner-profile.ts';
import type { ApplianceProfile } from './machine-appliance-profile.ts';
import type { ToyProfile } from './machine-toy-profile.ts';

// PartSpec fields of the W18 genre families (G06–G10). Each family adds
// one optional profile here so `machine-materials.ts` stays small.
export type DeviceFields = {
  toy?: ToyProfile;
  runner?: RunnerProfile;
  appliance?: ApplianceProfile;
  /** A `signal: 'sensor'` part whose level physics sets, not contact. */
  remoteSensor?: true;
};
