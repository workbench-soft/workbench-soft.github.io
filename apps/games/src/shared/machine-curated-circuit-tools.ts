import type { Kind, Part } from './machine.ts';
import type { EventPattern, GoalEvidence } from './machine-goal-evidence.ts';
import type { Goal } from './machine-level-types.ts';
import type { ChapterId, CuratedMetadata, MissionDifficulty } from './machine-curated-types.ts';

export const fixed = (id: string, kind: Kind, x = 100, y = 100): Part => ({ id: 'challenge-' + id, kind, x, y, a: 0 });
export const stage = (id: string, kind: Kind, x = 320, y = 100): Part => ({ id: 'solution-' + id, kind, x, y, a: 0 });
export const high = (from: string, to: string, tick?: number, duration = 1): EventPattern => ({
  type: 'signal-high',
  sourceId: from,
  targetId: to,
  sourcePort: 'signal-out',
  targetPort: 'signal-in',
  ...(tick === undefined ? {} : { minTick: tick, maxTick: tick }),
  minDuration: duration,
});
export const low = (from: string, to: string, tick?: number, duration = 1): EventPattern => ({
  ...high(from, to, tick, duration),
  type: 'signal-low',
});
export const spinGoal = (id: string, sequence: EventPattern[], spin = -1, viaIds?: string[]): Goal => ({
  id,
  kind: 'spin',
  x: 0,
  y: 0,
  spin,
  viaIds,
  evidence: { schemaVersion: 1, sequence },
});
export const stopGoal = (id: string, sequence: EventPattern[]): Goal => ({
  id,
  kind: 'stop',
  x: 0,
  y: 0,
  evidence: { schemaVersion: 1, sequence },
});
export const rule = (goal: Goal, evidence: GoalEvidence): Goal => ({ ...goal, evidence });
export const on = (id = 'on', x = 100, y = 100): Part => ({ ...fixed(id, 'manualSwitch', x, y), switchOn: true });
export const wheel = (id = 'wheel', x = 760, y = 100) => fixed(id, 'switchedWheel', x, y);

export function notes(
  chapter: ChapterId,
  difficulty: MissionDifficulty,
  estimateMinutes: number,
  concepts: string[],
  twist: string,
  hints: [string, string, string],
): CuratedMetadata {
  return {
    chapter,
    difficulty,
    estimateMinutes,
    concepts,
    twist,
    hints,
    alternatives: ['Move or rotate signal components freely while preserving the required timing and causal route.'],
    forbidden: [
      'Direct output shortcuts, disconnected required inputs, and missing causal stages do not satisfy the goal.',
    ],
    perturbation: { position: 4, angle: 0.03 },
  };
}
