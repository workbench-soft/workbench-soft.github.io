import { PARTS } from '../src/shared/machine-catalog.ts';
import { CATALOGUE_CATEGORIES } from './kinetic-catalogue-families.ts';

const VARIANT_MINIMUM = 200;
const FAMILY_MINIMUM = 60;

function duplicates(values: readonly string[]) {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return [...repeated];
}

export function auditCatalogue() {
  const registered = Object.keys(PARTS);
  const allFamilies = CATALOGUE_CATEGORIES.flatMap(({ families }) => families);
  const assigned = allFamilies.flatMap(([, kinds]) => kinds);
  const assignedKinds = new Set<string>(assigned);
  const familyIds = allFamilies.map(([id]) => id);
  const mappedFamilies = new Set(familyIds).size;
  const categoryIds = CATALOGUE_CATEGORIES.map(({ id }) => id);
  const categories = CATALOGUE_CATEGORIES.map(({ id, target, families }) => {
    const categoryKinds = families.flatMap(([, kinds]) => kinds);
    return { id, target, kinds: categoryKinds, shortfall: Math.max(0, target - categoryKinds.length), families };
  });

  return {
    registeredKinds: registered.length,
    variantMinimum: VARIANT_MINIMUM,
    variantShortfall: Math.max(0, VARIANT_MINIMUM - registered.length),
    matrixTarget: categories.reduce((total, { target }) => total + target, 0),
    matrixShortfall: categories.reduce((total, { shortfall }) => total + shortfall, 0),
    mappedFamilies,
    familyMinimum: FAMILY_MINIMUM,
    familyShortfall: Math.max(0, FAMILY_MINIMUM - mappedFamilies),
    unassignedKinds: registered.filter((kind) => !assignedKinds.has(kind)),
    unknownKinds: [...assignedKinds].filter((kind) => !Object.hasOwn(PARTS, kind)),
    duplicateKinds: duplicates(assigned),
    duplicateFamilies: duplicates(familyIds),
    duplicateCategories: duplicates(categoryIds),
    categories,
  };
}

if (import.meta.main) console.log(JSON.stringify(auditCatalogue(), null, 2));
