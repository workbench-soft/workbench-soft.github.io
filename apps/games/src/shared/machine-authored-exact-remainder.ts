import { exactLegacyVariant } from './machine-legacy-exact-variant.ts';
import type { Authored } from './machine-puzzle-builder.ts';

const SUFFIX = ' — exact route';

// Existing IDs stay fixed; only uniquely resolvable legacy routes get revisions.
export function appendExactLegacyVariants(puzzles: readonly Authored[]): Authored[] {
  const titles = new Set(puzzles.map(({ level }) => level.title));
  return puzzles.flatMap((puzzle) => {
    const title = puzzle.level.title;
    if (
      title.endsWith(SUFFIX) ||
      titles.has(title + SUFFIX) ||
      puzzle.level.evidenceRoles !== undefined ||
      !puzzle.level.goals.some(
        (goal) => goal.via !== undefined && goal.viaIds === undefined && goal.evidence === undefined,
      )
    )
      return [];
    const variant = exactLegacyVariant(puzzle);
    if (!variant || titles.has(variant.level.title)) return [];
    titles.add(variant.level.title);
    return [variant];
  });
}
