import type { Breakable } from './machine-blast-materials.ts';
import type { FireProfile } from './machine-fire-profile.ts';

/** W18 genre-parity flags (#1637), kept apart so the base part type stays small. */
export type W18Fields = {
  /** G01 fire, spark, rocket or explosive behaviour. */
  fire?: FireProfile;
  /** G01 material that a blast breaks: brick takes a hole, wood splinters. */
  breakable?: Breakable;
};
