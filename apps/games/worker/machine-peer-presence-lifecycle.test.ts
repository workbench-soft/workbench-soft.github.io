import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { claim, presenceRoom } from './machine-peer-presence-fixture.ts';
import { PRESENCE_TTL } from '../src/shared/machine-presence.ts';

let now = 1_000_000;
beforeEach(() => {
  now = 1_000_000;
  vi.spyOn(Date, 'now').mockImplementation(() => now);
});
afterEach(() => vi.restoreAllMocks());

describe('room presence lifecycle', () => {
  it('sends live claims to a late joiner and skips expired ones', () => {
    const room = presenceRoom();
    const [a, b] = [room.join(), room.join()];
    room.say(a, claim(['ball']));
    now += 1000;
    room.say(b, claim(['ramp'], 'ramp'));
    now += PRESENCE_TTL - 500;
    const late = room.join();
    expect(room.received(late).map((item) => item.id)).toEqual([room.id(b)]);
    expect(room.received(late)[0]).toMatchObject({ dragging: 'ramp', expiresAt: now + 500 });
  });

  it('removes a claim on leave and when it is cleared', () => {
    const room = presenceRoom();
    const [a, b, c] = [room.join(), room.join(), room.join()];
    room.say(a, claim(['ball']));
    room.say(b, claim(['ramp']));
    now += 200;
    room.say(b, claim([]));
    room.peers.disconnect(a);
    room.sockets.splice(room.sockets.indexOf(a), 1);
    expect(room.received(c, 'leave')).toEqual([{ t: 'leave', id: room.id(a) }]);
    expect(room.received(room.join())).toHaveLength(0);
  });
});
