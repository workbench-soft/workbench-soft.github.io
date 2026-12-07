import { afterEach, expect, it, vi } from 'vitest';
import { inspectionRoom } from './machine-inspection-fixture.ts';
import { publicationGate } from './machine-run-publication-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';

afterEach(() => vi.useRealTimers());
it.each([false, true])(
  'serializes a private replay request behind a pending Step commit or rollback (failure=%s)',
  async (fail) => {
    vi.useFakeTimers();
    const r = await inspectionRoom(),
      queue = new RoomQueue(),
      write = publicationGate(),
      started = publicationGate();
    r.storage.pending = write.promise;
    r.storage.started = () => started.resolve();
    r.storage.fail = fail;
    const pending = queue
      .run(() => r.step())
      .then(
        () => undefined,
        (error: unknown) => error,
      );
    await started.promise;
    const request = {
      t: 'replay-request',
      v: 1,
      requestId: crypto.randomUUID(),
      expectedRev: r.session.record.rev,
      expectedControlRev: 1,
    };
    const read = queue.run(() => r.inspection.handle(r.session, r.peers, r.viewer, request));
    await Promise.resolve();
    expect(r.sent.some((item) => ['replay-result', 'inspection-error'].includes(item.packet.t as string))).toBe(false);
    write.resolve();
    expect((await pending) instanceof Error).toBe(fail);
    await read;
    const results = r.sent.filter((item) => ['replay-result', 'inspection-error'].includes(item.packet.t as string));
    expect(results).toHaveLength(1);
    expect(results[0].ws).toBe(r.viewer);
    expect(results[0].packet.t).toBe(fail ? 'inspection-error' : 'replay-result');
    const saved = expect.objectContaining({ checkpoint: expect.objectContaining({ tick: 1, controlRev: 1 }) });
    expect(results[0].packet.document).toEqual(fail ? undefined : saved);
    r.session.sim.stop();
  },
);
