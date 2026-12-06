import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { hasPhysicsEvidence, physicsCombinedEpisodeTrace, physicsEpisodeTrace } from './machine-physics-events.ts';
import type { GoalEvidence } from './machine-goal-evidence.ts';

const PAIRS = 120;
const TICKS = 300;
const WARMUP = 60;

function circuit(): Blueprint {
  const design: Blueprint = { parts: [], links: [] };
  for (let i = 0; i < PAIRS; i++) {
    const x = 100 + (i % 12) * 300;
    const y = 100 + Math.floor(i / 12) * 200;
    design.parts.push(part('clock-' + i, 'clock', x, y), part('relay-' + i, 'relay', x + 100, y));
    design.links.push({ id: 'wire-' + i, from: 'clock-' + i, to: 'relay-' + i, length: 100, type: 'wire' });
  }
  return design;
}

const high = {
  type: 'signal-high' as const,
  sourceId: 'clock-0',
  targetId: 'relay-0',
  sourcePort: 'signal-out' as const,
  targetPort: 'signal-in' as const,
};
const highRule: GoalEvidence = { schemaVersion: 1, sequence: [high] };
const lowRule: GoalEvidence = {
  schemaVersion: 1,
  sequence: [high, { ...high, type: 'signal-low', minDuration: 30 }],
};

function p95(samples: number[]) {
  const ordered = samples.toSorted((a, b) => a - b);
  return Number(ordered[Math.ceil(ordered.length * 0.95) - 1].toFixed(3));
}

describe('W02 signal evidence benchmark', () => {
  it('measures bounded high/low trace evaluation at the catalogue part limit', () => {
    const design = circuit();
    const live = bodies(design);
    const physics: number[] = [];
    const legacy: number[] = [];
    const combined: number[] = [];
    for (let tick = 0; tick < TICKS; tick++) {
      const start = performance.now();
      step(live, design.links);
      const stepped = performance.now();
      const highMatches = hasPhysicsEvidence(live, highRule);
      const highEnd = performance.now();
      const lowMatches = hasPhysicsEvidence(live, lowRule);
      const lowEnd = performance.now();
      if (tick < WARMUP) continue;
      expect(highMatches).toBe(true);
      expect(lowMatches).toBe(true);
      physics.push(stepped - start);
      legacy.push(highEnd - stepped);
      combined.push(lowEnd - highEnd);
    }
    const trace = physicsCombinedEpisodeTrace(live);
    const previous = physicsEpisodeTrace(live);
    expect(trace.truncated).toBe(false);
    expect(previous.truncated).toBe(false);
    expect(previous.events).toHaveLength(PAIRS * 5);
    expect(trace.events).toHaveLength(PAIRS * 10);
    const report = {
      fixture: 'signal-trace-v1',
      parts: design.parts.length,
      links: design.links.length,
      ticks: TICKS,
      samples: physics.length,
      legacyEpisodes: previous.events.length,
      combinedEpisodes: trace.events.length,
      physicsP95Ms: p95(physics),
      highQueryP95Ms: p95(legacy),
      combinedQueryP95Ms: p95(combined),
    };
    console.info('KINETIC_BENCHMARK', JSON.stringify(report));
    const replay = bodies(design);
    for (let tick = 0; tick < TICKS; tick++) step(replay, design.links);
    expect(physicsCombinedEpisodeTrace(replay)).toEqual(trace);
  });
});
