import { ADVANCED } from './machine-authored-advanced.ts';
import { exactLegacyVariant } from './machine-legacy-exact-variant.ts';

// Append-only revisions of authored IDs -6 through -9; their old rules
// remain available at the original IDs, with completion credit intact.
export const EXACT_LEGACY_EXAMPLES = ADVANCED.map((puzzle) => {
  const variant = exactLegacyVariant(puzzle);
  if (!variant) throw Error('Ambiguous exact legacy reference');
  return variant;
});
