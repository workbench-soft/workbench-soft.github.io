import { expect, it } from 'vitest';
import { publicationRoom } from './machine-run-publication-fixture.ts';
import { RUN_PEER } from './machine-run-control-fixture.ts';

it('rejects a viewer transport command at the admitted socket boundary', async () => {
  const { session, peers, socket } = await publicationRoom();
  const viewer = socket();
  peers.accept(viewer, { participantId: RUN_PEER, role: 'viewer' });
  const reset = {
    t: 'transport-command',
    v: 1,
    commandId: crypto.randomUUID(),
    expectedRev: session.record.rev,
    expectedControlRev: session.controls.revision,
    op: { t: 'reset' },
  };
  expect(peers.parse(viewer, JSON.stringify(reset))).toBeUndefined();
});
