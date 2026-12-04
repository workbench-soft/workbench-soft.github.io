import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';
import {
  beginEventTick,
  hasPhysicsEvidence,
  physicsCombinedEpisodeTrace,
  physicsEventTrace,
  recordPhysicsEvent,
} from './machine-physics-events.ts';
import { POWER_EVENT_LIMIT } from './machine-power-trace.ts';

const power = (sourceId: string, targetId: string) => ({
  type: 'transmission-power' as const,
  sourceId,
  targetId,
  sourcePort: 'axle' as const,
  targetPort: 'axle' as const,
});

describe('W02 directed power goal evidence', () => {
  it('observes real power flow, not reverse direction or disconnected axles', () => {
    const design: Blueprint = {
      parts: [part('drive', 'gearTorqueHeavy', 100, 100), part('load', 'gearSmall', 156, 100)],
      links: [{ id: 'gear', from: 'drive', to: 'load', length: 56, type: 'gear' }],
    };
    const live = bodies(design);
    for (let i = 0; i < 90; i++) step(live, design.links);
    expect(hasPhysicsEvidence(live, { schemaVersion: 1, sequence: [power('drive', 'load')] })).toBe(true);
    expect(hasPhysicsEvidence(live, { schemaVersion: 1, sequence: [power('load', 'drive')] })).toBe(false);
    expect(physicsEventTrace(live).events.some((event) => event.type === 'transmission-power')).toBe(false);
    const trace = physicsCombinedEpisodeTrace(live, true);
    expect(trace.schemaVersion).toBe(4);
    expect(trace.events.some((event) => event.type === 'transmission-power')).toBe(true);
    expect(physicsCombinedEpisodeTrace(replayRun(design, -1, 90), true)).toEqual(trace);
    const disconnected = bodies({ parts: design.parts, links: [] });
    for (let i = 0; i < 90; i++) step(disconnected, []);
    expect(hasPhysicsEvidence(disconnected, { schemaVersion: 1, sequence: [power('drive', 'load')] })).toBe(false);
  });

  it('matches durations and forbids reversed transfer without changing legacy trace capacity', () => {
    const live = bodies({ parts: [], links: [] });
    const rule = { schemaVersion: 1, sequence: [{ ...power('a', 'b'), minDuration: 2 }], forbidden: [power('b', 'a')] };
    beginEventTick(live);
    recordPhysicsEvent(live, 'transmission-power', 'a', 'b');
    expect(hasPhysicsEvidence(live, rule)).toBe(false);
    beginEventTick(live);
    recordPhysicsEvent(live, 'transmission-power', 'a', 'b');
    expect(hasPhysicsEvidence(live, rule)).toBe(true);
    recordPhysicsEvent(live, 'transmission-power', 'b', 'a');
    expect(hasPhysicsEvidence(live, rule)).toBe(false);
    for (let i = 0; i < POWER_EVENT_LIMIT; i++) recordPhysicsEvent(live, 'transmission-power', 'a', 'p-' + i);
    recordPhysicsEvent(live, 'contact', 'a', 'b');
    expect(physicsCombinedEpisodeTrace(live, true).truncated).toBe(true);
    expect(physicsEventTrace(live).truncated).toBe(false);
    expect(hasPhysicsEvidence(live, { schemaVersion: 1, sequence: [power('a', 'b')] })).toBe(false);
    const contact = { type: 'contact', sourceId: 'a', targetId: 'b' };
    expect(hasPhysicsEvidence(live, { schemaVersion: 1, sequence: [contact] })).toBe(true);
  });
});
