import { describe, expect, it } from 'vitest';
import type { Blueprint } from './machine.ts';
import { createRun, advanceRun } from './machine-run-lifecycle.ts';
import { physicsEventTrace } from './machine-physics-events.ts';

const design: Blueprint = {
  parts: [
    { id: 'ball', kind: 'ball', x: 400, y: 100, a: 0 },
    { id: 'beam', kind: 'beam', x: 400, y: 300, a: 0 },
    { id: 'drive', kind: 'gearDrive', x: 700, y: 300, a: 0 },
    { id: 'gear', kind: 'gearSmall', x: 756, y: 300, a: 0 },
    { id: 'clock', kind: 'clock', x: 900, y: 100, a: 0 },
  ],
  links: [{ id: 'gear-link', type: 'gear', from: 'drive', to: 'gear', length: 56 }],
};

function simulate() {
  const live = createRun(design);
  expect(physicsEventTrace(live).tick).toBe(0);
  for (let tick = 0; tick < 120; tick++) advanceRun(live, design, -1);
  return { live, trace: physicsEventTrace(live) };
}

describe('W02 M02 repeated reset acceptance', () => {
  it('recreates 100 independent physical worlds with identical poses and event history', () => {
    const baseline = structuredClone(design);
    const reference = simulate();
    expect(reference.trace.events.length).toBeGreaterThan(0);
    for (let reset = 0; reset < 100; reset++) {
      const result = simulate();
      expect(result.live).toEqual(reference.live);
      expect(result.trace).toEqual(reference.trace);
    }
    expect(design).toEqual(baseline);
  });
});
