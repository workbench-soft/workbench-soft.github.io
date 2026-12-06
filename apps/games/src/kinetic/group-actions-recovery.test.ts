import { describe, expect, it, vi } from 'vitest';
import { EditFlight } from './outbox-flight.ts';
import { decodePending } from './outbox-record.ts';
import { previewRetry } from './rejected-retry.ts';
import { rejectedEdit } from './rejected-edit.ts';
import { sendDurable } from './outbox-ui.ts';
import { supportsGroupActions } from './revision-sync.ts';
import { actionState, copyCommand, groupCommandId, groupRoom } from './group-actions-test-support.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
const operations = [copyCommand(), { t: 'delete-parts' as const, bases: copyCommand().bases }];

describe('Durable group Duplicate/Delete compatibility', () => {
  it.each(operations)('holds and replays the original $t envelope without rewriting its revision', (edit) => {
    const s = actionState();
    const flight = new EditFlight(groupRoom, s.member!.participantId);
    flight.revision = { rev: 5, editProtocol: 1, editCapabilities: ['translate-parts'] };
    expect(flight.create(edit, groupCommandId)).toBeUndefined();
    flight.revision = s.revision;
    expect(supportsGroupActions(s.revision)).toBe(true);
    const pending = decodePending(flight.create(edit, groupCommandId))!;
    expect(pending.command.edit).toEqual(edit);
    const recovered = new EditFlight(groupRoom, s.member!.participantId);
    recovered.restore(pending);
    recovered.revision = { rev: 8, editProtocol: 1 };
    expect(recovered.status).toBe('hold');
    expect(recovered.replay).toBeUndefined();
    recovered.revision = { ...s.revision!, rev: 8 };
    expect(recovered.replay).toEqual(pending.command);
    expect(recovered.replay?.expectedRev).toBe(5);
    const receipt = { t: 'edit-reject' as const, commandId: groupCommandId, rev: 8, reason: 'conflict' as const };
    expect(recovered.accept(receipt)).toBe(true);
    const retry = previewRetry(rejectedEdit(pending, receipt), s.design, -1);
    expect(retry).toEqual({
      reason: 'The group action was retained. Review the current parts, then select the group and try again.',
    });
    expect(recovered.replay).toBeUndefined();
  });

  it.each(operations)('never falls back to legacy transport for $t, including malformed payloads', (edit) => {
    const s = actionState();
    s.member = undefined;
    expect(sendDurable(s, edit)).toBe(false);
    expect(sendDurable(s, { t: edit.t })).toBe(false);
    s.member = actionState().member;
    s.revision = { rev: 5, editProtocol: 1, editCapabilities: ['translate-parts'] };
    expect(sendDurable(s, edit)).toBe(false);
    expect(supportsGroupActions(s.revision)).toBe(false);
  });
});
