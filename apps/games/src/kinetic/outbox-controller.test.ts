import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it, vi } from 'vitest';
import { DurableEditController } from './outbox-controller.ts';
import { EditFlight } from './outbox-flight.ts';
import { openOutbox } from './outbox-storage.ts';
import type { EditEnvelope } from '../shared/machine-edit-envelope.ts';

const room = 'a'.repeat(24);
const actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const id = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
const edit = { t: 'put', part: { id: 'ball-1', kind: 'ball', x: 100, y: 100, a: 0 } };
const revision = { rev: 5, editProtocol: 1 };

function callbacks() {
  return {
    send: vi.fn<(command: EditEnvelope) => void>(),
    reconnect: vi.fn<() => void>(),
    notice: vi.fn<(message: string) => void>(),
  };
}

describe('Kinetic durable command controller', () => {
  it('reopens an unacknowledged command and settles only after receipt plus snapshot', async () => {
    const factory = new IDBFactory();
    const first = await openOutbox(factory);
    const link = callbacks();
    const controller = new DurableEditController(new EditFlight(room, actor), first, link.notice);
    await controller.load();
    controller.snapshot(revision, link);
    expect(controller.submit(edit, id)).toBe(true);
    expect(link.send).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(link.send).toHaveBeenCalledTimes(1));
    const command = link.send.mock.calls[0][0];
    expect((await first.read(room, actor))?.command).toEqual(command);
    controller.disconnect();
    first.close();

    const reopened = await openOutbox(factory);
    const resumed = callbacks();
    const recovered = new DurableEditController(new EditFlight(room, actor), reopened, resumed.notice);
    try {
      await recovered.load();
      recovered.snapshot({ ...revision, rev: 6 }, resumed);
      expect(resumed.send).toHaveBeenCalledExactlyOnceWith(command);
      recovered.accept({ t: 'edit-ack', commandId: id, rev: 6 });
      await vi.waitFor(() => expect(recovered.blocked).toBe(false));
      expect(await reopened.read(room, actor)).toBeUndefined();
      expect(resumed.send).toHaveBeenCalledTimes(1);
    } finally {
      recovered.disconnect();
      reopened.close();
    }
  });

  it('retains an acknowledged edit until the matching snapshot arrives', async () => {
    const db = await openOutbox(new IDBFactory());
    const link = callbacks();
    const controller = new DurableEditController(new EditFlight(room, actor), db, link.notice);
    try {
      await controller.load();
      controller.snapshot(revision, link);
      expect(controller.submit(edit, id)).toBe(true);
      await vi.waitFor(() => expect(link.send).toHaveBeenCalledTimes(1));
      controller.accept({ t: 'edit-ack', commandId: id, rev: 6 });
      expect(controller.blocked).toBe(true);
      expect(await db.read(room, actor)).toBeDefined();
      controller.snapshot({ ...revision, rev: 6 }, link);
      await vi.waitFor(() => expect(controller.blocked).toBe(false));
      expect(await db.read(room, actor)).toBeUndefined();
    } finally {
      controller.disconnect();
      db.close();
    }
  });

  it('never transmits an edit when the durable stage fails', async () => {
    const db = await openOutbox(new IDBFactory());
    const link = callbacks();
    const controller = new DurableEditController(new EditFlight(room, actor), db, link.notice);
    await controller.load();
    db.close();
    controller.snapshot(revision, link);
    expect(controller.submit(edit, id)).toBe(true);
    await vi.waitFor(() => expect(link.notice).toHaveBeenCalledTimes(1));
    expect(link.send).not.toHaveBeenCalled();
    expect(controller.blocked).toBe(true);
    controller.disconnect();
  });
});
