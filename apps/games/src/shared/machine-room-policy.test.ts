import { describe, expect, it } from 'vitest';
import { defaultPolicy, isRoomPolicy, keepRound, parsePolicyCommand, readPolicy } from './machine-room-policy.ts';

const command = {
  t: 'room-policy',
  v: 1,
  commandId: '00000000-0000-4000-8000-000000000001',
  expectedPolicyRev: 0,
  patch: { run: 'owner' },
};

describe('Room policy commands', () => {
  it('copies only the known fields', () => {
    expect(parsePolicyCommand({ ...command, role: 'owner', extra: 1 })).toEqual(command);
  });

  it.each([
    ['no object', null],
    ['a list', [command]],
    ['another type', { ...command, t: 'edit' }],
    ['another version', { ...command, v: 2 }],
    ['a bad command ID', { ...command, commandId: 'x' }],
    ['a negative revision', { ...command, expectedPolicyRev: -1 }],
    ['a fractional revision', { ...command, expectedPolicyRev: 0.5 }],
    ['no patch', { ...command, patch: undefined }],
    ['a list as the patch', { ...command, patch: ['run'] }],
    ['an empty patch', { ...command, patch: {} }],
    ['an unknown area', { ...command, patch: { run: 'owner', owner: 'editors' } }],
    ['an unknown scope', { ...command, patch: { run: 'everyone' } }],
  ])('refuses %s', (_name, value) => {
    expect(parsePolicyCommand(value)).toBeUndefined();
  });
});

describe('Room policy as a client reads it', () => {
  it('falls back to the default for anything malformed', () => {
    const owned = { ...defaultPolicy(), run: 'owner' as const };
    expect(readPolicy(owned)).toBe(owned);
    for (const value of [undefined, [], { ...owned, rev: -1 }, { ...owned, mode: 'A' }, { ...owned, reset: 'all' }]) {
      expect(isRoomPolicy(value)).toBe(false);
      expect(readPolicy(value)).toEqual(defaultPolicy());
    }
  });

  it('keeps the round and turn of a command, and adds none', () => {
    const parsed = { t: 'edit' };
    expect(keepRound({ roundId: 'r', turnId: 4, other: 1 }, parsed)).toEqual({ t: 'edit', roundId: 'r', turnId: 4 });
    expect(keepRound({}, parsed)).toEqual(parsed);
    expect(keepRound({ roundId: 'r' }, undefined)).toBeUndefined();
  });
});
