import { expect, it, vi } from 'vitest';
import { publicationRoom } from './machine-run-publication-fixture.ts';
import { restartRun, RUN_ACTOR, runDesign } from './machine-run-control-fixture.ts';
import { reconcileRecoveredPeers } from './machine-room-rehydrate.ts';
import { MAX_UNACKED_FRAMES } from './machine-frame-window.ts';
import type { Peer } from './machine-peer-access.ts';

it('requires fresh admission when the stored role changed during migration', async () => {
  const { storage, peers, existing, sendState } = await publicationRoom(runDesign, -1);
  sendState();
  const close = vi.spyOn(existing, 'close');
  const restored = await restartRun(storage);
  const peer = existing.deserializeAttachment() as Peer;
  const role = peer.member?.role === 'viewer' ? 'editor' : 'viewer';
  const participantId = peer.member?.participantId ?? RUN_ACTOR;
  expect(reconcileRecoveredPeers(restored, peers, [{ participantId, role }])).toBe(1);
  expect(close).toHaveBeenCalledWith(1012, expect.any(String));
});

it('reconnects a socket whose frame credits were exhausted before migration', async () => {
  const { storage, peers, existing, sendState } = await publicationRoom(runDesign, -1);
  sendState();
  const peer = existing.deserializeAttachment() as Peer;
  existing.serializeAttachment({ ...peer, frameWindow: { sent: MAX_UNACKED_FRAMES, acknowledged: 0 } });
  expect(reconcileRecoveredPeers(await restartRun(storage), peers)).toBe(1);
  expect(peers.sockets()).toHaveLength(0);
});
