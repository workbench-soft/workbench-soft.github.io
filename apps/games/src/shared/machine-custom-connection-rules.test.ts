import { describe, expect, it } from 'vitest';
import { connectionUse, customConnectionBudget, isWireShape, levelConnections } from './machine-custom-connections.ts';
import type { Link } from './machine.ts';
import { rolePlacements, validRoleZone } from './machine-role-placement.ts';
import { part } from './machine-puzzle-builder.ts';

// A link without a type is a spring.
const link = (type?: Link['type']): Link => ({ id: type ?? 'spring', from: 'a', to: 'b', length: 1, type });
const KINDS = ['wire', 'hose', 'weld', 'rope', 'hoistLeft', 'hoistRight', undefined, 'gear', 'belt', 'rack'] as const;

describe('Connection budgets of a personal mission', () => {
  it('counts every kind of link under its own budget', () => {
    expect(connectionUse([...KINDS, 'wire' as const].map(link))).toEqual({
      wires: 2,
      transmissions: 3,
      ropes: 3,
      springs: 1,
      welds: 1,
      hoses: 1,
    });
  });

  it('refuses a budget below the use of the author, an unknown kind and a bad number', () => {
    expect(customConnectionBudget({ wires: 1 }, { wires: 3, ropes: 0 })).toEqual({ wires: 3 });
    for (const input of [{ wires: 0 }, {}, { wires: 1.5 }, { wires: 1, magnets: 1 }, 'wires'])
      expect(() => customConnectionBudget({ wires: 1 }, input)).toThrow('connectionBudget');
    expect(levelConnections({ wires: 2, title: 'x' })).toEqual({ wires: 2 });
    for (const wires of [0, -1, '2']) expect(() => levelConnections({ wires })).toThrow('connectionBudget');
  });

  it('reads a wire only as two ends with an optional port', () => {
    expect(
      isWireShape([
        ['a', 'b'],
        ['a', 'b', 'set'],
        ['a', 'b', 'reset'],
      ]),
    ).toBe(true);
    for (const wire of [null, 'ab', ['a'], [1, 'b'], ['a', 1], ['a', 'b', 'on'], ['a', 'b', 'set', 'x']])
      expect(isWireShape([wire])).toBe(false);
    expect(isWireShape({})).toBe(false);
    expect(isWireShape(Array.from({ length: 1000 }, () => ['a', 'b']))).toBe(false);
  });
});

describe('Role zones', () => {
  it('accepts only a finite circle inside the world', () => {
    expect(validRoleZone({ x: 10, y: -10, radius: 90 }, 100)).toBe(true);
    for (const zone of [null, 'zone', { x: NaN, y: 0, radius: 1 }, { x: 0, y: 0, radius: 0 }, { x: 0, y: 0 }])
      expect(validRoleZone(zone, 100)).toBe(false);
    for (const zone of [
      { x: 0, y: 0, radius: 101 },
      { x: 11, y: 0, radius: 90 },
      { x: 0, y: 11, radius: 90 },
    ])
      expect(validRoleZone(zone, 100)).toBe(false);
  });

  it('never takes the place of a moving body for its start', () => {
    const still = [part('a', 'ball', 1, 1)];
    expect(rolePlacements(still)).toBe(still);
    expect(rolePlacements([{ ...still[0], vx: 0 } as never])).toBeUndefined();
  });
});
