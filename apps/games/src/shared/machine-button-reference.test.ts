import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { BUTTON_MISSIONS } from './machine-authored-button.ts';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { referenceMissionContract } from './machine-mission-contract.ts';
import { verifyReference } from './machine-reference-verification.ts';
import { replayRun } from './machine-replay.ts';

const puzzle = BUTTON_MISSIONS[0];
const id = authoredId(AUTHORED.indexOf(puzzle));

describe('Explicit button reference inputs', () => {
  it('requires the user press and rejects invalid targets or release commands', async () => {
    expect((await verifyReference(id, { ...puzzle, solutionEvents: [] }, 30)).won).toBe(false);
    for (const event of [
      { tick: 12, partId: 'challenge-wheel', on: true },
      { tick: 12, partId: 'solution-button', on: false },
      { tick: 7201, partId: 'solution-button', on: true },
    ]) {
      const invalid = { ...puzzle, solutionEvents: [event] };
      expect(authoredMissionIssue(invalid)).toBe('invalid reference input events');
      await expect(verifyReference(id, invalid, 30)).rejects.toThrow('Invalid reference input events');
    }
  });

  it('binds input timing to the recipe hash and snapshots it before yielding', async () => {
    const input = structuredClone(puzzle);
    const original = await referenceMissionContract(id, input);
    const pending = referenceMissionContract(id, input);
    input.solutionEvents![0] = { ...input.solutionEvents![0], tick: 3 };
    expect(await pending).toEqual(original);
    const changed = await referenceMissionContract(id, input);
    expect(changed.missionRevision).toBe(original.missionRevision);
    expect(changed.referenceRevision).not.toBe(original.referenceRevision);
  });

  it('returns only applied inputs in a bounded failure replay', async () => {
    const failed = await verifyReference(id, puzzle, 5);
    expect(failed.won).toBe(false);
    expect(failed.counterexample?.switchEvents).toEqual([]);
    const replayed = replayRun(failed.counterexample!.blueprint, id, failed.tick, failed.counterexample!.switchEvents);
    expect(replayed.map(({ id: partId, x, y, a, vx, vy, spin }) => ({ partId, x, y, a, vx, vy, spin }))).toEqual(
      failed.finalPoses,
    );
  });
});
