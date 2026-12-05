import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { applySwitchEvent, type RunSwitchEvent } from './machine-run-switch-events.ts';
import { replayRun } from './machine-replay.ts';
import { hasPhysicsEvidence, physicsEventTrace } from './machine-physics-events.ts';
import type { GoalEvidence } from './machine-goal-evidence.ts';

const variants = [
  ['switchedSteelMagnet', 'steel', 400],
  ['switchedNarrowFan', 'ball', 200],
  ['switchedSteelRepeller', 'steel', 200],
  ['switchedIronRepeller', 'weight', 200],
] as const;

describe('Switched field causal evidence', () => {
  it.each(variants)('records force only while powered and restores the episode (%s)', (kind, target, x) => {
    const design: Blueprint = {
      parts: [part('switch', 'manualSwitch', 100, 100), part('field', kind, x, 300), part('target', target, 300, 300)],
      links: [],
    };
    expect(applyEdit(design, -1, { t: 'link', from: 'switch', to: 'field' }, () => 'wire')).toBe(true);
    const live = bodies(design);
    const events: RunSwitchEvent[] = [
      { tick: 1, partId: 'switch', on: true },
      { tick: 2, partId: 'switch', on: false },
    ];
    const rule: GoalEvidence = {
      schemaVersion: 1,
      sequence: [{ type: 'field', sourceId: 'field', targetId: 'target' }],
    };
    step(live, design.links);
    expect(live[2].vx).toBe(0);
    expect(hasPhysicsEvidence(live, rule)).toBe(false);
    expect(applySwitchEvent(live, events[0])).toBe(true);
    step(live, design.links);
    expect(live[2].vx).toBeGreaterThan(0);
    expect(hasPhysicsEvidence(live, rule)).toBe(true);
    expect(applySwitchEvent(live, events[1])).toBe(true);
    for (let i = 0; i < 4; i++) step(live, design.links);
    expect(
      hasPhysicsEvidence(live, {
        schemaVersion: 1,
        sequence: [{ type: 'field', sourceId: 'field', targetId: 'target', minDuration: 2 }],
      }),
    ).toBe(false);
    const restored = replayRun(design, -1, 6, events);
    expect(restored).toEqual(live);
    expect(physicsEventTrace(restored)).toEqual(physicsEventTrace(live));
  });
});
