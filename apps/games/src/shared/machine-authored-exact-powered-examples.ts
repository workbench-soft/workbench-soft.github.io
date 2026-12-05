import { POWERED } from './machine-authored-powered.ts';
import { FIELD_MISSIONS } from './machine-authored-fields.ts';
import { HAMSTER_MISSIONS } from './machine-authored-hamster.ts';
import { CIRCUITS } from './machine-authored-circuits.ts';
import { HYBRID } from './machine-authored-hybrid.ts';
import { exactLegacyVariant } from './machine-legacy-exact-variant.ts';

// Explicit append-only batch. No existing numeric mission ID is changed.
export const EXACT_POWERED_EXAMPLES = [...POWERED, ...FIELD_MISSIONS, ...HAMSTER_MISSIONS, ...CIRCUITS, ...HYBRID].map(
  (puzzle) => {
    const variant = exactLegacyVariant(puzzle);
    if (!variant) throw Error('Ambiguous exact powered reference');
    return variant;
  },
);
