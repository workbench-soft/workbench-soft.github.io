import { describe, expect, it, vi } from 'vitest';
import { EditFlight } from './outbox-flight.ts';
import { decodePending } from './outbox-record.ts';
import { sendDurable } from './outbox-ui.ts';
import { groupState } from './group-test-support.ts';
import { supportsFragmentEdits } from './revision-sync.ts';
import { previewRetry } from './rejected-retry.ts';
import { rejectedEdit } from './rejected-edit.ts';
import { capabilityNotice, isDurableEdit } from './edit-capability.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
const room = 'a'.repeat(24),
  actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const commandId = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
const part = { id: 'dddddddd-dddd-4ddd-dddd-dddddddddddd', kind: 'ball', x: 200, y: 200, a: 0 };
const revision = { rev: 12, editProtocol: 1, editCapabilities: ['edit-fragments', 'group-actions'] };
const commands = [
  { t: 'insert-fragment', fragment: { parts: [part], links: [] } },
  { t: 'delete-parts', bases: [part] },
];

describe.each(commands)('Durable $t transport', (edit) => {
  it('requires the exact capability even for malformed payloads and never falls back to raw transport', () => {
    const flight = new EditFlight(room, actor),
      s = groupState();
    s.member = undefined;
    for (const value of [edit, { t: edit.t }]) expect(sendDurable(s, value)).toBe(false);
    s.member = { participantId: actor, role: 'editor' };
    for (const unsupported of [
      { rev: 12, editProtocol: 1 },
      { ...revision, editProtocol: 2 },
    ]) {
      flight.revision = unsupported;
      s.revision = unsupported;
      expect(supportsFragmentEdits(unsupported)).toBe(false);
      expect(flight.create(edit, commandId)).toBeUndefined();
      expect(sendDurable(s, edit)).toBe(false);
    }
    expect(supportsFragmentEdits(revision)).toBe(true);
    expect(isDurableEdit(edit)).toBe(true);
    expect(capabilityNotice('edit-fragments')).toContain('Group editing');
  });

  it('replays exactly the original IDs, order and revision after reload and capability loss', () => {
    const flight = new EditFlight(room, actor);
    flight.revision = revision;
    const pending = decodePending(flight.create(edit, commandId))!;
    expect(pending.command.edit).toEqual(edit);
    const resumed = new EditFlight(room, actor);
    resumed.restore(pending);
    resumed.revision = { rev: 18, editProtocol: 1 };
    expect(resumed.status).toBe('hold');
    expect(resumed.replay).toBeUndefined();
    resumed.revision = { ...revision, rev: 18 };
    expect(resumed.replay).toEqual(pending.command);
    expect(resumed.replay?.expectedRev).toBe(12);
    expect(resumed.create(edit, crypto.randomUUID())).toBeUndefined();
    expect(resumed.accept({ t: 'edit-ack', commandId, rev: 13 })).toBe(true);
    resumed.revision = { rev: 18, editProtocol: 1 };
    expect(resumed.status).toBe('saved');
    expect(resumed.replay).toBeUndefined();
  });

  it('never rebases or silently regenerates a rejected group operation', () => {
    const flight = new EditFlight(room, actor);
    flight.revision = revision;
    const pending = flight.create(edit, commandId)!;
    for (const reason of ['conflict', 'invalid', 'id-reused'] as const) {
      const draft = rejectedEdit(pending, { t: 'edit-reject', commandId, rev: 15, reason });
      const result = previewRetry(draft, { parts: [], links: [] }, -1);
      expect(result).not.toHaveProperty('edit');
      expect(result).toMatchObject({
        reason: expect.stringContaining(
          edit.t === 'delete-parts' ? 'select the group and try again' : 'choose the action again',
        ),
      });
      expect(draft.entry.command).toEqual(pending.command);
    }
  });
});
