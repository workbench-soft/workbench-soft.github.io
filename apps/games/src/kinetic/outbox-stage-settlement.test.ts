import { describe, expect, it, vi } from 'vitest';
import { EditFlight } from './outbox-flight.ts';
import { actor, commandId, edit, revision, room, settlementHarness } from './settlement-test-support.ts';

describe('Concurrent local edit staging', () => {
  it('declines an unstaged selection action while recovering the other tab’s exact pending edit', async () => {
    const h = await settlementHarness();
    const foreignId = 'eeeeeeee-eeee-4eee-eeee-eeeeeeeeeeee';
    const foreign = new EditFlight(room, actor);
    foreign.revision = revision;
    const pending = foreign.create({ t: 'put', part: { id: 'other-tab', kind: 'ball', x: 0, y: 0, a: 0 } }, foreignId)!;
    try {
      expect(await h.db.stage(pending)).toBe(true);
      expect(h.controller.submit(edit, commandId)).toBe(true);
      await vi.waitFor(() => expect(h.link.send).toHaveBeenCalledExactlyOnceWith(pending.command));
      expect(h.listener).toHaveBeenCalledExactlyOnceWith(edit, false);
      expect((await h.db.read(room, actor))?.command).toEqual(pending.command);
      expect(h.notice).toHaveBeenCalledWith(expect.stringContaining('Another tab'));
      h.controller.accept({ t: 'edit-ack', commandId: foreignId, rev: 6 });
      h.controller.snapshot({ ...revision, rev: 6 }, h.link);
      await vi.waitFor(() => expect(h.controller.blocked).toBe(false));
      expect(h.listener).toHaveBeenLastCalledWith(pending.command.edit, true);
      expect(h.listener).toHaveBeenCalledTimes(2);
      expect(h.link.send).not.toHaveBeenCalledWith(expect.objectContaining({ commandId }));
    } finally {
      h.close();
    }
  });
});
