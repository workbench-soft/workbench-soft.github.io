import { describe, expect, it } from 'vitest';
import { PARTS, WORLD } from '../src/shared/machine.ts';
import { soakParts } from './kinetic-heavy-session.ts';

describe('Kinetic max-load socket fixture', () => {
  it('keeps 240 moving steel bodies in separate valid collision lanes', () => {
    const parts = soakParts();
    expect(parts).toHaveLength(240);
    expect(new Set(parts.map((part) => part.id)).size).toBe(240);
    expect(parts.every((part) => part.kind === 'steel' && Math.abs(part.x) <= WORLD)).toBe(true);
    const lanes = parts.map((part) => part.x).toSorted((a, b) => a - b);
    expect(lanes.every((x, i) => i === 0 || x - lanes[i - 1]! > PARTS.steel.w)).toBe(true);
  });
});
