import { describe, expect, it } from 'vitest';
import { put, startedRoom } from './machine-mode-fixture.ts';
import { publishRoomState } from './machine-room-dispatch.ts';
import { parseRunView } from '../src/kinetic/run-control-parse.ts';

const world = (room: Awaited<ReturnType<typeof startedRoom>>) =>
  room.clients[0].packets.findLast((p) => p.t === 'state' && p.modeWorld)!;

// Results show the blueprints of the round that just ended, never an older round's.
describe('N08 competition results', () => {
  it('publishes only this round’s competitor worlds', async () => {
    const room = await startedRoom('competition', 3);
    const [host, b, gone] = room.clients;
    await room.send(host, { t: 'mode-end' });
    room.leave(gone);
    await room.send(host, { t: 'mode-round', rematch: true });
    await room.send(b, { t: 'mode-ready', ready: true });
    await room.send(host, { t: 'mode-start' });
    await room.send(host, { t: 'mode-end' });
    const worlds = room.last(host, 'mode')?.worlds as Record<string, unknown> | undefined;
    expect(Object.keys(worlds ?? {})).toEqual([b.id]);
  });
});

// The editor drops a snapshot that names the run protocol without a valid run view.
describe('N08 competitor world snapshot', () => {
  it('carries a run view the editor accepts, with run controls off', async () => {
    const room = await startedRoom('competition', 2);
    await room.send(room.clients[0], put('mine'));
    expect(parseRunView(world(room).runControl)).toMatchObject({ phase: 'edit', tick: 0 });
    expect(world(room)).toMatchObject({ runCapabilities: [], transportCapabilities: [], phase: 'edit' });
  });

  it('stops a shared run before the round starts', async () => {
    const room = await startedRoom('competition', 2);
    const [host, guest] = room.clients;
    await room.send(host, { t: 'mode-end' });
    await room.send(host, { t: 'mode-select', mode: 'free' });
    await room.send(host, put('ball'));
    await room.send(host, { t: 'play' });
    expect(room.session.sim.phase).toBe('running');
    await room.send(host, { t: 'mode-select', mode: 'competition' });
    await room.send(guest, { t: 'mode-ready', ready: true });
    await room.send(host, { t: 'mode-start' });
    expect(room.session.sim.phase).toBe('edit');
    expect(parseRunView(world(room).runControl)?.phase).toBe('edit');
  });

  it('comes first to a competitor who returns after a room restart', async () => {
    const room = await startedRoom('competition', 2);
    const [host] = room.clients;
    await room.send(host, put('mine'));
    const again = await room.restart();
    await again.state();
    const [back, spectator] = [again.join('owner', host.id), again.join('editor')];
    for (const client of [back, spectator]) publishRoomState(again.modes, client.ws);
    const first = back.packets.find((p) => p.t === 'state');
    expect(first).toMatchObject({ rev: world(room).rev, modeWorld: 1 });
    expect(spectator.packets.find((p) => p.t === 'state')).not.toHaveProperty('modeWorld');
  });
});
