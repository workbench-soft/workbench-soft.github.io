import { LIMIT, type Kind, type Part } from './machine.ts';
import { getLevel, locked, partBudget, usedParts } from './machine-levels.ts';

export function remaining(parts: Part[], level: number, kind: Kind): number {
  const inventory = getLevel(level)?.inventory;
  const total = Math.max(0, Math.min(LIMIT - parts.length, partBudget(level) - usedParts(parts)));
  if (!inventory) return total;
  const used = parts.filter((part) => !locked(part.id) && part.kind === kind).length;
  return Math.max(0, Math.min(total, (inventory[kind] ?? 0) - used));
}

export function canAddPart(parts: Part[], level: number, kind: Kind): boolean {
  return remaining(parts, level, kind) > 0;
}

export function springBudget(level: number): number {
  return getLevel(level)?.inventory ? 0 : LIMIT;
}

export function wireBudget(level: number): number {
  return getLevel(level)?.wires ?? (getLevel(level)?.inventory ? 0 : LIMIT);
}
