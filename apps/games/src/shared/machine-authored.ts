import { DOWNHILL_EXACT } from './machine-authored-downhill-exact.ts';
import { CHAIN_EXACT } from './machine-authored-chain-exact.ts';
import { TAIL_MISSIONS } from './machine-authored-tail.ts';
import { TOY_MISSIONS } from './machine-toy-missions.ts';
import { GOAL_PART_MISSIONS } from './machine-goal-part-missions.ts';
import { CABLE_VARIANT_MISSIONS } from './machine-cable-variant-missions.ts';
import { LINEAR_VARIANT_MISSIONS } from './machine-linear-variant-missions.ts';
import { FIELD_VARIANT_MISSIONS } from './machine-field-variant-missions.ts';
import { IMPACT_TRIGGER_MISSIONS } from './machine-impact-trigger-missions.ts';
import { PIVOT_ROTOR_MISSIONS } from './machine-pivot-rotor-missions.ts';
import type { Authored } from './machine-puzzle-builder.ts';
import { appendExactLegacyVariants as exactLegacy } from './machine-authored-exact-remainder.ts';
import { STARTER_MISSIONS } from './machine-authored-starter.ts';
import { HYBRID } from './machine-authored-hybrid.ts';
import { INVERTER } from './machine-authored-inverter.ts';
import { MECHANICAL } from './machine-authored-transmissions.ts';
import { LOGIC } from './machine-authored-logic.ts';
import { CIRCUITS } from './machine-authored-circuits.ts';
import { POWERED } from './machine-authored-powered.ts';
import { WELD_MISSIONS } from './machine-authored-weld.ts';
import { RACK_MISSION } from './machine-authored-rack.ts';
import { CLUTCH_MISSION } from './machine-authored-clutch.ts';
import { SPRING_MISSIONS } from './machine-authored-springs.ts';
import { TORQUE_MISSIONS } from './machine-authored-torque.ts';
import { WINCH_MISSIONS } from './machine-authored-winch.ts';
import { HOIST_MISSION } from './machine-authored-hoist.ts';
import { LINEAR_MISSIONS } from './machine-authored-linear.ts';
import { ROPE_MISSION } from './machine-authored-rope.ts';
import { OFFSET_LEVER_MISSIONS } from './machine-authored-offset-levers.ts';
import { ROTOR_RATIOS } from './machine-authored-rotor-ratios.ts';
import { HAMSTER_MISSIONS } from './machine-authored-hamster.ts';
import { FIELD_MISSIONS } from './machine-authored-fields.ts';
import { ELECTRICAL_TRAINING } from './machine-authored-electrical.ts';
import { ADVANCED } from './machine-authored-advanced.ts';
import { CATALOGUE_EXAMPLES } from './machine-authored-catalogue-examples.ts';
import { W04_MISSIONS } from './machine-authored-w04.ts';
import { REVERSIBLE_WINCH_MISSION } from './machine-authored-reversible-winch.ts';
import { CURATED_CIRCUIT_MISSIONS } from './machine-curated-circuits.ts';
import { CURATED_PHYSICAL_MISSIONS } from './machine-curated-physical.ts';
import { FRICTION_CLUTCH_MISSIONS } from './machine-authored-friction-clutch.ts';
import { EXACT_MECHANICAL_EXAMPLES } from './machine-authored-exact-mechanical-examples.ts';
import { CONTACT_SURFACES } from './machine-contact-surface-catalog.ts';
import { landing, support, VARIANT_MISSIONS } from './machine-authored-variant-missions.ts';
import { SHAPED_GUIDE_MISSIONS } from './machine-shaped-guide-missions.ts';
import { PAYLOAD_VARIANTS } from './machine-payload-variants.ts';
import { releaseLatchMission } from './machine-authored-release-latch.ts';

// Stable negative IDs distinguish authored puzzles from existing procedural room saves.
const AUTHORED_BASE = [
  ...STARTER_MISSIONS,
  ...ADVANCED,
  ...POWERED,
  ...CIRCUITS,
  ...LOGIC,
  ...MECHANICAL,
  INVERTER,
  ...HYBRID,
  // Append only: published negative mission IDs are persisted in room records.
  ...ROTOR_RATIOS,
  ...OFFSET_LEVER_MISSIONS,
  ROPE_MISSION,
  ...LINEAR_MISSIONS,
  HOIST_MISSION,
  ...WINCH_MISSIONS,
  ...HAMSTER_MISSIONS,
  ...SPRING_MISSIONS,
  ...TORQUE_MISSIONS,
  CLUTCH_MISSION,
  ...FIELD_MISSIONS,
  RACK_MISSION,
  ...ELECTRICAL_TRAINING,
  ...CATALOGUE_EXAMPLES,
  ...WELD_MISSIONS,
  REVERSIBLE_WINCH_MISSION,
  ...W04_MISSIONS,
  ...CURATED_CIRCUIT_MISSIONS,
  ...CURATED_PHYSICAL_MISSIONS,
  ...FRICTION_CLUTCH_MISSIONS,
  ...EXACT_MECHANICAL_EXAMPLES,
  ...VARIANT_MISSIONS,
  releaseLatchMission(),
  ...Object.keys(PAYLOAD_VARIANTS).map((kind) => landing(kind as keyof typeof PAYLOAD_VARIANTS)),
  ...SHAPED_GUIDE_MISSIONS,
  ...Object.entries(CONTACT_SURFACES).map(([kind, spec]) =>
    support(kind as keyof typeof CONTACT_SURFACES, spec.name + ' landing', spec.detail!),
  ),
  ...PIVOT_ROTOR_MISSIONS,
  ...IMPACT_TRIGGER_MISSIONS,
  ...FIELD_VARIANT_MISSIONS,
  ...LINEAR_VARIANT_MISSIONS,
  ...CABLE_VARIANT_MISSIONS,
  ...GOAL_PART_MISSIONS,
  ...TOY_MISSIONS,
  ...TAIL_MISSIONS,
] as const;
export const AUTHORED = [...AUTHORED_BASE, ...exactLegacy(AUTHORED_BASE), DOWNHILL_EXACT, ...CHAIN_EXACT] as const;
export const authoredId = (index: number) => -2 - index;
export const authoredAt = (id: number): Authored | undefined => AUTHORED[-2 - id];
