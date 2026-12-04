import { describe, expect, it } from 'vitest';
import { LIMIT, WORLD, type Part } from '../shared/machine.ts';
import { snapMechanical } from './mechanical-snap.ts';
import { readMechanicalSnap, saveMechanicalSnap } from './mechanical-snap-preferences.ts';

const part = (id: string, x: number, y = 0): Part => ({ id, kind: 'gearSmall', x, y, a: 0 });

describe('Mechanical snap boundaries and local preference', () => {
  it('bounds the catch distance by both zoom and world distance', () => {
    const anchor = part('anchor', 0);
    expect(snapMechanical(part('moving', 60), [anchor], 0, 1).target).toBe('anchor');
    expect(snapMechanical(part('moving', 60), [anchor], 0, 3).target).toBeUndefined();
    expect(snapMechanical(part('moving', 80), [anchor], 0, 0.15).target).toBe('anchor');
    expect(snapMechanical(part('moving', 81), [anchor], 0, 0.15).target).toBeUndefined();
    expect(snapMechanical(part('moving', 60), [anchor], 0, NaN).target).toBe('anchor');
  });

  it('rejects out-of-world candidates instead of clamping them into invalid spacing', () => {
    for (const sign of [-1, 1]) {
      const moving = part('moving', sign * (WORLD - 2));
      const anchor = part('anchor', sign * (WORLD - 42));
      expect(snapMechanical(moving, [anchor], 0)).toEqual({ x: moving.x, y: 0 });
    }
  });

  it('keeps invalid input finite and ignores malformed anchor poses', () => {
    expect(snapMechanical(part('moving', NaN, Infinity), [], 24)).toEqual({ x: 0, y: 0 });
    expect(snapMechanical(part('moving', WORLD + 50), [], 0)).toEqual({ x: WORLD, y: 0 });
    for (const anchor of [part('bad', NaN), part('bad', Infinity), { ...part('bad', 0), a: NaN }])
      expect(snapMechanical(part('moving', 55), [anchor], 0)).toEqual({ x: 55, y: 0 });
  });

  it('never scans beyond the authoritative part limit', () => {
    const anchors = Array.from({ length: LIMIT }, (_, i) => part(String(i), 1000));
    anchors.push(part('beyond-limit', 0));
    expect(snapMechanical(part('moving', 55), anchors, 0)).toEqual({ x: 55, y: 0 });
  });

  it('is opt-in, survives reload and tolerates denied storage', () => {
    let value: string | null = null;
    const storage = {
      getItem: () => value,
      setItem: (_key: string, next: string) => {
        value = next;
      },
    };
    expect(readMechanicalSnap(storage)).toBe(false);
    saveMechanicalSnap(true, storage);
    expect(readMechanicalSnap(storage)).toBe(true);
    saveMechanicalSnap(false, storage);
    expect(readMechanicalSnap(storage)).toBe(false);
    value = 'yes';
    expect(readMechanicalSnap(storage)).toBe(false);
    expect(readMechanicalSnap()).toBe(false);
    const denied = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
    };
    expect(readMechanicalSnap(denied)).toBe(false);
    expect(() => saveMechanicalSnap(true, denied)).not.toThrow();
  });
});
