import { describe, expect, it } from 'vitest';
import { parseGridStep, readGridStep, saveGridStep, snapCoordinate, snapPoint } from './grid-snap.ts';
import { WORLD } from '../shared/machine.ts';

describe('Grid snap', () => {
  it('snaps in world coordinates in both directions and stays within bounds', () => {
    expect(snapPoint({ x: 17.5, y: -38 }, 24)).toEqual({ x: 24, y: -48 });
    expect(snapPoint({ x: 17.5, y: -38 }, 0)).toEqual({ x: 17.5, y: -38 });
    for (const step of [12, 24, 48] as const) {
      expect(snapCoordinate(WORLD + 500, step)).toBe(Math.floor(WORLD / step) * step);
      expect(snapCoordinate(-WORLD - 500, step)).toBe(-Math.floor(WORLD / step) * step);
    }
    expect(snapCoordinate(-0.5, 12)).toBe(0);
  });

  it('accepts only supported grid steps and persists a local preference', () => {
    let value = '';
    const storage = {
      getItem: () => value,
      setItem: (_key: string, next: string) => {
        value = next;
      },
    };
    expect(readGridStep(storage)).toBe(0);
    saveGridStep(48, storage);
    expect(readGridStep(storage)).toBe(48);
    expect(parseGridStep('invalid')).toBe(0);
    expect(parseGridStep(13)).toBe(0);
    expect(readGridStep()).toBe(0);
  });
});
