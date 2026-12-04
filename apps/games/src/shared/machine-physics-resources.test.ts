import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { physicsResourceUsage } from './machine-physics-resources.ts';

describe('W02 actual physical resource accounting', () => {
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
