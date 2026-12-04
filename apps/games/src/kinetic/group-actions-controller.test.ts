import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it, vi } from 'vitest';
import { DurableEditController } from './outbox-controller.ts';
import { EditFlight } from './outbox-flight.ts';
import { openOutbox } from './outbox-storage.ts';
import { rememberGroupCopies, settleGroupCopies } from './group-action-result.ts';
import { actionState, copyCommand, groupCommandId, groupRoom } from './group-actions-test-support.ts';
import { selectionIds } from './selection-state.ts';
import { planGroupAction } from '../shared/machine-group-actions.ts';
import type { EditEnvelope } from '../shared/machine-edit-envelope.ts';
import type { SettledEdit } from './outbox-operations.ts';

describe('Durable copy acknowledgement and authoritative snapshot ordering', () => {
  it.each(['receipt-first', 'snapshot-first'])('settles and selects exactly once with %s', async (order) => {
    const s = actionState();
    const db = await openOutbox(new IDBFactory());
    const link = { send: vi.fn<(value: EditEnvelope) => void>(), reconnect: vi.fn<() => void>() };
    const settle = vi.fn<SettledEdit>((entry, receipt) => {
      settleGroupCopies(s, entry, receipt);
    });
    const controller = new DurableEditController(
      new EditFlight(groupRoom, s.member!.participantId),
      db,
      vi.fn<(message: string) => void>(),
      undefined,
      settle,
    );
    const ack = { t: 'edit-ack' as const, commandId: groupCommandId, rev: 6 };
    const snapshot = () => {
      s.design = planGroupAction(s.design, -1, copyCommand()).design!;
      s.revision!.rev = 6;
      controller.snapshot(s.revision, link);
    };
    try {
      await controller.load();
      controller.snapshot(s.revision, link);
      expect(controller.submit(copyCommand(), groupCommandId)).toBe(true);
      rememberGroupCopies(s, copyCommand());
      await vi.waitFor(() => expect(link.send).toHaveBeenCalledOnce());
      if (order === 'receipt-first') controller.accept(ack);
      else snapshot();
      expect(settle).not.toHaveBeenCalled();
      expect(selectionIds(s)).toEqual(['a', 'b']);
      if (order === 'receipt-first') snapshot();
      else controller.accept(ack);
      await vi.waitFor(() => expect(controller.blocked).toBe(false));
      expect(settle).toHaveBeenCalledOnce();
      expect(selectionIds(s)).toEqual(['copy-a', 'copy-b']);
      expect(await db.read(groupRoom, s.member!.participantId)).toBeUndefined();
      controller.accept(ack);
      expect(settle).toHaveBeenCalledOnce();
    } finally {
      controller.disconnect();
      db.close();
    }
  });

  it('does not select copies when durable staging fails', async () => {
    const s = actionState();
    const db = await openOutbox(new IDBFactory());
    const notice = vi.fn<(message: string) => void>();
    const settle = vi.fn<SettledEdit>();
    const link = { send: vi.fn<(value: EditEnvelope) => void>(), reconnect: vi.fn<() => void>() };
    const controller = new DurableEditController(
      new EditFlight(groupRoom, s.member!.participantId),
      db,
      notice,
      undefined,
      settle,
    );
    await controller.load();
    db.close();
    controller.snapshot(s.revision, link);
    expect(controller.submit(copyCommand(), groupCommandId)).toBe(true);
    rememberGroupCopies(s, copyCommand());
    await vi.waitFor(() => expect(notice).toHaveBeenCalledOnce());
    expect(settle).not.toHaveBeenCalled();
    expect(link.send).not.toHaveBeenCalled();
    expect(selectionIds(s)).toEqual(['a', 'b']);
    controller.disconnect();
  });
});
