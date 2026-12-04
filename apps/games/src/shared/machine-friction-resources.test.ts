import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { step } from './machine-physics.ts';
import { physicsResourceUsage } from './machine-physics-resources.ts';
import { reservePhysicsResources } from './machine-resource-budget.ts';
import { frictionCircuit } from './machine-friction-fixture.ts';

describe('W03 friction coupling resources', () => {
  it('reserves one native constraint per engaged belt and no hidden bodies', () => {
    const design = frictionCircuit();
    const reserved = reservePhysicsResources(design);
    expect(reserved).toEqual({ schemaVersion: 1, parts: 4, bodies: 7, constraints: 5 });
    const live = bodies(design);
    for (let tick = 0; tick < 90; tick++) {
      step(live, design.links);
      const constraints = tick % 60 < 30 ? 5 : 3;
      expect(physicsResourceUsage(live)).toEqual({ schemaVersion: 1, parts: 4, bodies: 7, constraints });
    }
  });
});
