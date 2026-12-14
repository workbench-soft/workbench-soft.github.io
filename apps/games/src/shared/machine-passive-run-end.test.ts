import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { passiveRunEnd, RUN_FALLEN, RUN_SETTLED } from './machine-passive-run-end.ts';
import { advanceRun } from './machine-run-lifecycle.ts';

describe('Passive machine completion', () => {
  const design: Blueprint = { parts: [{ id: 'ball', kind: 'ball', x: 0, y: 0, a: 0 }], links: [] };
  it('recognizes an escaped payload but not a live or powered machine', () => {
    const live = bodies(design);
    live[0]!.y = 1800;
    live[0]!.vy = 100;
    expect(passiveRunEnd(live, design, undefined, 60)).toBeUndefined();
    expect(passiveRunEnd(live, design, undefined, 120)).toBe(RUN_FALLEN);
    expect(
      passiveRunEnd(
        live,
        { ...design, parts: [...design.parts, { id: 'motor', kind: 'wheel', x: 0, y: 50, a: 0 }] },
        undefined,
        120,
      ),
    ).toBeUndefined();
  });
  it('recognizes an actually sleeping ball on a platform', () => {
    const supported: Blueprint = {
      ...design,
      parts: [...design.parts, { id: 'platform', kind: 'beam', x: 0, y: 60, a: 0 }],
    };
    const live = bodies(supported);
    for (let tick = 0; tick < 600; tick++) advanceRun(live, supported, -1);
    expect(passiveRunEnd(live, supported, undefined, 600)).toBe(RUN_SETTLED);
  });
});
