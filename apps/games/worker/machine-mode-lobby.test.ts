import { describe, expect, it } from 'vitest';
import { modeRoom } from './machine-mode-fixture.ts';

// The client sends mode-sync once per socket, and shows Ready only to listed players.
describe('lobby of a newly selected mode', () => {
  it('lists every player who was already in the free room', async () => {
    const room = await modeRoom();
    const host = room.join('owner');
    const guest = room.join('editor');
    const viewer = room.join('viewer');
    for (const client of [host, guest]) await room.send(client, { t: 'mode-sync' });
    const select = { t: 'mode-select', mode: 'turns', turnSeconds: 0, runPolicy: 'everyone', buildSeconds: 0 };
    await room.send(host, select);
    const players = (await room.state()).players.map((p) => p.participantId);
    expect(players.toSorted()).toEqual([host.id, guest.id].toSorted());
    expect(players).not.toContain(viewer.id);
  });

  it('keeps free cooperation without a roster', async () => {
    const room = await modeRoom();
    const host = room.join('owner');
    room.join('editor');
    await room.send(host, { t: 'mode-select', mode: 'free', turnSeconds: 0, runPolicy: 'everyone', buildSeconds: 0 });
    expect((await room.state()).players.map((p) => p.participantId)).toEqual([host.id]);
  });
});
