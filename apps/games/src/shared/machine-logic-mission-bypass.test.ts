import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { LOGIC_EXAMPLES } from './machine-authored-logic-examples.ts';
import { applyEdit } from './machine-commands.ts';
import { levelBlueprint } from './machine-levels.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { advanceRun, createRun } from './machine-run-lifecycle.ts';
import { applySwitchEvent } from './machine-run-switch-events.ts';
import { replayRun } from './machine-replay.ts';
import { completedGoals } from './machine-objectives.ts';
import { verifyAuthoredReference } from './machine-reference-verification.ts';

describe('Electrical mission causal output', () => {
  for (const puzzle of LOGIC_EXAMPLES) {
    const id = authoredId(AUTHORED.findIndex((candidate) => candidate === puzzle));

    it(puzzle.level.title + ' preserves its authored solution', async () => {
      expect((await verifyAuthoredReference(id, 60)).won).toBe(true);
    });

    if (puzzle.solution[0].kind === 'tickRegister') continue;

    it.each(['challenge-a', 'challenge-b'])(puzzle.level.title + ' rejects a motor wire from %s', (source) => {
      const design = levelBlueprint(id);
      for (const part of puzzle.solution) expect(applyEdit(design, id, { t: 'put', part })).toBe(true);
      for (const [from, to, targetPort] of puzzle.solutionWires!) {
        expect(
          applyEdit(design, id, {
            t: 'link',
            from: to === 'challenge-motor' ? source : from,
            to,
            targetPort,
          }),
        ).toBe(true);
      }
      expect(mechanicalRunIssue(design, id)).toBeUndefined();
      const live = createRun(design);
      // The B bypass waits until its required low episode is already recorded.
      const event = { tick: source === 'challenge-a' ? 0 : 12, partId: source, on: true };
      let won = false;
      for (let tick = 0; tick < 60; tick++) {
        if (tick === event.tick && !applySwitchEvent(live, event)) throw Error('Invalid switch event');
        won = advanceRun(live, design, id) || won;
      }
      expect(live.find((part) => part.id === 'challenge-motor')!.spin).toBeCloseTo(-2.4);
      expect(won).toBe(false);
      expect(completedGoals(live)).toEqual([]);
      expect(replayRun(design, id, 60, [event])).toEqual(live);
    });
  }
});
