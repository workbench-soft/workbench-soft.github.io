import { describe, expect, it } from 'vitest';
import { decodePending, outboxKey } from './outbox-record.ts';
import { matchesResult, pendingEdit, recoveryAction } from './outbox-recovery.ts';
import type { EditEnvelope } from '../shared/machine-edit-envelope.ts';

const room = 'a'.repeat(24);
const actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const command: EditEnvelope = {
  t: 'edit-command',
  v: 1,
  commandId: 'cccccccc-cccc-4ccc-cccc-cccccccccccc',
  expectedRev: 5,
  edit: { t: 'put', part: { id: 'ball-1', kind: 'ball', x: 100, y: 100, a: 0 } },
};
const pending = pendingEdit(room, actor, command);

describe('Kinetic durable outbox records', () => {
  it('validates records and isolates public/private rooms and participants', () => {
    expect(decodePending(pending)).toEqual(pending);
    expect(decodePending(undefined)).toBeUndefined();
    expect(outboxKey(room, actor)).not.toBe(outboxKey('p-' + room, actor));
    expect(outboxKey(room, actor)).not.toBe(outboxKey(room, command.commandId));
    expect(() => decodePending({ ...pending, schemaVersion: 2 })).toThrow('Invalid saved command');
    expect(() => decodePending({ ...pending, participantId: 'invalid' })).toThrow('Invalid saved command');
    const invalid = { ...pending, command: { ...command, expectedRev: -1 } };
    expect(() => decodePending(invalid)).toThrow('Invalid saved command');
  });

  it('recovers a lost receipt without rebasing an old command', () => {
    expect(recoveryAction(pending, 5, 1)).toBe('retry-original');
    expect(recoveryAction(pending, 10, 1)).toBe('retry-original');
    expect(recoveryAction(pending, 4, 1)).toBe('hold');
    expect(recoveryAction(pending, 5, 2)).toBe('unsupported');
    expect(pending.command).toEqual(command);
  });

  it('settles only matching command IDs and valid revision acknowledgments', () => {
    const ack = { t: 'edit-ack', commandId: command.commandId, rev: 6 } as const;
    expect(matchesResult(pending, ack)).toBe(true);
    expect(matchesResult(pending, { ...ack, rev: 7 })).toBe(false);
    expect(matchesResult(pending, { ...ack, commandId: actor })).toBe(false);
    const rejection = { t: 'edit-reject', commandId: command.commandId, rev: 10, reason: 'conflict' } as const;
    expect(matchesResult(pending, rejection)).toBe(true);
    expect(matchesResult(pending, { ...rejection, rev: 4 })).toBe(false);
  });
});
