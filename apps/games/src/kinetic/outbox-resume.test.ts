import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it, vi } from 'vitest';
import { DurableEditController } from './outbox-controller.ts';
import { EditFlight } from './outbox-flight.ts';
import { openOutbox } from './outbox-storage.ts';
import { actor, entry, ids, link, room } from './outbox-queue-test-support.ts';
import { RESUME_WAIT } from './outbox-resume.ts';
import type { ResumeReceipts } from '../shared/machine-resume.ts';

const answer = (receipts: ResumeReceipts['receipts'], horizonRev = 0, rev = 9): ResumeReceipts => ({
  t: 'receipts',
  v: 1,
  rev,
  receipts,
  horizonRev,
});

async function reconnected(snapshotBeforeLoad = false) {
  const db = await openOutbox(new IDBFactory());
  await db.stage(entry(0, 5));
  await db.stage(entry(1, 6), [ids[0]]);
  const notice = vi.fn<(message: string) => void>();
  const controller = new DurableEditController(new EditFlight(room, actor), db, notice);
  const loading = controller.load();
  const socket = link();
  if (!snapshotBeforeLoad) await loading;
  controller.snapshot({ rev: 9, editProtocol: 1 }, socket);
  await loading;
  const close = () => (controller.disconnect(), db.close());
  return { db, controller, socket, notice, close };
}

describe('Kinetic resume handshake on the client (PRG-S02)', () => {
  it.each([false, true])('settles the receipt before replay (early snapshot: %s)', async (early) => {
    const h = await reconnected(early);
    try {
      expect(h.socket.resumes).toEqual([{ pending: [ids[0], ids[1]], lastRev: 9 }]);
      h.controller.receipts(answer([{ commandId: crypto.randomUUID(), status: 'unknown' }]));
      expect(h.socket.sent).toEqual([]);
      h.controller.receipts(answer([{ commandId: ids[0], rev: 6, status: 'committed' }]));
      await vi.waitFor(() => expect(h.socket.sent.map((c) => c.commandId)).toEqual([ids[1]]));
      expect(await h.db.read(room, actor)).toMatchObject({ command: { commandId: ids[1] } });
    } finally {
      h.close();
    }
  });

  it('sends an unknown command again when the journal still covers it', async () => {
    const h = await reconnected();
    try {
      h.controller.receipts(answer([{ commandId: ids[0], status: 'unknown' }], 5));
      expect(h.socket.sent).toEqual([entry(0, 5).command]);
    } finally {
      h.close();
    }
  });

  it('keeps an unknown command past the horizon as a draft instead of replaying it', async () => {
    const h = await reconnected();
    try {
      h.controller.receipts(answer([{ commandId: ids[0], status: 'unknown' }], 6));
      await vi.waitFor(() => expect(h.controller.blocked).toBe(false));
      expect(h.socket.sent).toEqual([]);
      const drafts = await h.db.readRejected(room, actor);
      expect(drafts.map((d) => [d.entry.command.commandId, d.cause])).toEqual([
        [ids[0], 'ambiguous'],
        [ids[1], 'dependent'],
      ]);
      expect(h.notice).toHaveBeenCalledWith(expect.stringContaining('draft'));
    } finally {
      h.close();
    }
  });

  it('falls back to the exact replay when an older Worker never answers', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const h = await reconnected();
    try {
      expect(h.socket.sent).toEqual([]);
      await vi.advanceTimersByTimeAsync(RESUME_WAIT);
      expect(h.socket.sent).toEqual([entry(0, 5).command]);
    } finally {
      h.close();
      vi.useRealTimers();
    }
  });
});
