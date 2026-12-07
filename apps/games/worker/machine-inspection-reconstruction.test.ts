import { afterEach, expect, it, vi } from 'vitest';
import { inspectionRoom } from './machine-inspection-fixture.ts';
import { MachineInspection } from './machine-inspection-session.ts';
import { restartRun, runEnvelope } from './machine-run-control-fixture.ts';
import { roomCommand } from './machine-room-command.ts';
import { FRAME_PAYLOAD_BUDGET } from './machine-frame-sender.ts';
import type { Peer } from './machine-peer-access.ts';

afterEach(() => vi.useRealTimers());
it('reconstructs the paused Worker and same socket subscription without a client resubscribe or rate reset', async () => {
  vi.useFakeTimers();
  const r = await inspectionRoom();
  await r.subscribe();
  await r.step();
  await vi.advanceTimersByTimeAsync(250);
  const saved = structuredClone((r.viewer.deserializeAttachment() as Peer).inspection!);
  const recovered = await restartRun(r.storage),
    inspection = new MachineInspection();
  inspection.restore(r.peers);
  const hooks = { ...r.hooks, observed: (force = false) => inspection.capture(recovered, r.peers, force) };
  await roomCommand(recovered, r.peers, r.editor, runEnvelope(recovered), hooks, () => {});
  expect(r.frames(r.viewer)).toHaveLength(2);
  await vi.advanceTimersByTimeAsync(249);
  expect(r.frames(r.viewer)).toHaveLength(2);
  await vi.advanceTimersByTimeAsync(1);
  expect(r.frames(r.viewer)[2]).toMatchObject({ requestId: saved.requestId, runControl: { tick: 2, controlRev: 2 } });
  expect((r.viewer.deserializeAttachment() as Peer).inspection?.next).toBe(saved.next + 250);
  expect((r.viewer.deserializeAttachment() as Peer).member?.role).toBe('viewer');
  inspection.remove(r.viewer);
  recovered.sim.stop();
});
it('persists unsubscribe and its deadline so reconstruction cannot revive a selection or bypass 4 Hz', async () => {
  vi.useFakeTimers();
  const r = await inspectionRoom();
  await r.subscribe();
  await r.subscribe(r.viewer, null);
  const saved = (r.viewer.deserializeAttachment() as Peer).inspection;
  expect(saved).toEqual({ next: Date.now() + 250 });
  const inspection = new MachineInspection();
  inspection.restore(r.peers);
  expect(inspection.frameBudget).toBe(FRAME_PAYLOAD_BUDGET);
  await inspection.handle(r.session, r.peers, r.viewer, {
    t: 'inspect-subscribe',
    v: 1,
    requestId: crypto.randomUUID(),
    partId: 'ball',
  });
  await vi.advanceTimersByTimeAsync(249);
  expect(r.frames(r.viewer)).toHaveLength(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(r.frames(r.viewer)).toHaveLength(2);
  inspection.remove(r.viewer);
});
it('restores only active pruned members, clears invalid metadata and reports then clears a deleted selection', async () => {
  vi.useFakeTimers();
  const r = await inspectionRoom();
  await r.subscribe(r.other);
  const viewer = r.viewer.deserializeAttachment() as Peer,
    editor = r.editor.deserializeAttachment() as Peer;
  r.peers.prune([viewer.member!, editor.member!]);
  r.viewer.serializeAttachment({
    ...viewer,
    inspection: { partId: 'missing', requestId: crypto.randomUUID(), next: 0 },
  });
  r.editor.serializeAttachment({ ...editor, inspection: { partId: 'ball', requestId: 'invalid', next: 0 } });
  const inspection = new MachineInspection();
  inspection.restore(r.peers);
  expect((r.editor.deserializeAttachment() as Peer).inspection).toBeUndefined();
  inspection.capture(r.session, r.peers, true);
  expect(r.frames(r.viewer).at(-1)?.observation).toBeNull();
  expect((r.viewer.deserializeAttachment() as Peer).inspection).toEqual({ next: Date.now() + 250 });
  expect(r.frames(r.other)).toHaveLength(1);
  expect(inspection.frameBudget).toBe(FRAME_PAYLOAD_BUDGET);
});
