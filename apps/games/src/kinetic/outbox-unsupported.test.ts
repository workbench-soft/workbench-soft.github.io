import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it, vi } from 'vitest';
import { DurableEditController } from './outbox-controller.ts';
import { EditFlight } from './outbox-flight.ts';
import { openOutbox } from './outbox-storage.ts';
import { actor, entry, ids, link, room } from './outbox-queue-test-support.ts';
import type { SaveStatus } from './save-status.ts';

describe('Unsupported durable edit protocol', () => {
  it('retains the queue and unsupported status until a compatible snapshot arrives', async () => {
    const db = await openOutbox(new IDBFactory());
    await db.stage(entry(0, 5));
    const status = vi.fn<(status: SaveStatus, queued: number) => void>();
    const notice = vi.fn<(message: string) => void>();
    const controller = new DurableEditController(new EditFlight(room, actor), db, notice, status);
    const socket = link();
    try {
      const loading = controller.load();
      controller.snapshot({ rev: 6, editProtocol: 2 }, socket);
      await loading;
      expect(status).toHaveBeenLastCalledWith('unsupported', 1);
      expect(socket.resumes).toEqual([]);
      expect(socket.sent).toEqual([]);
      expect(await db.readQueue(room, actor)).toEqual([entry(0, 5)]);
      controller.snapshot({ rev: 6, editProtocol: 1 }, socket);
      expect(socket.resumes).toEqual([{ pending: [ids[0]], lastRev: 6 }]);
      controller.receipts({
        t: 'receipts',
        v: 1,
        rev: 6,
        horizonRev: 0,
        receipts: [{ commandId: ids[0], status: 'committed', rev: 6 }],
      });
      await vi.waitFor(() => expect(status).toHaveBeenLastCalledWith('saved', 0));
      expect(socket.sent).toEqual([]);
      expect(await db.readQueue(room, actor)).toEqual([]);
    } finally {
      controller.disconnect();
      db.close();
    }
  });
});
