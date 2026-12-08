import { LIMIT, PARTS, type Kind } from './machine.ts';
import { isMissionRecord } from './machine-custom-canonical.ts';
import type { Inventory } from './machine-level-types.ts';

function invalid(): never {
  throw Error('Invalid or unsupported player challenge.');
}

export function decodeCustomInventory(value: unknown, budget: number): Inventory {
  if (!isMissionRecord(value)) invalid();
  const inventory: Inventory = {};
  let total = 0;
  for (const [kind, count] of Object.entries(value)) {
    if (
      !Object.hasOwn(PARTS, kind) ||
      typeof count !== 'number' ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > budget
    )
      invalid();
    inventory[kind as Kind] = count;
    total += count;
  }
  if (total < budget || total > LIMIT) invalid();
  return inventory;
}
