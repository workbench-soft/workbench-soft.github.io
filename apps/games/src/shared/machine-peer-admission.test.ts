import { describe, expect, it } from 'vitest';
import { peerAdmission } from '../../worker/machine-peer-admission.ts';
import type { Participant } from '../../worker/machine-member-capability.ts';
import type { Peer } from '../../worker/machine-peer-access.ts';

const member = (n: number): Participant => ({
  participantId: '00000000-0000-4000-8000-' + String(n).padStart(12, '0'),
  role: 'editor',
});
const socket = (person?: Participant, readyState = 1) =>
  ({ readyState, deserializeAttachment: () => ({ id: 'socket', last: 0, cursor: 0, member: person } satisfies Peer) }) as unknown as WebSocket;

describe('Kinetic participant and socket admission', () => {
  it('admits twelve distinct participants and rejects the thirteenth', () => {
    const active = Array.from({ length: 12 }, (_, i) => socket(member(i + 1)));
    expect(peerAdmission(active, member(12))).toBe('socket-limit');
    expect(peerAdmission(active, member(13))).toBe('participant-limit');
  });

  it('allows two tabs for one stable participant but rejects a third', () => {
    const active = [socket(member(1)), socket(member(1))];
    expect(peerAdmission(active, member(1))).toBe('member-socket-limit');
    expect(peerAdmission([active[0]], member(1))).toBeUndefined();
  });

  it('keeps the room socket ceiling separate from participant count', () => {
    const active = Array.from({ length: 6 }, (_, i) => [socket(member(i + 1)), socket(member(i + 1))]).flat();
    expect(peerAdmission(active, member(7))).toBe('socket-limit');
  });

  it('counts anonymous native sockets individually and ignores closed sockets', () => {
    const active = Array.from({ length: 11 }, () => socket());
    expect(peerAdmission(active)).toBeUndefined();
    expect(peerAdmission([...active, socket()])).toBe('participant-limit');
    expect(peerAdmission([...active, socket(undefined, 3)])).toBeUndefined();
  });
});
