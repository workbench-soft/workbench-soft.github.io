import { describe, expect, it } from 'vitest';
import { roomFor, validRoom } from './room-resume.ts';

const room = 'a'.repeat(24);
const recent = 'b'.repeat(24);
const fresh = 'c'.repeat(24);
const create = () => fresh;
const url = (query = '') => new URL('https://example.test/games/kinetic/' + query);

describe('Kinetic room resume', () => {
  it('resumes the last room on a plain launch', () => {
    expect(roomFor(url(), recent, create)).toBe(recent);
  });

  it('honors an explicit invite even with a remembered room', () => {
    expect(roomFor(url('?room=' + room), recent, create)).toBe(room);
  });

  it('creates a separate room on explicit new workshop', () => {
    expect(roomFor(url('?new=1'), recent, create)).toBe(fresh);
  });

  it('does not load invalid saved IDs or silently redirect invalid invites to another room', () => {
    expect(roomFor(url(), 'invalid', create)).toBe(fresh);
    expect(roomFor(url('?room=invalid'), recent, create)).toBe(fresh);
    expect(validRoom(null)).toBe(false);
  });
});
