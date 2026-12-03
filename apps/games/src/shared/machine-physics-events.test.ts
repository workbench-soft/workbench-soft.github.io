import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { step } from './machine-physics.ts';
import { beginEventTick, EVENT_LIMIT, physicsEventTrace, recordPhysicsEvent } from './machine-physics-events.ts';

describe('Kinetic physics event contract', () => {
  it('distinguishes source IDs and orders episodes by fixed tick', () => {
    const live = bodies({ parts: [], links: [] });
    beginEventTick(live);
    recordPhysicsEvent(live, 'contact', 'wheel-a', 'ball');
    recordPhysicsEvent(live, 'contact', 'wheel-a', 'ball');
    recordPhysicsEvent(live, 'contact', 'wheel-b', 'ball');
    beginEventTick(live);
    recordPhysicsEvent(live, 'contact', 'wheel-a', 'ball');
    beginEventTick(live);
    beginEventTick(live);
    recordPhysicsEvent(live, 'contact', 'wheel-a', 'ball');
    recordPhysicsEvent(live, 'field', 'fan', 'ball');
    expect(physicsEventTrace(live)).toEqual({
      schemaVersion: 1,
      tick: 4,
      truncated: false,
      events: [
        { type: 'contact', sourceId: 'wheel-a', targetId: 'ball', tick: 1 },
        { type: 'contact', sourceId: 'wheel-b', targetId: 'ball', tick: 1 },
        { type: 'contact', sourceId: 'wheel-a', targetId: 'ball', tick: 4 },
        { type: 'field', sourceId: 'fan', targetId: 'ball', tick: 4 },
      ],
    });
  });

  it('bounds evidence and flags an incomplete trace', () => {
    const live = bodies({ parts: [], links: [] });
    beginEventTick(live);
    for (let i = 0; i <= EVENT_LIMIT; i++) recordPhysicsEvent(live, 'field', 'fan-' + i, 'ball');
    const trace = physicsEventTrace(live);
    expect(trace.events).toHaveLength(EVENT_LIMIT);
    expect(trace.truncated).toBe(true);
    trace.events.pop();
    expect(physicsEventTrace(live).events).toHaveLength(EVENT_LIMIT);
  });

  it('records a real powered field with emitter and target IDs', () => {
    const live = bodies({
      parts: [
        { id: 'fan', kind: 'fan', x: 300, y: 300, a: 0 },
        { id: 'ball', kind: 'ball', x: 400, y: 300, a: 0 },
      ],
      links: [],
    });
    step(live, []);
    expect(physicsEventTrace(live).events).toContainEqual({
      type: 'field',
      sourceId: 'fan',
      targetId: 'ball',
      tick: 1,
    });
  });

  it('records real contacts, reconstructs identical traces and isolates resets', () => {
    const design = {
      parts: [
        { id: 'ball', kind: 'ball' as const, x: 400, y: 100, a: 0 },
        { id: 'beam', kind: 'beam' as const, x: 400, y: 300, a: 0 },
      ],
      links: [],
    };
    const first = bodies(design);
    const second = bodies(design);
    for (let i = 0; i < 120; i++) {
      step(first, design.links);
      step(second, design.links);
    }
    const trace = physicsEventTrace(first);
    expect(trace.tick).toBe(120);
    expect(trace.events).toContainEqual(
      expect.objectContaining({ type: 'contact', sourceId: 'beam', targetId: 'ball' }),
    );
    expect(trace).toEqual(physicsEventTrace(second));
    expect(physicsEventTrace(bodies(design))).toEqual({ schemaVersion: 1, tick: 0, truncated: false, events: [] });
  });
});
