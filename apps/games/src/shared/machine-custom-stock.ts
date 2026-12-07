import { LIMIT, type Part } from './machine.ts';
import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';
import { decodeCustomInventory } from './machine-custom-inventory.ts';
import type { Inventory } from './machine-level-types.ts';

export type CustomStock = { budget: number; inventory: Inventory };

export function derivedCustomStock(parts: readonly Part[]): CustomStock {
  const inventory: Inventory = {};
  for (const part of parts) inventory[part.kind] = (inventory[part.kind] ?? 0) + 1;
  return { budget: parts.length, inventory };
}

// Stock may offer alternative kinds, but the overall budget bounds every build.
export function customDraftStock(reference: readonly Part[], lockedCount: number, input?: unknown): CustomStock {
  const required = derivedCustomStock(reference);
  if (input === undefined) return required;
  if (!isMissionRecord(input) || Object.keys(input).length !== 2) throw Error('Enter valid part stock and budget.');
  const { budget } = input;
  if (
    typeof budget !== 'number' ||
    !Number.isSafeInteger(budget) ||
    budget < 1 ||
    budget + lockedCount > LIMIT
  )
    throw Error('Choose a part budget within the remaining workshop capacity.');
  let inventory: Inventory;
  try {
    inventory = decodeCustomInventory(input.inventory, budget);
  } catch {
    throw Error('Choose positive whole stock counts within the budget and workshop stock limit.');
  }
  if (budget < required.budget) throw Error('The reference exceeds the total part budget.');
  for (const part of reference) {
    if ((inventory[part.kind] ?? 0) < (required.inventory[part.kind] ?? 0))
      throw Error('The reference exceeds the available part stock.');
  }
  return { budget, inventory };
}

export function customStockOverride(reference: readonly Part[], stock: CustomStock): CustomStock | undefined {
  return matchesMissionValue(stock, derivedCustomStock(reference)) ? undefined : stock;
}
