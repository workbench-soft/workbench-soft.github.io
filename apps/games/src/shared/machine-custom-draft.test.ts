import { describe, expect, it } from 'vitest';
import { createCustomDraft } from './machine-custom-draft.ts';
import { verifyCustomDraft } from './machine-custom-draft-verify.ts';
import { part } from './machine-puzzle-builder.ts';

const design = () => ({
  parts: [part('ball', 'ball', 480, 100), part('platform', 'beam', 480, 300)],
  links: [],
});
const options = {
  title: 'Catch the ball',
  description: 'Build a platform to stop the falling ball.',
  hint: 'Use the beam.',
  targetId: 'ball',
  lockedIds: [],
  x: 480,
  y: 270,
};

describe('W12 private custom mission draft', () => {
  it('separates the starting scene and reference, derives inventory and solves with real physics', async () => {
    const source = design();
    const before = structuredClone(source);
    const draft = createCustomDraft(source, options);
    expect(draft.visibility).toBe('private');
    expect(draft.level.parts.map((p) => p.id)).toEqual(['challenge-0']);
    expect(draft.solution.map((p) => p.id)).toEqual(['solution-1']);
    expect(draft.level.inventory).toEqual({ beam: 1 });
    expect(draft.level.budget).toBe(1);
    expect(await verifyCustomDraft(draft)).toMatchObject({ kind: 'solved' });
    expect(source).toEqual(before);
  });

  it('rejects invalid or all-locked input before simulation', () => {
    expect(() => createCustomDraft(design(), { ...options, x: NaN })).toThrow(
      'Enter a destination within the workshop bounds.',
    );
    expect(() => createCustomDraft(design(), { ...options, targetId: 'platform' })).toThrow(
      'Choose a loose payload as the delivery target.',
    );
    expect(() => createCustomDraft(design(), { ...options, lockedIds: ['missing'] })).toThrow(
      'A starting part is missing from the captured workshop.',
    );
    expect(() => createCustomDraft(design(), { ...options, lockedIds: ['platform'] })).toThrow(
      'Leave at least one part for the player to place.',
    );
    expect(() => createCustomDraft(design(), { ...options, title: '' })).toThrow('Enter valid mission text.');
  });

  it('distinguishes trivial and unsolved puzzles, and supports cancellation', async () => {
    expect(await verifyCustomDraft(createCustomDraft(design(), { ...options, y: 100 }))).toEqual({
      kind: 'trivial',
    });
    expect(await verifyCustomDraft(createCustomDraft(design(), { ...options, x: 900 }))).toEqual({
      kind: 'unsolved',
    });
    const controller = new AbortController();
    controller.abort();
    await expect(verifyCustomDraft(createCustomDraft(design(), options), controller.signal)).rejects.toThrow(
      'This operation was aborted',
    );
  });
});
