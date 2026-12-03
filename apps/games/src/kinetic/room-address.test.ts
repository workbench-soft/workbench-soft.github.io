import { describe, expect, it } from 'vitest';
import { inviteFrom, privateRoom, roomEndpoint, roomLink } from './room-address.ts';
import { roomFor } from './room-resume.ts';

const room = 'a'.repeat(24);
const privateId = 'p-' + room;
const token = 'b'.repeat(64);
const url = new URL('https://games.example.test/games/kinetic/?new=1#old');

describe('Kinetic private room links', () => {
  it('keeps public and private room addresses separate', () => {
    expect(privateRoom(room)).toBe(false);
    expect(roomEndpoint(room)).toBe('/games/ws/machine/' + room);
    expect(roomEndpoint(privateId)).toBe('/games/ws/machine-private/' + room);
  });

  it('preserves private room identifiers across reopen', () => {
    expect(roomFor(new URL(url.origin), privateId, () => room)).toBe(privateId);
    expect(roomFor(roomLink(url, privateId), room, () => room)).toBe(privateId);
  });

  it('keeps invite credentials in fragments, not request URLs or public rooms', () => {
    const link = roomLink(url, privateId, token);
    expect(link.searchParams.get('room')).toBe(privateId);
    expect(link.search).not.toContain(token);
    expect(link.searchParams.has('new')).toBe(false);
    expect(inviteFrom(link, privateId)).toBe(token);
    expect(inviteFrom(link, room)).toBeUndefined();
    expect(roomLink(link, room).hash).toBe('');
    expect(inviteFrom(new URL(link.origin + '#invite=invalid'), privateId)).toBeUndefined();
  });
});
