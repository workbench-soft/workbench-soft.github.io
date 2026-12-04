import { describe, expect, it, vi } from 'vitest';
import { actor, commandId, edit, revision, room, settlementHarness } from './settlement-test-support.ts';

describe('Authoritative durable edit settlement', () => {
  it('confirms once only after ACK, covering state and successful durable removal', async () => {
    const h = await settlementHarness();
    try {
      expect(h.controller.submit(edit, commandId)).toBe(true);
      await vi.waitFor(() => expect(h.link.send).toHaveBeenCalledTimes(1));
      h.controller.accept({ t: 'edit-ack', commandId, rev: 6 });
      expect(h.listener).not.toHaveBeenCalled();
      expect(await h.db.read(room, actor)).toBeDefined();
      h.controller.snapshot({ ...revision, rev: 6 }, h.link);
      await vi.waitFor(() => expect(h.listener).toHaveBeenCalledExactlyOnceWith(edit, true));
      expect(await h.db.read(room, actor)).toBeUndefined();
      expect(h.controller.blocked).toBe(false);
      h.controller.accept({ t: 'edit-ack', commandId, rev: 6 });
      h.controller.snapshot({ ...revision, rev: 7 }, h.link);
      expect(h.listener).toHaveBeenCalledTimes(1);
    } finally {
      h.close();
    }
  });

  it('rejects without success selection only after retaining the original command', async () => {
    const h = await settlementHarness();
    try {
      h.controller.submit(edit, commandId);
      await vi.waitFor(() => expect(h.link.send).toHaveBeenCalledTimes(1));
      h.controller.accept({ t: 'edit-reject', commandId, rev: 7, reason: 'conflict' });
      expect(h.listener).not.toHaveBeenCalled();
      h.controller.snapshot({ ...revision, rev: 7 }, h.link);
      await vi.waitFor(() => expect(h.listener).toHaveBeenCalledExactlyOnceWith(edit, false));
      expect(await h.db.read(room, actor)).toBeUndefined();
      expect((await h.db.readRejected(room, actor))[0]?.entry.command.edit).toEqual(edit);
      expect(h.controller.blocked).toBe(false);
    } finally {
      h.close();
    }
  });

  it('does not announce success when durable settlement fails', async () => {
    const h = await settlementHarness();
    try {
      h.controller.submit(edit, commandId);
      await vi.waitFor(() => expect(h.link.send).toHaveBeenCalledTimes(1));
      vi.spyOn(h.db, 'settle').mockRejectedValue(new Error('Storage unavailable'));
      h.controller.accept({ t: 'edit-ack', commandId, rev: 6 });
      h.controller.snapshot({ ...revision, rev: 6 }, h.link);
      await vi.waitFor(() => expect(h.notice).toHaveBeenCalledWith(expect.stringContaining('Local edit storage')));
      expect(h.listener).not.toHaveBeenCalled();
      expect(h.controller.blocked).toBe(true);
      expect(await h.db.read(room, actor)).toBeDefined();
    } finally {
      h.close();
    }
  });

  it('keeps a committed edit saved even when a presentation listener throws', async () => {
    const h = await settlementHarness(
      vi.fn(() => {
        throw new Error('View detached');
      }),
    );
    try {
      h.controller.submit(edit, commandId);
      await vi.waitFor(() => expect(h.link.send).toHaveBeenCalledTimes(1));
      h.controller.accept({ t: 'edit-ack', commandId, rev: 6 });
      h.controller.snapshot({ ...revision, rev: 6 }, h.link);
      await vi.waitFor(() => expect(h.controller.blocked).toBe(false));
      expect(h.listener).toHaveBeenCalledExactlyOnceWith(edit, true);
      expect(h.notice).not.toHaveBeenCalled();
      expect(await h.db.read(room, actor)).toBeUndefined();
    } finally {
      h.close();
    }
  });
});
