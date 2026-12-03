import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import {
  beginEventTick,
  EVENT_LIMIT,
  hasPhysicsEvidence,
  physicsCombinedEpisodeTrace,
  physicsEpisodeTrace,
  recordPhysicsEvent,
} from './machine-physics-events.ts';

const high = {
  type: 'signal-high' as const,
  sourceId: 'source',
  targetId: 'target',
  sourcePort: 'signal-out' as const,
  targetPort: 'signal-in' as const,
};
const low = { ...high, type: 'signal-low' as const };

describe('W02 bounded independent signal traces', () => {
  it('does not let low-stream saturation consume legacy evidence capacity', () => {
    const live = bodies({ parts: [], links: [] });
    beginEventTick(live);
    recordPhysicsEvent(live, 'signal-high', 'source', 'target');
    for (let i = 0; i <= EVENT_LIMIT; i++) recordPhysicsEvent(live, 'signal-low', 'source-' + i, 'target');
    const legacy = physicsEpisodeTrace(live);
    const combined = physicsCombinedEpisodeTrace(live);
    expect(legacy.truncated).toBe(false);
    expect(legacy.events).toEqual([{ ...high, tick: 1, endTick: 1 }]);
    expect(combined.truncated).toBe(true);
    expect(combined.events).toHaveLength(EVENT_LIMIT + 1);
    expect(hasPhysicsEvidence(live, { schemaVersion: 1, sequence: [high] })).toBe(true);
    expect(hasPhysicsEvidence(live, { schemaVersion: 1, sequence: [high], forbidden: [low] })).toBe(false);
  });

  it('merges interleaved episodes in start order and preserves inclusive end ticks', () => {
    const live = bodies({ parts: [], links: [] });
    beginEventTick(live);
    recordPhysicsEvent(live, 'signal-low', 'source', 'target');
    beginEventTick(live);
    recordPhysicsEvent(live, 'signal-low', 'source', 'target');
    recordPhysicsEvent(live, 'signal-high', 'other', 'target');
    beginEventTick(live);
    recordPhysicsEvent(live, 'signal-high', 'source', 'target');
    recordPhysicsEvent(live, 'signal-high', 'other', 'target');
    beginEventTick(live);
    recordPhysicsEvent(live, 'signal-low', 'source', 'target');
    expect(physicsCombinedEpisodeTrace(live).events).toEqual([
      { ...low, tick: 1, endTick: 2 },
      { ...high, sourceId: 'other', tick: 2, endTick: 3 },
      { ...high, tick: 3, endTick: 3 },
      { ...low, tick: 4, endTick: 4 },
    ]);
  });
});
