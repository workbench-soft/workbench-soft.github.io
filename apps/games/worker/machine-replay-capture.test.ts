import { afterEach, describe, expect, it, vi } from 'vitest';
import { inspectionRoom } from './machine-inspection-fixture.ts';
import { publicationGate } from './machine-run-publication-fixture.ts';
import { captureRoomReplay } from './machine-replay-capture.ts';
import { buildReplayIndex } from '../src/shared/machine-replay-index.ts';
import { physicsEpisodeTrace } from '../src/shared/machine-physics-events.ts';
import { replayFinish } from '../src/shared/machine-replay-fixture.ts';
import type { InspectionCommand } from '../src/shared/machine-inspection-protocol.ts';
import type { MachineRoomSession } from './machine-room-session.ts';

const request = (session: MachineRoomSession): Extract<InspectionCommand, { t: 'replay-request' }> => ({
  t: 'replay-request',
  v: 1,
  requestId: crypto.randomUUID(),
  expectedRev: session.record.rev,
  expectedControlRev: session.controls.revision,
});
afterEach(() => vi.useRealTimers());
describe('read-only authoritative replay capture', () => {
  it('returns a deterministic paused recipe privately without mutating storage, pose, trace or design', async () => {
    const r = await inspectionRoom();
    await r.step();
    const before = structuredClone({
      values: r.storage.values,
      live: r.session.sim.live,
      trace: physicsEpisodeTrace(r.session.sim.live),
      record: r.session.record,
      writes: r.storage.writes,
    });
    await r.inspection.handle(r.session, r.peers, r.viewer, request(r.session));
    const results = r.sent.filter((item) => item.packet.t === 'replay-result');
    expect(results).toHaveLength(1);
    expect(results[0].ws).toBe(r.viewer);
    const replay = results[0].packet.document as Awaited<ReturnType<typeof captureRoomReplay>>;
    const index = await buildReplayIndex(replay);
    expect(index.ticks[index.frames - 1]).toBe(1);
    expect(index.won).toBe(false);
    expect({
      values: r.storage.values,
      live: r.session.sim.live,
      trace: physicsEpisodeTrace(r.session.sim.live),
      record: r.session.record,
      writes: r.storage.writes,
    }).toEqual(before);
    expect(JSON.stringify(replay)).not.toContain('receipts');
    r.session.sim.stop();
  });
  it('rejects empty, stale, running and unavailable sources with errors only to the requesting viewer', async () => {
    vi.useFakeTimers();
    const r = await inspectionRoom();
    await expect(captureRoomReplay(r.session, request(r.session))).rejects.toThrow('Run or Step');
    const stale = request(r.session);
    await r.step();
    await expect(captureRoomReplay(r.session, stale)).rejects.toThrow('changed');
    await r.session.transport({ t: 'play' }, r.hooks);
    await expect(captureRoomReplay(r.session, request(r.session))).rejects.toThrow('Pause');
    r.session.sim.stop();
    r.session.controls.available = false;
    await r.inspection.handle(r.session, r.peers, r.viewer, request(r.session));
    const errors = r.sent.filter((item) => item.packet.t === 'inspection-error');
    expect(errors).toHaveLength(1);
    expect(errors[0].ws).toBe(r.viewer);
  });
  it('does not export an uncommitted winning result and reproduces the exact durable winning tick', async () => {
    const r = await inspectionRoom(replayFinish, 0),
      write = publicationGate(),
      started = publicationGate();
    r.storage.pending = write.promise;
    r.storage.started = () => started.resolve();
    const pending = r.step();
    await started.promise;
    await expect(captureRoomReplay(r.session, request(r.session))).rejects.toThrow('finish saving');
    write.resolve();
    await pending;
    const writes = r.storage.writes,
      revision = r.session.record.rev;
    const replay = await captureRoomReplay(r.session, request(r.session));
    expect(replay.checkpoint).toMatchObject({ tick: 1, phase: 'victory', revision: 6 });
    expect((await buildReplayIndex(replay)).won).toBe(true);
    expect(r.storage.writes).toBe(writes);
    expect(r.session.record.rev).toBe(revision);
    r.session.sim.stop();
  });
});
