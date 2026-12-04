import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it, vi } from 'vitest';
import { DurableEditController } from './outbox-controller.ts';
import { EditFlight } from './outbox-flight.ts';
import { openOutbox } from './outbox-storage.ts';
import type { EditEnvelope } from '../shared/machine-edit-envelope.ts';
import { groupState } from './group-test-support.ts';

const room = 'a'.repeat(24),
  actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const id = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
const revision = { rev: 5, editProtocol: 1, editCapabilities: ['translate-parts'] };

describe('Group controller capability transitions', () => {
  it('holds durable group edits without reconnect loops, then recovers the original receipt', async () => {
    const db = await openOutbox(new IDBFactory());
    const link = { send: vi.fn<(command: EditEnvelope) => void>(), reconnect: vi.fn<() => void>() };
    const controller = new DurableEditController(new EditFlight(room, actor), db, vi.fn<() => void>());
    try {
      await controller.load();
      controller.snapshot(revision, link);
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      expect(
        controller.submit({ t: 'translate-parts', bases: groupState().design.parts.slice(0, 2), dx: 10, dy: 20 }, id),
      ).toBe(true);
      await vi.waitFor(() => expect(link.send).toHaveBeenCalledTimes(1));
      const original = link.send.mock.calls[0][0];
      controller.snapshot({ rev: 6, editProtocol: 1 }, link);
      await vi.advanceTimersByTimeAsync(15000);
      expect(link.reconnect).not.toHaveBeenCalled();
      expect(link.send).toHaveBeenCalledTimes(1);
      expect((await db.read(room, actor))?.command).toEqual(original);
      expect(controller.blocked).toBe(true);
      controller.snapshot({ ...revision, rev: 6 }, link);
      expect(link.send).toHaveBeenCalledTimes(2);
      expect(link.send.mock.calls[1][0]).toEqual(original);
      controller.accept({ t: 'edit-ack', commandId: id, rev: 6 });
      await vi.waitFor(() => expect(controller.blocked).toBe(false));
      expect(await db.read(room, actor)).toBeUndefined();
      await vi.advanceTimersByTimeAsync(15000);
      expect(link.reconnect).not.toHaveBeenCalled();
    } finally {
      controller.disconnect();
      vi.useRealTimers();
      db.close();
    }
  });
});
