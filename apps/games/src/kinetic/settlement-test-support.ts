import { IDBFactory } from 'fake-indexeddb';
import { vi } from 'vitest';
import { DurableEditController } from './outbox-controller.ts';
import { EditFlight } from './outbox-flight.ts';
import { openOutbox } from './outbox-storage.ts';
import type { EditEnvelope } from '../shared/machine-edit-envelope.ts';
import type { EditSettlement } from './outbox-settlement.ts';

export const room = 'a'.repeat(24),
  actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
export const commandId = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
export const edit = {
  t: 'insert-fragment',
  fragment: { parts: [{ id: 'dddddddd-dddd-4ddd-dddd-dddddddddddd', kind: 'ball', x: 200, y: 200, a: 0 }], links: [] },
};
export const revision = { rev: 5, editProtocol: 1, editCapabilities: ['edit-fragments'] };

export async function settlementHarness(listener = vi.fn<EditSettlement>()) {
  const db = await openOutbox(new IDBFactory());
  const link = { send: vi.fn<(command: EditEnvelope) => void>(), reconnect: vi.fn<() => void>() };
  const notice = vi.fn<(message: string) => void>();
  const controller = new DurableEditController(new EditFlight(room, actor), db, notice, undefined, undefined, listener);
  await controller.load();
  controller.snapshot(revision, link);
  return {
    db,
    link,
    notice,
    controller,
    listener,
    close: () => {
      controller.disconnect();
      db.close();
    },
  };
}
