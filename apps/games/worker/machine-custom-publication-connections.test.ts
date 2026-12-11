import { describe, expect, it } from 'vitest';
import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';
import { createPlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { part, type ReferenceWire } from '../src/shared/machine-puzzle-builder.ts';
import { verifyCustomPublication } from './machine-custom-publication-verify.ts';
import { publicationFixture } from './machine-custom-publication-fixture.ts';

// The plank catches the ball only while a rigid joint holds it to the mount.
function welded(reveal?: 'solution') {
  const draft = createCustomDraft(
    {
      parts: [part('ball', 'ball', 480, 100), part('plank', 'plank', 480, 300), part('mount', 'rigidMount', 600, 300)],
      links: [{ id: 'w', from: 'mount', to: 'plank', length: 120, type: 'weld' }],
    },
    {
      ...(reveal ? { reveal } : {}),
      title: 'Hold the plank',
      description: 'Fix the plank.',
      hint: '',
      targetId: 'ball',
      lockedIds: ['plank'],
      x: 480,
      y: 270,
    },
  );
  return { draft, challenge: playerChallengeFromDraft(draft) };
}
const mount = part('player-0', 'rigidMount', 600, 300);
const wire: ReferenceWire = ['player-0', 'challenge-1'];

describe('Server publication replays custom mission connections', () => {
  it('verifies an attempt with its connections and keeps them in the reference proof', async () => {
    const { draft, challenge } = welded();
    const attempt = createPlayerAttempt(challenge, [mount], [wire]);
    const result = await verifyCustomPublication({ schemaVersion: 1, draft, attempt });
    if (result.kind !== 'verified') throw Error('Expected a verified revision');
    expect(result.revision.challenge.level.welds).toBe(1);
    expect(result.reference.wires).toEqual([wire]);
  });

  it('reports an attempt without the needed connection as unsolved', async () => {
    const { draft, challenge } = welded();
    const attempt = createPlayerAttempt(challenge, [mount]);
    expect(await verifyCustomPublication({ schemaVersion: 1, draft, attempt })).toEqual({ kind: 'unsolved' });
  });

  it('shares and replays the reference connections in the author solution', async () => {
    const { draft, challenge } = welded('solution');
    expect(challenge.solutionWires).toEqual([['player-0', 'challenge-1']]);
    const attempt = createPlayerAttempt(challenge, [mount], [wire]);
    const result = await verifyCustomPublication({ schemaVersion: 1, draft, attempt });
    expect(result.kind).toBe('verified');
  });

  it('keeps the reference proof of a connection-free attempt unchanged', async () => {
    const result = await verifyCustomPublication(publicationFixture());
    if (result.kind !== 'verified') throw Error('Expected a verified revision');
    expect(Object.keys(result.reference)).toEqual(['schemaVersion', 'revisionId', 'placed', 'ticks', 'referenceHash']);
  });
});
