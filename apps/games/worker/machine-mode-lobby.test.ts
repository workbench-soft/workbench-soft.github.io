import { describe, expect, it } from 'vitest';
import { modeRoom, startedRoom } from './machine-mode-fixture.ts';

const select = { t: 'mode-select', turnSeconds: 0, runPolicy: 'everyone', buildSeconds: 0 };

// The client sends mode-sync once per socket, and shows Ready only to listed players.
describe('lobby of a newly selected mode', () => {
  it('lists every player who was already in the free room', async () => {
    const room = await modeRoom();
    const host = room.join('owner');
    const guest = room.join('editor');
    const viewer = room.join('viewer');
    for (const client of [host, guest]) await room.send(client, { t: 'mode-sync' });
    await room.send(host, { ...select, mode: 'turns' });
    const players = (await room.state()).players.map((p) => p.participantId);
    expect(players.toSorted()).toEqual([host.id, guest.id].toSorted());
    expect(players).not.toContain(viewer.id);
  });

  it('keeps free cooperation without a roster', async () => {
    const room = await modeRoom();
    const host = room.join('owner');
    room.join('editor');
    await room.send(host, { ...select, mode: 'free' });
    expect((await room.state()).players.map((p) => p.participantId)).toEqual([]);
  });

  it('lists a competition spectator in the next round', async () => {
    const room = await startedRoom('competition', 2);
    const late = room.join('editor');
    await room.send(late, { t: 'mode-sync' });
    expect((await room.state()).players.map((p) => p.participantId)).not.toContain(late.id);
    await room.send(room.clients[0], { t: 'mode-end' });
    await room.send(room.clients[0], { t: 'mode-round', rematch: true });
    expect((await room.state()).players.map((p) => p.participantId)).toContain(late.id);
  });
});

// A public room has no owner, so the recorded host has to survive a reload or a server restart.
describe('host of an ownerless room', () => {
  it('keeps the host through a restart whoever returns first', async () => {
    const room = await modeRoom();
    const [host, guest] = [room.join('editor'), room.join('editor')];
    await room.send(host, { ...select, mode: 'turns' });
    const again = await room.restart();
    const back = again.join('editor', guest.id);
    await again.send(back, { t: 'mode-sync' });
    expect((await again.state()).host).toBe(host.id);
    await again.send(again.join('editor', host.id), { t: 'mode-sync' });
    expect((await again.state()).players.every((p) => p.awayAt === undefined)).toBe(true);
  });

  it('passes the host place on after 30 seconds away, and frees it in free cooperation', async () => {
    const room = await modeRoom();
    const [host, guest] = [room.join('editor'), room.join('editor')];
    await room.send(host, { ...select, mode: 'turns' });
    room.leave(host);
    await room.send(guest, { t: 'mode-wake' });
    room.tick(29_000);
    await room.send(guest, { t: 'mode-wake' });
    expect((await room.state()).host).toBe(host.id);
    room.tick(1_000);
    await room.send(guest, { t: 'mode-wake' });
    expect((await room.state()).host).toBe(guest.id);
    await room.send(guest, { ...select, mode: 'free' });
    expect(await room.state()).toMatchObject({ mode: 'free', players: [] });
    expect((await room.state()).host).toBeUndefined();
  });
});

describe('start of a round', () => {
  it('keeps a ready player whose connection dropped a moment ago, not one who left', async () => {
    const room = await modeRoom();
    const [host, blip, gone] = [room.join('owner'), room.join('editor'), room.join('editor')];
    await room.send(host, { ...select, mode: 'competition' });
    for (const client of [blip, gone]) await room.send(client, { t: 'mode-ready', ready: true });
    room.leave(gone);
    await room.send(host, { t: 'mode-wake' });
    room.tick(30_000);
    room.leave(blip);
    await room.send(host, { t: 'mode-start' });
    const ids = (await room.state()).competition?.competitors.map((one) => one.participantId);
    expect(ids).toEqual([host.id, blip.id]);
  });
});
