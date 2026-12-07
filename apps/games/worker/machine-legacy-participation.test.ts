import { describe, expect, it } from 'vitest';
import { publicationRoom } from './machine-run-publication-fixture.ts';
import { restartRun, RUN_ACTOR, RUN_PEER } from './machine-run-control-fixture.ts';
import { creditKey } from './machine-personal-credit.ts';
import { PARTICIPATION_KEY } from './machine-participation.ts';
import { roomCommand } from './machine-room-command.ts';
import { levelBlueprint } from '../src/shared/machine-levels.ts';

async function fixture() {
  const room = await publicationRoom(levelBlueprint(3), 3);
  const observer = room.socket();
  room.peers.accept(observer, { participantId: RUN_PEER, role: 'viewer' });
  const send = async (ws: WebSocket, value: object) => {
    const command = room.peers.parse(ws, JSON.stringify(value));
    if (command)
      await room.queue.run(() => roomCommand(room.session, room.peers, ws, command, room.hooks, room.sendState));
  };
  return { ...room, observer, send };
}

const edit = {
  t: 'put',
  part: { id: 'legacy-ramp', kind: 'ramp', x: 300, y: 300, a: 0 },
};

describe('Kinetic legacy contributor credit', () => {
  it('atomically records authenticated edits and credits the contributor after reconstruction', async () => {
    const { session, storage, existing, send } = await fixture();
    await send(existing, { ...edit, actorId: RUN_PEER });
    expect(session.record.design.parts.some((part) => part.id === edit.part.id)).toBe(true);
    expect(storage.values.get(PARTICIPATION_KEY)).toMatchObject({ actors: [RUN_ACTOR], rev: session.record.rev });
    const restored = await restartRun(storage);
    restored.sim.won = true;
    await restored.victory();
    await restored.victory();
    expect(storage.values.get(creditKey(RUN_ACTOR))).toMatchObject({ completed: [3] });
    expect(storage.values.has(creditKey(RUN_PEER))).toBe(false);
  });

  it('does not record participation until the design write commits successfully', async () => {
    const { session, storage, existing, send } = await fixture();
    const revision = session.record.rev;
    const before = storage.values.get(PARTICIPATION_KEY);
    storage.fail = true;
    await expect(send(existing, edit)).rejects.toThrow('Storage unavailable');
    expect(session.record.rev).toBe(revision);
    expect(storage.values.get(PARTICIPATION_KEY)).toEqual(before);
    storage.fail = false;
    await send(existing, edit);
    expect(storage.values.get(PARTICIPATION_KEY)).toMatchObject({ actors: [RUN_ACTOR] });
    expect(session.record.rev).toBe(revision + 1);
  });

  it('does not record a viewer, invalid command or anonymous claimed identity', async () => {
    const { session, storage, existing, observer, socket, peers, send } = await fixture();
    const anonymous = socket();
    peers.accept(anonymous);
    const revision = session.record.rev;
    await send(observer, edit);
    await send(existing, { t: 'delete', id: 'not-present' });
    expect(session.record.rev).toBe(revision);
    await send(anonymous, { ...edit, actorId: RUN_ACTOR });
    expect(session.record.rev).toBe(revision + 1);
    expect(storage.values.get(PARTICIPATION_KEY)).toMatchObject({ actors: [] });
    session.sim.won = true;
    await session.victory();
    expect(storage.values.has(creditKey(RUN_ACTOR))).toBe(false);
    expect(storage.values.has(creditKey(RUN_PEER))).toBe(false);
  });
});
