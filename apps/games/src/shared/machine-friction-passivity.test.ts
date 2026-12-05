import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, STEP, type Blueprint } from './machine.ts';
import { createEntries } from './machine-physics-bodies.ts';
import { connectTransmissions } from './machine-transmission-physics.ts';
import { signalState } from './machine-signal-graph.ts';
import { angularSolverVelocity } from './machine-friction-solver.ts';

describe('W03 passive native friction solve', () => {
  it.each([2, 32, 128, 240])('keeps a closed %s-shaft chain within bounded solver energy tolerance', (count) => {
    const design: Blueprint = {
      parts: Array.from({ length: count }, (_, i) => ({
        id: 'shaft-' + i,
        kind: 'heavyFrictionClutch',
        a: 0,
        x: 100 + 80 * (Math.floor(i / 20) % 2 ? 19 - (i % 20) : i % 20),
        y: 100 + 80 * Math.floor(i / 20),
      })),
      links: Array.from({ length: count - 1 }, (_, i) => ({
        id: 'belt-' + i,
        type: 'belt',
        from: 'shaft-' + i,
        to: 'shaft-' + (i + 1),
        length: 80,
      })),
    };
    const world = new World();
    const live = bodies(design);
    const entries = createEntries(world, live);
    const update = connectTransmissions(world, entries, design.links, live);
    const { active } = signalState(live);
    entries.forEach(({ model, body }, i) => {
      active.add(model.id);
      body.setAngularVelocity(15 * Math.sin((i * Math.PI) / 5));
    });
    const energy = () =>
      entries.reduce((sum, { body }) => sum + (body.getInertia() * body.getAngularVelocity() ** 2) / 2, 0);
    const initial = energy();
    let previous = initial;
    for (let tick = 0; tick < 1200; tick++) {
      update();
      world.step(STEP);
      const current = energy();
      expect(current).toBeLessThanOrEqual(initial + 1e-9);
      // Finite native iterations and warm starts have bounded local residuals.
      expect(current - previous).toBeLessThanOrEqual(initial * 0.0001 + 1e-9);
      previous = current;
    }
    expect(energy()).toBeLessThan(initial / 20);
  });

  it('fails explicitly if the pinned solver working buffer is unavailable', () => {
    const body = new World().createDynamicBody();
    Object.defineProperty(body, 'c_velocity', { value: undefined });
    expect(() => angularSolverVelocity(body)).toThrow('Planck 1.5.1 angular solver buffer');
  });
});
