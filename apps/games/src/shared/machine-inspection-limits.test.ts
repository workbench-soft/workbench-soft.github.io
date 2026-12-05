import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { inspectPart, INSPECTION_CONTACT_LIMIT } from './machine-inspection.ts';
import { beginEventTick, recordPhysicsEvent, physicsEpisodeTrace } from './machine-physics-events.ts';

const design = { parts: [{ id: 'ball', kind: 'ball' as const, x: 100, y: 100, a: 0 }], links: [] };
describe('inspection boundaries', () => {
  it('reports truncation at the per-object contact cap without changing or draining the source trace', () => {
    const live = bodies(design);
    beginEventTick(live);
    for (let i = 0; i <= INSPECTION_CONTACT_LIMIT; i++) recordPhysicsEvent(live, 'contact', 'ball', 'target-' + i);
    beginEventTick(live);
    recordPhysicsEvent(live, 'contact', 'ball', 'target-8');
    const before = physicsEpisodeTrace(live),
      observation = inspectPart(live, 'ball')!;
    expect(before.truncated).toBe(false);
    expect(observation.truncated).toBe(true);
    expect(observation.contacts).toHaveLength(8);
    expect(observation.contacts[0]).toEqual({ id: 'target-8', startTick: 1, endTick: 2 });
    expect(observation.contacts.map((contact) => contact.id)).not.toContain('target-0');
    observation.contacts.pop();
    expect(inspectPart(live, 'ball')?.contacts).toHaveLength(8);
    expect(physicsEpisodeTrace(live)).toEqual(before);
  });
  it('fails closed when physical state is nonfinite instead of serializing misleading null velocities', () => {
    for (const field of ['x', 'y', 'a', 'vx', 'vy', 'spin'] as const) {
      const live = bodies(design);
      live[0][field] = NaN;
      expect(inspectPart(live, 'ball')).toBeUndefined();
      live[0][field] = Infinity;
      expect(inspectPart(live, 'ball')).toBeUndefined();
    }
  });
});
