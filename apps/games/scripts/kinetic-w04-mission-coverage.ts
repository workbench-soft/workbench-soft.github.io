import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import type { Part } from '../src/shared/machine.ts';
import { CATALOGUE_CATEGORIES } from './kinetic-catalogue-families.ts';

// M06: each W04 behavior family needs a training and a combined authored mission.
const W04_CATEGORIES = new Set(['electrical', 'air-and-magnets', 'combined-devices']);
const W04_EXTRA_FAMILIES = ['pressure-cylinder'];
const PASSIVE_CATEGORIES = new Set(['payloads', 'guides', 'materials-and-elasticity', 'goals-and-special']);

const familyOf = new Map<string, string>();
const passive = new Set<string>();
for (const category of CATALOGUE_CATEGORIES)
  for (const [family, kinds] of category.families) {
    for (const kind of kinds) familyOf.set(kind, family);
    if (PASSIVE_CATEGORIES.has(category.id)) passive.add(family);
  }

export const W04_FAMILIES = [
  ...CATALOGUE_CATEGORIES.filter(({ id }) => W04_CATEGORIES.has(id)).flatMap(({ families }) =>
    families.map(([id]) => id),
  ),
  ...W04_EXTRA_FAMILIES,
];

const mechanisms = (parts: readonly Part[]) =>
  new Set(parts.map(({ kind }) => familyOf.get(kind)).filter((family) => !!family && !passive.has(family)));

// Training: the player places the family with at most one other mechanism family.
// Combined: the scene joins the family with at least two other mechanism families.
export function w04MissionCoverage() {
  const coverage = new Map(
    W04_FAMILIES.map((family) => [family, { training: [] as number[], combined: [] as number[] }]),
  );
  for (const [index, { solution, level }] of AUTHORED.entries()) {
    const placed = mechanisms(solution);
    const scene = mechanisms([...solution, ...level.parts]);
    for (const family of scene) {
      const entry = coverage.get(family!);
      if (!entry) continue;
      if (placed.has(family) && placed.size <= 2) entry.training.push(authoredId(index));
      if (scene.size >= 3) entry.combined.push(authoredId(index));
    }
  }
  const families = Array.from(coverage, ([family, missions]) => ({ family, ...missions }));
  return {
    families,
    missingTraining: families.filter(({ training }) => !training.length).map(({ family }) => family),
    missingCombined: families.filter(({ combined }) => !combined.length).map(({ family }) => family),
  };
}

if (import.meta.main) console.log(JSON.stringify(w04MissionCoverage(), null, 2));
