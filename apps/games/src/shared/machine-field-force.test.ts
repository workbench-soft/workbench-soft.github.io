import { describe, expect, it } from 'vitest';
import { bodies, type Kind } from './machine.ts';
import { fieldForce, fieldProfile } from './machine-field-force.ts';
import { step } from './machine-physics.ts';
import { physicsEventTrace } from './machine-physics-events.ts';
import { part } from './machine-puzzle-builder.ts';

const force = (kind: Kind, target: Kind, x: number, y = 0, mass = 1, speed = 0) =>
  fieldForce(fieldProfile(kind)!, target, x, y, 1, 0, { mass, speed });

describe('Field profiles', () => {
  it('selects magnetic materials and respects the radius and force cap', () => {
    expect(force('steelMagnet', 'steel', 2)?.x).toBeCloseTo(-50);
    expect(force('steelMagnet', 'weight', 2)).toBeUndefined();
    expect(force('ironMagnet', 'steel', 2)).toBeUndefined();
    expect(force('ironMagnet', 'weight', 3.5)?.x).toBeCloseTo(-75);
    expect(force('steelMagnet', 'steel', 4)).toBeUndefined();
    expect(force('steelMagnet', 'steel', 0)).toBeUndefined();
    expect(force('steelMagnet', 'steel', 2, 0, 10)?.x).toBeCloseTo(-50);
  });

  it('preserves legacy acceleration and material behavior', () => {
    expect(force('magnet', 'steel', 2.75, 0, 2)?.x).toBeCloseTo(-48);
    expect(force('fan', 'ball', 2.75, 0, 2)?.x).toBeCloseTo(35);
    expect(force('magnet', 'ball', 2)).toBeUndefined();
  });

  it('attenuates airflow with range, angle and axial target speed', () => {
    expect(force('narrowFan', 'ball', 3.5)?.x).toBeCloseTo(45);
    expect(force('narrowFan', 'ball', 3.5, 0, 1, 6)?.x).toBeCloseTo(22.5);
    expect(force('narrowFan', 'ball', 3.5, 0, 1, 12)).toBeUndefined();
    expect(force('narrowFan', 'ball', -2)).toBeUndefined();
    expect(force('narrowFan', 'ball', 2, 2)).toBeUndefined();
    expect(force('wideFan', 'ball', 2, 2)?.x).toBeGreaterThan(0);
    expect(force('wideFan', 'ball', 2, 2)?.x).toBeLessThan(force('wideFan', 'ball', 2)?.x ?? 0);
  });

  it('cancels symmetric opposing fans in the actual physics world', () => {
    const live = bodies({
      parts: [
        part('left', 'narrowFan', 200, 300),
        { ...part('right', 'narrowFan', 400, 300), a: Math.PI },
        part('ball', 'ball', 300, 300),
      ],
      links: [],
    });
    step(live, []);
    expect(live[2].vx).toBeCloseTo(0);
    expect(physicsEventTrace(live).events).toContainEqual({
      type: 'field',
      sourceId: 'left',
      targetId: 'ball',
      tick: 1,
    });
    expect(physicsEventTrace(live).events).toContainEqual({
      type: 'field',
      sourceId: 'right',
      targetId: 'ball',
      tick: 1,
    });
  });

  it('does not apply an unpowered switched field', () => {
    const live = bodies({
      parts: [part('fan', 'switchedNarrowFan', 200, 300), part('ball', 'ball', 300, 300)],
      links: [],
    });
    step(live, []);
    expect(live[1].vx).toBe(0);
    expect(physicsEventTrace(live).events).toEqual([]);
  });
});
