import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { inspectPart } from './machine-inspection.ts';
import { physicsEpisodeTrace } from './machine-physics-events.ts';

describe('observational part diagnostics', () => {
  it('reads actual fixed-tick timer demand, signals and motion without changing physics or trace history', () => {
    const design: Blueprint = {
      parts: [
        { id: 'source', kind: 'manualSwitch', x: 100, y: 100, a: 0, switchOn: true },
        { id: 'delay', kind: 'adjustableTimer', x: 200, y: 100, a: 0, delayTicks: 6 },
        { id: 'fall', kind: 'ball', x: 400, y: 100, a: 0 },
      ],
      links: [{ id: 'wire', from: 'source', to: 'delay', type: 'wire', length: 100 }],
    };
    const live = bodies(design);
    expect(inspectPart(live, 'delay')?.timer).toEqual({ durationTicks: 6, remainingTicks: null });
    step(live, design.links);
    expect(inspectPart(live, 'delay')).toMatchObject({ signal: false, timer: { remainingTicks: 6 } });
    for (let i = 0; i < 3; i++) step(live, design.links);
    expect(inspectPart(live, 'delay')?.timer?.remainingTicks).toBe(3);
    const trace = physicsEpisodeTrace(live),
      before = structuredClone(live);
    expect(inspectPart(live, 'fall')).toMatchObject({ vx: live[2].vx, vy: live[2].vy, signal: null });
    expect(inspectPart(live, 'fall')!.vy).toBeGreaterThan(0);
    expect(physicsEpisodeTrace(live)).toEqual(trace);
    expect(live).toEqual(before);
    for (let i = 0; i < 3; i++) step(live, design.links);
    expect(inspectPart(live, 'delay')).toMatchObject({ signal: true, timer: { remainingTicks: 0 } });
    live[0].switchOn = false;
    step(live, design.links);
    expect(inspectPart(live, 'delay')?.timer?.remainingTicks).toBeNull();
  });
  it('reports actual collision episodes and keeps separate runs isolated', () => {
    const design: Blueprint = {
      parts: [
        { id: 'ball', kind: 'ball', x: 300, y: 100, a: 0 },
        { id: 'floor', kind: 'beam', x: 300, y: 160, a: 0 },
      ],
      links: [],
    };
    const live = bodies(design);
    for (let i = 0; i < 60; i++) step(live, []);
    expect(inspectPart(live, 'ball')?.contacts).toEqual([expect.objectContaining({ id: 'floor' })]);
    expect(inspectPart(bodies(design), 'ball')?.contacts).toEqual([]);
    expect(inspectPart(live, 'missing')).toBeUndefined();
  });
});
