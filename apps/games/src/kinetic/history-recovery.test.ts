import { describe, expect, it, vi } from 'vitest';
import { EditFlight } from './outbox-flight.ts';
import { decodePending } from './outbox-record.ts';
import { sendDurable } from './outbox-ui.ts';
import { groupState } from './group-test-support.ts';
import { supportsHistoryEdits } from './revision-sync.ts';
import { previewRetry } from './rejected-retry.ts';
import { rejectedEdit } from './rejected-edit.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
const room = 'a'.repeat(24),
  actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const commandId = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
const target = 'dddddddd-dddd-4ddd-dddd-dddddddddddd';
const revision = { rev: 12, editProtocol: 1, editCapabilities: ['undo-redo'] };

describe.each(['history-undo', 'history-redo'])('Durable %s compatibility', (t) => {
  it('requires the capability and never falls back to raw transport, including invalid payloads', () => {
    const flight = new EditFlight(room, actor);
    const s = groupState();
    s.member = undefined;
    for (const edit of [{ t, id: target }, { t }]) expect(sendDurable(s, edit)).toBe(false);
    s.member = { participantId: actor, role: 'editor' };
    for (const unsupported of [
      { rev: 12, editProtocol: 1 },
      { ...revision, editProtocol: 2 },
    ]) {
      flight.revision = unsupported;
      s.revision = unsupported;
      expect(supportsHistoryEdits(unsupported)).toBe(false);
      expect(flight.create({ t, id: target }, commandId)).toBeUndefined();
      expect(sendDurable(s, { t, id: target })).toBe(false);
    }
    expect(supportsHistoryEdits(revision)).toBe(true);
  });

  it('retains the exact target and revision through reload, capability loss and receipt settlement', () => {
    const flight = new EditFlight(room, actor);
    flight.revision = revision;
    const pending = decodePending(flight.create({ t, id: target }, commandId))!;
    expect(pending.command.edit).toEqual({ t, id: target });
    const resumed = new EditFlight(room, actor);
    resumed.restore(pending);
    resumed.revision = { rev: 18, editProtocol: 1 };
    expect(resumed.status).toBe('hold');
    expect(resumed.replay).toBeUndefined();
    resumed.revision = { ...revision, rev: 18 };
    expect(resumed.replay).toEqual(pending.command);
    expect(resumed.replay?.expectedRev).toBe(12);
    expect(resumed.create({ t, id: commandId }, target)).toBeUndefined();
    expect(resumed.accept({ t: 'edit-ack', commandId, rev: 13 })).toBe(true);
    resumed.revision = { rev: 18, editProtocol: 1 };
    expect(resumed.status).toBe('saved');
    expect(resumed.replay).toBeUndefined();
  });

  it('never rebases or silently replaces the target of a rejected reversal', () => {
    const flight = new EditFlight(room, actor);
    flight.revision = revision;
    const pending = flight.create({ t, id: target }, commandId)!;
    for (const reason of ['conflict', 'invalid', 'id-reused'] as const) {
      const draft = rejectedEdit(pending, { t: 'edit-reject', commandId, rev: 15, reason });
      const result = previewRetry(draft, { parts: [], links: [] }, -1);
      expect(result).not.toHaveProperty('edit');
      expect(result).toMatchObject({ reason: expect.stringContaining('current history') });
      expect(draft.entry.command).toEqual(pending.command);
    }
  });
});
