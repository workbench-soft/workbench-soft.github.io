import { describe, expect, it } from 'vitest';
import { bodies, LIMIT, type Blueprint, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { physicsResourceUsage } from './machine-physics-resources.ts';
import {
  MAX_PHYSICS_BODIES,
  physicsBudgetIssue,
  reservePhysicsResources,
} from './machine-resource-budget.ts';

describe('W02 native resource reservations', () => {
  it('reserves auxiliary bodies, mechanical constraints and no joints for wires', () => {
    const design: Blueprint = {
      parts: [
        { id: 'drive', kind: 'gearDrive', x: 400, y: 300, a: 0 },
        { id: 'gear', kind: 'gearSmall', x: 456, y: 300, a: 0 },
        { id: 'slide', kind: 'linearPusher', x: 700, y: 300, a: 0 },
      ],
      links: [{ id: 'drive-link', type: 'gear', from: 'drive', to: 'gear', length: 56 }],
    };
    const reservation = reservePhysicsResources(design);
    expect(reservation).toEqual({ schemaVersion: 1, parts: 3, bodies: 6, constraints: 4 });
    const live = bodies(design);
    step(live, design.links);
    expect(physicsResourceUsage(live)).toEqual(reservation);
    expect(physicsBudgetIssue(design)).toBeUndefined();
    const wire = { id: 'wire', type: 'wire' as const, from: 'drive', to: 'slide', length: 300 };
    expect(reservePhysicsResources({ ...design, links: [...design.links, wire] })).toEqual(reservation);
  });

  it('preserves the existing part envelope and rejects excessive reservations', () => {
    const part: Part = { id: 'drive', kind: 'gearDrive', x: 400, y: 300, a: 0 };
    const parts = Array.from({ length: LIMIT }, (_, i) => ({ ...part, id: 'drive-' + i }));
    expect(physicsBudgetIssue({ parts, links: [] })).toBeUndefined();
    const excessive = Array.from({ length: MAX_PHYSICS_BODIES }, (_, i) => ({ ...part, id: 'drive-' + i }));
    expect(physicsBudgetIssue({ parts: excessive, links: [] })).toContain('physical bodies');
  });
});
