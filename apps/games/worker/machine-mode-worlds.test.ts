import { describe, expect, it } from 'vitest';
import { startedRoom } from './machine-mode-fixture.ts';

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
