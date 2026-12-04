import { describe, expect, it, vi } from 'vitest';
import { EditFlight } from './outbox-flight.ts';
import { decodePending } from './outbox-record.ts';
import { recoveryAction } from './outbox-recovery.ts';
import { acceptRevision, supportsGroupEdits } from './revision-sync.ts';
import { sendDurable } from './outbox-ui.ts';
import { groupState } from './group-test-support.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
const room = 'a'.repeat(24),
  actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const id = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
const revision = { rev: 5, editProtocol: 1, editCapabilities: ['translate-parts'] };
const edit = () => ({ t: 'translate-parts', bases: groupState().design.parts.slice(0, 2), dx: 10, dy: -1 });

describe('Durable group command compatibility and recovery', () => {
  it('requires the explicit capability for new commands and never downgrades to raw transport', () => {
    const flight = new EditFlight(room, actor);
    flight.revision = { rev: 5, editProtocol: 1 };
    expect(flight.create(edit(), id)).toBeUndefined();
    const s = groupState();
    s.member = undefined;
    expect(sendDurable(s, edit())).toBe(false);
    s.member = { participantId: actor, role: 'editor' };
    s.revision = { rev: 5, editProtocol: 1 };
    expect(sendDurable(s, edit())).toBe(false);
  });

  it('retains the exact original envelope across restart and capability loss', () => {
    const flight = new EditFlight(room, actor);
    flight.revision = revision;
    const pending = decodePending(flight.create(edit(), id))!;
    const resumed = new EditFlight(room, actor);
    resumed.restore(pending);
    resumed.revision = { rev: 9, editProtocol: 1 };
    expect(resumed.status).toBe('hold');
    expect(resumed.replay).toBeUndefined();
    expect(resumed.pending).toEqual(pending);
    expect(recoveryAction(pending, 9, 1)).toBe('unsupported');
    resumed.revision = { ...revision, rev: 9 };
    expect(resumed.replay).toEqual(pending.command);
    expect(resumed.replay?.expectedRev).toBe(5);
    expect(resumed.accept({ t: 'edit-ack', commandId: id, rev: 6 })).toBe(true);
    expect(resumed.status).toBe('saved');
    expect(resumed.replay).toBeUndefined();
  });

  it('accepts capability additions/removal at the same revision and rejects malformed metadata', () => {
    expect(acceptRevision(undefined, revision)).toEqual({ kind: 'accept', revision });
    expect(supportsGroupEdits(revision)).toBe(true);
    const older = { rev: 5, editProtocol: 1 };
    expect(acceptRevision(revision, older)).toEqual({ kind: 'accept', revision: older });
    expect(supportsGroupEdits(older)).toBe(false);
    for (const editCapabilities of ['translate-parts', [1], null])
      expect(acceptRevision(revision, { ...revision, editCapabilities })).toEqual({
        kind: 'ignore',
        reason: 'invalid',
      });
  });
});
