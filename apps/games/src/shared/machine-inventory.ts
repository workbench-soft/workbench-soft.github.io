import { LIMIT, type Kind, type Part } from './machine.ts';
import { getLevel, locked, partBudget, usedParts } from './machine-levels.ts';

export function inventorySnapshot(parts: Part[], level: number) {
  const inventory = getLevel(level)?.inventory;
  const total = Math.max(0, Math.min(LIMIT - parts.length, partBudget(level) - usedParts(parts)));
  const counts = new Map<Kind, number>();
  if (inventory)
    for (const part of parts) {
      if (!locked(part.id)) counts.set(part.kind, (counts.get(part.kind) ?? 0) + 1);
    }
  return (kind: Kind) =>
    inventory ? Math.max(0, Math.min(total, (inventory[kind] ?? 0) - (counts.get(kind) ?? 0))) : total;
}

export function remaining(parts: Part[], level: number, kind: Kind): number {
  return inventorySnapshot(parts, level)(kind);
}

export function canAddPart(parts: Part[], level: number, kind: Kind): boolean {
  return remaining(parts, level, kind) > 0;
}

export function springBudget(level: number): number {
  return getLevel(level)?.springs ?? (getLevel(level)?.inventory ? 0 : LIMIT);
}

export function weldBudget(level: number): number {
  return getLevel(level)?.welds ?? (getLevel(level)?.inventory ? 0 : LIMIT);
}

export function wireBudget(level: number): number {
  return getLevel(level)?.wires ?? (getLevel(level)?.inventory ? 0 : LIMIT);
}

export function hoseBudget(level: number): number {
  return getLevel(level)?.hoses ?? (getLevel(level)?.inventory ? 0 : LIMIT);
}

export function ropeBudget(level: number): number {
  return getLevel(level)?.ropes ?? (getLevel(level)?.inventory ? 0 : LIMIT);
}

export function transmissionBudget(level: number): number {
  return getLevel(level)?.transmissions ?? (getLevel(level)?.inventory ? 0 : LIMIT);
}
