import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { REPULSION_MISSIONS } from './machine-authored-repulsion.ts';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';

describe('Repulsion mission causal requirements', () => {
  it.each(REPULSION_MISSIONS)('validates the published reference: $level.title', (puzzle) => {
    expect(authoredMissionIssue(puzzle)).toBeUndefined();
  });

  it.each(REPULSION_MISSIONS.filter((puzzle) => puzzle.solutionWires))(
    'rejects bypassing the delay even when the payload reaches its receiver: $level.title',
    (puzzle) => {
      const design: Blueprint = { parts: [...puzzle.level.parts, ...puzzle.solution], links: [] };
      expect(applyEdit(design, -1, { t: 'link', from: 'challenge-sensor', to: 'solution-timer' })).toBe(true);
      expect(applyEdit(design, -1, { t: 'link', from: 'challenge-sensor', to: 'solution-field' })).toBe(true);
      const live = bodies(design);
      const positionOnly = {
        ...puzzle.level,
        goals: puzzle.level.goals.map((goal) => ({ ...goal, viaIds: undefined, evidence: undefined })),
      };
      let reachedReceiver = false;
      let acceptedBypass = false;
      for (let tick = 0; tick < 240; tick++) {
        step(live, design.links);
        reachedReceiver ||= evaluateLevelGoals(positionOnly, live);
        acceptedBypass ||= evaluateLevelGoals(puzzle.level, live);
      }
      expect(reachedReceiver).toBe(true);
      expect(acceptedBypass).toBe(false);
    },
  );
});
