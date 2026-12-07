import { describe, expect, it } from 'vitest';
import { verifyCustomPublication } from './machine-custom-publication-verify.ts';
import { publicationFixture } from './machine-custom-publication-fixture.ts';
import { digest } from '../src/shared/machine-mission-rule-digest.ts';

describe('Server custom publication verification', () => {
  it('independently replays the player construction and binds its private reference to the public revision', async () => {
    const input = publicationFixture();
    const before = structuredClone(input);
    const result = await verifyCustomPublication(input);
    expect(result.kind).toBe('verified');
    if (result.kind !== 'verified') throw Error('Expected verified player attempt');
    expect(result.revision.challenge).toEqual(input.attempt.challenge);
    expect(result.revision.revisionId).toBe(await digest(input.attempt.challenge));
    expect(result.reference).toMatchObject({
      revisionId: result.revision.revisionId,
      placed: input.attempt.placed,
    });
    expect(result.reference.ticks).toBeGreaterThan(0);
    expect(result.reference.referenceHash).toHaveLength(64);
    expect(JSON.stringify(result.revision)).not.toContain('Private hint');
    expect(JSON.stringify(result.revision)).not.toContain('player-0');
    expect(JSON.stringify(result.revision)).not.toContain('solution-1');
    expect(input).toEqual(before);
  });

  it('rejects mismatched revisions and fabricated client victory fields', async () => {
    const input = publicationFixture();
    await expect(verifyCustomPublication({ ...input, won: true })).rejects.toThrow('Invalid custom publication');
    await expect(
      verifyCustomPublication({ ...input, attempt: { ...input.attempt, won: true } }),
    ).rejects.toThrow('Invalid or unsupported player attempt.');
    await expect(
      verifyCustomPublication({ ...input, attempt: publicationFixture('Different mission').attempt }),
    ).rejects.toThrow('Player attempt belongs to another mission revision.');
  });

  it('rejects trivial and unsolved scenes and respects cancellation', async () => {
    expect(await verifyCustomPublication(publicationFixture('Trivial', 100))).toEqual({ kind: 'trivial' });
    expect(await verifyCustomPublication(publicationFixture('Miss', 270, 800))).toEqual({ kind: 'unsolved' });
    const controller = new AbortController();
    controller.abort();
    await expect(verifyCustomPublication(publicationFixture(), controller.signal)).rejects.toThrow(
      'This operation was aborted',
    );
  });
});
