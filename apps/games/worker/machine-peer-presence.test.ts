import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { claim, presenceRoom } from './machine-peer-presence-fixture.ts';
import { PRESENCE_TTL } from '../src/shared/machine-presence.ts';

let now = 1_000_000;
const seat = (ws: WebSocket) => (ws.deserializeAttachment() as { seat: number }).seat;
beforeEach(() => {
  now = 1_000_000;
  vi.spyOn(Date, 'now').mockImplementation(() => now);
});
afterEach(() => vi.restoreAllMocks());

describe('room presence relay', () => {
  it('broadcasts a claim to the others with a seat, code and expiry, and writes no storage', () => {
    const room = presenceRoom();
    const [a, b, c] = [room.join(), room.join(), room.join('viewer')];
    expect(room.say(a, claim(['ball', 'ramp'], 'ball'))).toBeUndefined();
    const [seen] = room.received(b);
    expect(seen).toMatchObject({
      id: room.id(a),
      label: 1,
      colorIndex: 0,
      selected: ['ball', 'ramp'],
      dragging: 'ball',
    });
    expect(seen).toMatchObject({
      expiresAt: now + PRESENCE_TTL,
      ttl: PRESENCE_TTL,
      code: expect.stringMatching(/^[A-Z]{2}$/),
    });
    expect(room.received(c)).toHaveLength(1);
    expect(room.received(a)).toHaveLength(0);
    expect(room.storage.put).not.toHaveBeenCalled();
    expect(room.storage.delete).not.toHaveBeenCalled();
    expect(room.storage.transaction).not.toHaveBeenCalled();
  });

  it('gives each participant one stable seat in join order', () => {
    const room = presenceRoom();
    const shared = crypto.randomUUID();
    const [a, b, again] = [room.join('editor', shared), room.join(), room.join('editor', shared)];
    expect([seat(a), seat(b), seat(again)]).toEqual([1, 2, 1]);
  });

  it('drops claims sent faster than every 150 ms, even invalid ones', () => {
    const room = presenceRoom();
    const [a, b] = [room.join(), room.join()];
    room.say(a, claim(['ball']));
    now += 100;
    room.say(a, claim(['ramp']));
    now += 100;
    room.say(a, '{"t":"presence","v":1}');
    now += 100;
    room.say(a, claim(['late']));
    now += 50;
    room.say(a, claim(['gear']));
    expect(room.received(b).map((item) => item.selected)).toEqual([['ball'], ['gear']]);
  });

  it('rejects oversized lists, bad ids, wrong versions and large frames', () => {
    const room = presenceRoom();
    const [a, b] = [room.join(), room.join()];
    const many = Array.from({ length: 17 }, (_, index) => 'p' + index);
    for (const value of [
      claim(many),
      claim(['bad id']),
      claim(['ball'], '<x>'),
      { ...claim(['ball']), v: 2 },
      { ...claim(['ball']), pad: 'x'.repeat(5000) },
    ]) {
      room.say(a, value);
      now += 200;
    }
    expect(room.received(b)).toHaveLength(0);
    room.say(a, claim(Array.from({ length: 16 }, (_, index) => 'p' + index)));
    expect(room.received(b)).toHaveLength(1);
  });

  it('lets a viewer show a selection but never hold a drag lease', () => {
    const room = presenceRoom();
    const [viewer, editor] = [room.join('viewer'), room.join()];
    room.say(viewer, claim(['ball'], 'ball'));
    const [seen] = room.received(editor);
    expect(seen.selected).toEqual(['ball']);
    expect(seen).not.toHaveProperty('dragging');
  });
});
