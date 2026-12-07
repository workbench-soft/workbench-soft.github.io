import { afterEach, expect, it, vi } from 'vitest';
import { admitRoomSocket } from './machine-member-socket.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { Participant } from './machine-member-capability.ts';
import { RUN_ACTOR, RUN_PEER } from './machine-run-control-fixture.ts';
import { publicationGate, publicationRoom } from './machine-run-publication-fixture.ts';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it.each([false, true])(
  'defers a joining peer’s snapshot until overlapping victory settles (failure=%s)',
  async (fail) => {
    vi.useFakeTimers();
    const { session, storage, socket, peers, queue, hooks, sent, sendState } = await publicationRoom();
    await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
    sent.length = 0;
    const auth = publicationGate<Participant>(),
      started = publicationGate(),
      write = publicationGate(),
      authenticate = vi.fn<RoomMembers['authenticate']>(() => auth.promise),
      joiningSocket = socket();
    storage.pending = write.promise;
    storage.started = () => started.resolve();
    vi.stubGlobal(
      'WebSocketPair',
      class {
        0 = socket();
        1 = joiningSocket;
      },
    );
    vi.stubGlobal(
      'Response',
      class {
        status: number;
        constructor(_body: unknown, init: ResponseInit) {
          this.status = init.status ?? 200;
        }
      },
    );
    const request = new Request('https://games.example/games/ws/machine/' + 'a'.repeat(24), {
      headers: { Origin: 'https://games.example', Cookie: 'kinetic_member_v1=' + 'b'.repeat(64) },
    });
    const admission = queue.run(() =>
      admitRoomSocket(request, { authenticate } as unknown as RoomMembers, peers, sendState),
    );
    await Promise.resolve();
    expect(authenticate).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(70);
    expect(session.sim.won).toBe(true);
    expect(session.record.won).toBe(false);
    auth.resolve({ participantId: RUN_PEER, role: 'editor' });
    expect((await admission).status).toBe(101);
    await started.promise;
    expect(peers.sockets()).toHaveLength(2);
    expect(sent.filter(({ message }) => message.t === 'peers').map(({ message }) => message.count)).toEqual([2, 2]);
    expect(sent.some(({ ws, message }) => ws === joiningSocket && message.t === 'welcome')).toBe(true);
    expect(sent.some(({ message }) => message.t === 'state' || message.t === 'run-state')).toBe(false);
    storage.fail = fail;
    write.resolve();
    await queue.run(() => undefined);
    const states = sent.filter(({ message }) => message.t === 'state');
    expect(states).toHaveLength(2);
    for (const { message } of states) {
      expect(message).toMatchObject({ count: 2, rev: fail ? 5 : 6, won: !fail });
      expect(message.runControl).toMatchObject({ tick: fail ? 0 : 1, controlRev: fail ? 1 : 2 });
      expect(message.live).toEqual(session.sim.live);
    }
  },
);
