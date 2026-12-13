import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it, vi } from 'vitest';
import { DurableEditController } from './outbox-controller.ts';
import { EditFlight } from './outbox-flight.ts';
import { openOutbox } from './outbox-storage.ts';
import { actor, ids, link, put, room } from './outbox-queue-test-support.ts';
import type { SaveStatus } from './save-status.ts';

const revision = (rev: number) => ({ rev, editProtocol: 1 });

async function harness(factory = new IDBFactory()) {
  const db = await openOutbox(factory);
  const statuses: [SaveStatus, number][] = [];
  const notice = vi.fn<(message: string) => void>();
  const controller = new DurableEditController(new EditFlight(room, actor), db, notice, (status, queued) =>
    statuses.push([status, queued]),
  );
  await controller.load();
  const socket = link();
  controller.snapshot(revision(5), socket);
  return { db, controller, socket, statuses, notice, factory };
}

describe('Kinetic queued design commands (PRG-S04)', () => {
  it('queues behind the command in flight and sends strictly one at a time, in order', async () => {
    const h = await harness();
    expect(h.controller.submit(put(0), ids[0])).toBe(true);
    await vi.waitFor(() => expect(h.socket.sent).toHaveLength(1));
    expect(h.controller.submit(put(1), ids[1])).toBe(true);
    await vi.waitFor(() => expect(h.controller.accepting).toBe(true));
    expect(h.controller.submit(put(2), ids[2])).toBe(true);
    await vi.waitFor(() => expect(h.statuses.at(-1)).toEqual(['saving', 3]));
    expect(h.socket.sent.map((c) => c.commandId)).toEqual([ids[0]]);
    h.controller.accept({ t: 'edit-ack', commandId: ids[0], rev: 6 });
    h.controller.snapshot(revision(6), h.socket);
    await vi.waitFor(() => expect(h.socket.sent).toHaveLength(2));
    expect(h.socket.sent[1]).toMatchObject({ commandId: ids[1], expectedRev: 6 });
    h.controller.disconnect();
    h.db.close();

    const reopened = await harness(h.factory);
    try {
      expect((await reopened.db.readQueue(room, actor)).map((e) => e.command.commandId)).toEqual([ids[1], ids[2]]);
      expect(reopened.socket.sent.map((c) => c.commandId)).toEqual([]);
      expect(reopened.socket.resumes).toEqual([{ pending: [ids[1], ids[2]], lastRev: 5 }]);
    } finally {
      reopened.controller.disconnect();
      reopened.db.close();
    }
  });

  it('makes a conflicted command and its dependants drafts without replaying them', async () => {
    const h = await harness();
    try {
      h.controller.submit(put(0), ids[0]);
      await vi.waitFor(() => expect(h.socket.sent).toHaveLength(1));
      h.controller.submit(put(1), ids[1]);
      await vi.waitFor(() => expect(h.controller.accepting).toBe(true));
      h.controller.accept({ t: 'edit-reject', commandId: ids[0], rev: 7, reason: 'conflict' });
      h.controller.snapshot(revision(7), h.socket);
      await vi.waitFor(() => expect(h.controller.blocked).toBe(false));
      const drafts = await h.db.readRejected(room, actor);
      expect(drafts.map((d) => [d.entry.command.commandId, d.cause])).toEqual([
        [ids[0], undefined],
        [ids[1], 'dependent'],
      ]);
      expect(h.socket.sent).toHaveLength(1);
      expect(h.statuses.at(-1)).toEqual(['conflict', 0]);
    } finally {
      h.controller.disconnect();
      h.db.close();
    }
  });
});
