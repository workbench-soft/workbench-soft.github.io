import type { DrawnMesh } from './machine-drawn-path.ts';
import type { RunnerProfile } from './machine-runner-profile.ts';
import type { ApplianceProfile } from './machine-appliance-profile.ts';
import type { LightProfile } from './machine-light-profile.ts';
import type { AirProfile } from './machine-air-profile.ts';
import type { AnimalProfile } from './machine-animal-profile.ts';
import type { ToyProfile } from './machine-toy-profile.ts';
import type { PropProfile } from './machine-prop-profile.ts';
import type { FireProfile } from './machine-fire-profile.ts';
import type { Breakable } from './machine-blast-materials.ts';
import type { LauncherProfile } from './machine-launcher-profile.ts';
import type { SurpriseProfile } from './machine-surprise-profile.ts';

// PartSpec fields of the W18 genre families (G06–G10). Each family adds
// one optional profile here so `machine-materials.ts` stays small.
export type DeviceFields = {
  toy?: ToyProfile;
  runner?: RunnerProfile;
  appliance?: ApplianceProfile;
  /** G04 pipes, containers, special balls and fragile targets. */
  prop?: PropProfile;
  /** G05: pins the loose part that covers its centre. */
  nail?: true;
  /** G05: a rope ties to the nearer end, not the centre. */
  ropeEnds?: true;
  /** G10: a light source, an optic or a light receiver. */
  light?: LightProfile;
  /** G09: bellows, a hot-air balloon or a kettle. */
  air?: AirProfile;
  /** G06: an animal, its food or a can opener. */
  animal?: AnimalProfile;
  /** A `signal: 'sensor'` part whose level physics sets, not contact. */
  remoteSensor?: true;
  /** G01: a flame, a spark, a charge or a rocket. */
  fire?: FireProfile;
  /** G01: the material a blast breaks, brick or wood. */
  breakable?: Breakable;
  /** G02: fires one temporary projectile a run. */
  launcher?: LauncherProfile;
  /** G11: scissors, needle, boxes on a belt, wind-up toy, kettle. */
  surprise?: SurpriseProfile;
  /** G03: marks what it touches as hit while it moves. */
  strike?: true;
  /** G08: offers the Mirrored setting without a stretch axis, such as the desk lamp. */
  mirror?: true;
  /** W16: the shape follows the part's own drawn path. */
  drawn?: true;
  /** That path as a solid, filled in by `shapedSpec`. */
  mesh?: DrawnMesh;
};
