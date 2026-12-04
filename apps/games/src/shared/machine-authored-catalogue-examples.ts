import { MATERIAL_EXAMPLES } from './machine-authored-material-examples.ts';
import { LOGIC_EXAMPLES } from './machine-authored-logic-examples.ts';
import { TIMING_EXAMPLES } from './machine-authored-timing-examples.ts';
import { SURFACE_EXAMPLES } from './machine-authored-surface-examples.ts';
import { ROTOR_EXAMPLES } from './machine-authored-rotor-examples.ts';
import { SENSOR_EXAMPLES } from './machine-authored-sensor-examples.ts';
import { PASSIVE_FIELD_EXAMPLES } from './machine-authored-passive-field-examples.ts';
import { PAYLOAD_BELT_EXAMPLES } from './machine-authored-payload-belt-examples.ts';
import { FINAL_CATALOGUE_EXAMPLES } from './machine-authored-final-catalogue-examples.ts';
import { POWER_EVIDENCE_EXAMPLE } from './machine-authored-power-evidence.ts';
import { TWO_ROLE_EXAMPLE } from './machine-authored-two-role-example.ts';
import { EXACT_LEGACY_EXAMPLES } from './machine-authored-exact-legacy-examples.ts';
import { EXACT_POWERED_EXAMPLES } from './machine-authored-exact-powered-examples.ts';
import { EXACT_MECHANICAL_EXAMPLES } from './machine-authored-exact-mechanical-examples.ts';

// Append only: these offsets are already persisted by authored mission ID.
export const CATALOGUE_EXAMPLES = [
  ...MATERIAL_EXAMPLES,
  ...LOGIC_EXAMPLES,
  ...TIMING_EXAMPLES,
  ...SURFACE_EXAMPLES,
  ...ROTOR_EXAMPLES,
  ...SENSOR_EXAMPLES,
  ...PASSIVE_FIELD_EXAMPLES,
  ...PAYLOAD_BELT_EXAMPLES,
  ...FINAL_CATALOGUE_EXAMPLES,
  POWER_EVIDENCE_EXAMPLE,
  TWO_ROLE_EXAMPLE,
  ...EXACT_LEGACY_EXAMPLES,
  ...EXACT_POWERED_EXAMPLES,
  ...EXACT_MECHANICAL_EXAMPLES,
];
