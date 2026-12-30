import { LIMIT, PARTS, type Kind, type Part } from './machine.ts';
import { MAX_DRAWN_PARTS } from './machine-drawn-path.ts';
import type { PartSpec } from './machine-materials.ts';
import { getLevel, locked, partBudget } from './machine-levels.ts';

export function inventorySnapshot(parts: Part[], level: number) {
  const inventory = getLevel(level)?.inventory;
  const counts = new Map<Kind, number>();
  let used = 0;
  let drawnLeft = MAX_DRAWN_PARTS;
  for (const part of parts) {
    if (part.path) drawnLeft--;
    if (locked(part.id)) continue;
    used++;
    if (inventory) counts.set(part.kind, (counts.get(part.kind) ?? 0) + 1);
  }
  const total = Math.max(0, Math.min(LIMIT - parts.length, partBudget(level) - used));
  return (kind: Kind) => {
    const { drawn }: PartSpec = PARTS[kind];
    const room = drawn ? Math.min(total, drawnLeft) : total;
    return Math.max(0, inventory ? Math.min(room, (inventory[kind] ?? 0) - (counts.get(kind) ?? 0)) : room);
  };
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
