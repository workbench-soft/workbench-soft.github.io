import { LOGIC } from './machine-authored-logic.ts';
import { TORQUE_MISSIONS } from './machine-authored-torque.ts';
import { LINEAR_MISSIONS } from './machine-authored-linear.ts';
import { OFFSET_LEVER_MISSIONS } from './machine-authored-offset-levers.ts';
import { CLUTCH_MISSION } from './machine-authored-clutch.ts';
import { exactLegacyVariant } from './machine-legacy-exact-variant.ts';

export const EXACT_MECHANICAL_EXAMPLES = [
  ...LOGIC,
  ...TORQUE_MISSIONS,
  ...LINEAR_MISSIONS,
  ...OFFSET_LEVER_MISSIONS,
  CLUTCH_MISSION,
].map((puzzle) => {
  const variant = exactLegacyVariant(puzzle);
  if (!variant) throw Error('Ambiguous exact mechanical reference');
  return variant;
});
