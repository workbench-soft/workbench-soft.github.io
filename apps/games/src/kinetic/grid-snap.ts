import { WORLD } from '../shared/machine.ts';

export type GridStep = 0 | 12 | 24 | 48;
const key = 'kinetic.grid-snap.v1';

export function parseGridStep(value: unknown): GridStep {
  const step = typeof value === 'string' || typeof value === 'number' ? Number(value) : 0;
  return step === 12 || step === 24 || step === 48 ? step : 0;
}

export function snapCoordinate(value: number, step: GridStep): number {
  if (!step) return Math.max(-WORLD, Math.min(WORLD, value));
  const limit = Math.floor(WORLD / step);
  return Math.max(-limit, Math.min(limit, Math.round(value / step))) * step || 0;
}

export function snapPoint(point: { x: number; y: number }, step: GridStep) {
  return { x: snapCoordinate(point.x, step), y: snapCoordinate(point.y, step) };
}

export function readGridStep(storage?: Pick<Storage, 'getItem'>): GridStep {
  try {
    return parseGridStep(storage?.getItem(key));
  } catch {
    return 0;
  }
}

export function saveGridStep(step: GridStep, storage?: Pick<Storage, 'setItem'>) {
  try {
    storage?.setItem(key, String(step));
  } catch {
    // Keep the current setting usable without persistent storage.
  }
}
