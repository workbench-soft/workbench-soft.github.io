import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { physicsResourceUsage } from './machine-physics-resources.ts';
import { reservePhysicsResources } from './machine-resource-budget.ts';

describe('W02 actual physical resource accounting', () => {
  it('reserves both welds and the lifting bracket auxiliary joint and body', () => {
    const design: Blueprint = {
      parts: [
        { id: 'lift', kind: 'rigidLift', x: 400, y: 300, a: -Math.PI / 2 },
        { id: 'cargo', kind: 'ball', x: 450, y: 300, a: 0 },
        { id: 'mount', kind: 'rigidMount', x: 700, y: 300, a: 0 },
        { id: 'load', kind: 'ball', x: 750, y: 300, a: 0 },
      ],
      links: [
        { id: 'lift-weld', from: 'lift', to: 'cargo', type: 'weld', length: 50 },
        { id: 'fixed-weld', from: 'mount', to: 'load', type: 'weld', length: 50 },
      ],
    };
    const reserved = reservePhysicsResources(design);
    expect(reserved).toEqual({ schemaVersion: 1, parts: 4, bodies: 5, constraints: 3 });
    const live = bodies(design);
    step(live, design.links);
    expect(physicsResourceUsage(live)).toEqual(reserved);
  });

  it('reserves an axle for the Motor wheel when it powers a pulley', () => {
    const design: Blueprint = {
      parts: [
        { id: 'wheel', kind: 'wheel', x: 300, y: 300, a: 0 },
        { id: 'pulley', kind: 'pulleySmall', x: 480, y: 300, a: 0 },
      ],
      links: [{ id: 'belt', from: 'wheel', to: 'pulley', type: 'belt', length: 180 }],
    };
    const live = bodies(design);
    step(live, design.links);
    const reserved = reservePhysicsResources(design);
    expect(reserved).toMatchObject({ bodies: 4, constraints: 3 });
    expect(physicsResourceUsage(live)).toEqual(reserved);
  });

  it('counts auxiliary axle and slide bodies and native joints, not just visible parts', () => {
    const design: Blueprint = {
      parts: [
        { id: 'drive', kind: 'gearDrive', x: 400, y: 300, a: 0 },
        { id: 'gear', kind: 'gearSmall', x: 456, y: 300, a: 0 },
        { id: 'slide', kind: 'linearPusher', x: 700, y: 300, a: 0 },
        { id: 'ball', kind: 'ball', x: 900, y: 100, a: 0 },
      ],
      links: [{ id: 'drive-link', from: 'drive', to: 'gear', type: 'gear', length: 56 }],
    };
    const live = bodies(design);
    expect(physicsResourceUsage(live)).toBeUndefined();
    step(live, design.links);
    expect(physicsResourceUsage(live)).toEqual({ schemaVersion: 1, parts: 4, bodies: 7, constraints: 4 });
    step(live, design.links);
    expect(physicsResourceUsage(live)).toEqual({ schemaVersion: 1, parts: 4, bodies: 7, constraints: 4 });
    const reset = bodies(design);
    expect(physicsResourceUsage(reset)).toBeUndefined();
    step(reset, design.links);
    expect(physicsResourceUsage(reset)).toEqual(physicsResourceUsage(live));
  });
});
