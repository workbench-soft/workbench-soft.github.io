import { describe, expect, it } from 'vitest';
import { CURATED_PHYSICAL_MISSIONS } from './machine-curated-physical.ts';
import { runPhysical } from './machine-curated-physical-test-runner.ts';

describe('W05 physical puzzle constraints', () => {
  it('requires an uninterrupted domino relay', () => {
    const puzzle = structuredClone(CURATED_PHYSICAL_MISSIONS[2]);
    puzzle.level.parts = puzzle.level.parts.filter((part) => part.id !== 'challenge-middle');
    expect(runPhysical(puzzle).won).toBe(false);
  });

  it('rejects reversing the shared-trampoline arrival order', () => {
    const puzzle = structuredClone(CURATED_PHYSICAL_MISSIONS[5]);
    [puzzle.level.parts[0].y, puzzle.level.parts[1].y] = [puzzle.level.parts[1].y, puzzle.level.parts[0].y];
    expect(runPhysical(puzzle).won).toBe(false);
  });

  it('rejects a roof collision even when the powered route is present', () => {
    const puzzle = structuredClone(CURATED_PHYSICAL_MISSIONS[14]);
    const roof = puzzle.level.parts.find((part) => part.id === 'challenge-roof')!;
    roof.x = 650;
    roof.y = 280;
    const result = runPhysical(puzzle);
    expect(result.trace.events.some((event) => event.type === 'contact' && event.targetId === roof.id)).toBe(true);
    expect(result.won).toBe(false);
  });

  it('requires material selectivity, not decorative magnetic placement', () => {
    const puzzle = structuredClone(CURATED_PHYSICAL_MISSIONS[22]);
    puzzle.level.parts.find((part) => part.id === 'challenge-metal')!.kind = 'ball';
    expect(runPhysical(puzzle).won).toBe(false);
  });

  it('does not count a short gear spin as sustained loaded transmission', () => {
    const puzzle = CURATED_PHYSICAL_MISSIONS[26];
    const early = runPhysical(puzzle, puzzle.solution, -1, 29);
    expect(early.poses.find((part) => part.id === 'challenge-receiver')!.spin).toBeGreaterThan(1.4);
    expect(early.won).toBe(false);
    expect(runPhysical(puzzle, puzzle.solution, -1, 30).won).toBe(true);
  });

  it('rejects driving the belt receiver directly and backdriving the intermediate pulley', () => {
    const puzzle = structuredClone(CURATED_PHYSICAL_MISSIONS[28]);
    puzzle.solutionWires = [
      ['challenge-drive', 'challenge-receiver'],
      ['solution-idler', 'challenge-receiver'],
    ];
    const result = runPhysical(puzzle);
    expect(Math.abs(result.poses.find((part) => part.id === 'challenge-receiver')!.spin)).toBeGreaterThan(5.8);
    expect(
      result.trace.events.some(
        (event) => event.type === 'transmission-load' && [event.sourceId, event.targetId].includes('solution-idler'),
      ),
    ).toBe(true);
    expect(result.won).toBe(false);
  });
});
