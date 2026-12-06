import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it, vi } from 'vitest';
import { DurableEditController } from './outbox-controller.ts';
import { EditFlight } from './outbox-flight.ts';
import { openOutbox } from './outbox-storage.ts';
import type { EditEnvelope } from '../shared/machine-edit-envelope.ts';

const room = 'a'.repeat(24),
  actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const commandId = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
const target = 'dddddddd-dddd-4ddd-dddd-dddddddddddd';
const revision = { rev: 12, editProtocol: 1, editCapabilities: ['undo-redo'] };
const callbacks = () => ({ send: vi.fn<(command: EditEnvelope) => void>(), reconnect: vi.fn<() => void>() });

describe('Persisted history command recovery', () => {
  it('holds after reload without capability, then replays the original and waits for its covering state', async () => {
    const factory = new IDBFactory();
    const first = await openOutbox(factory);
    const link = callbacks();
    const controller = new DurableEditController(new EditFlight(room, actor), first, vi.fn<() => void>());
    await controller.load();
    controller.snapshot(revision, link);
    expect(controller.submit({ t: 'history-undo', id: target }, commandId)).toBe(true);
    expect(link.send).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(link.send).toHaveBeenCalledTimes(1));
    const original = structuredClone(link.send.mock.calls[0][0]);
    expect((await first.read(room, actor))?.command).toEqual(original);
    controller.disconnect();
    first.close();

    const db = await openOutbox(factory);
    const resumed = callbacks();
    const recovered = new DurableEditController(new EditFlight(room, actor), db, vi.fn<() => void>());
    try {
      await recovered.load();
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      recovered.snapshot({ rev: 12, editProtocol: 1 }, resumed);
      await vi.advanceTimersByTimeAsync(15000);
      expect(resumed.send).not.toHaveBeenCalled();
      expect(resumed.reconnect).not.toHaveBeenCalled();
      expect(recovered.blocked).toBe(true);
      recovered.snapshot(revision, resumed);
      expect(resumed.send).toHaveBeenCalledExactlyOnceWith(original);
      recovered.accept({ t: 'edit-ack', commandId, rev: 13 });
      expect(recovered.blocked).toBe(true);
      await vi.advanceTimersByTimeAsync(5000);
      expect(resumed.reconnect).toHaveBeenCalledTimes(1);
      expect((await db.read(room, actor))?.command).toEqual(original);
      recovered.disconnect();
      recovered.snapshot({ rev: 13, editProtocol: 1 }, resumed);
      await vi.waitFor(() => expect(recovered.blocked).toBe(false));
      expect(await db.read(room, actor)).toBeUndefined();
      expect(resumed.send).toHaveBeenCalledTimes(1);
    } finally {
      recovered.disconnect();
      vi.useRealTimers();
      db.close();
    }
  });
});
