import { describe, expect, it } from 'vitest';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import { creditKey } from '../../worker/machine-personal-credit.ts';
import { PARTICIPATION_KEY } from '../../worker/machine-participation.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import type { EditEnvelope } from './machine-edit-envelope.ts';

const editor = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
const player = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const observer = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
const hooks = {
  hasPeers: () => true,
  broadcast: () => undefined,
  changed: () => undefined,
  victory: () => undefined,
};

async function setup() {
  const values = new Map<string, unknown>();
  const storage: RoomStorage = {
    get: async (keys) => new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
    put: async (entries) => {
      for (const [key, value] of Object.entries(entries)) values.set(key, structuredClone(value));
    },
  };
  const room = new MachineRoomSession(storage);
  await room.load();
  await room.transport({ t: 'level', level: 3 }, hooks);
  return { room, storage, values };
}

const edit = (rev: number): EditEnvelope => ({
  t: 'edit-command',
  v: 1,
  commandId: 'dddddddd-dddd-4ddd-dddd-dddddddddddd',
  expectedRev: rev,
  edit: { t: 'put', part: { id: 'ramp-a', kind: 'ramp', x: 300, y: 300, a: 0 } },
});

describe('Kinetic durable participant credit', () => {
  it('credits disconnected contributors and the player starting the run after reconstruction', async () => {
    const { room, storage, values } = await setup();
    expect(await room.versionedEdit(edit(room.record.rev), editor)).toMatchObject({ t: 'edit-ack' });
    await room.transport({ t: 'play' }, hooks, player);
    await room.pause();
    const restored = new MachineRoomSession(storage);
    await restored.load();
    expect(restored.sim.phase).toBe('paused');
    restored.sim.won = true;
    await restored.victory();
    expect(values.get(creditKey(editor))).toMatchObject({ completed: [3] });
    expect(values.get(creditKey(player))).toMatchObject({ completed: [3] });
    expect(values.has(creditKey(observer))).toBe(false);
    await restored.victory();
    expect(values.get(creditKey(editor))).toMatchObject({ completed: [3] });
    await restored.transport({ t: 'level', level: 4 }, hooks);
    expect(values.get(PARTICIPATION_KEY)).toMatchObject({ level: 4, actors: [] });
    expect(values.get(creditKey(editor))).toMatchObject({ completed: [3] });
  });

  it('does not credit rejected edits or failed victory writes', async () => {
    const { room, storage, values } = await setup();
    expect(await room.versionedEdit(edit(room.record.rev - 1), observer)).toMatchObject({ reason: 'conflict' });
    expect(await room.versionedEdit(edit(room.record.rev), editor)).toMatchObject({ t: 'edit-ack' });
    const put = storage.put;
    storage.put = async () => {
      throw new Error('Storage unavailable');
    };
    room.sim.won = true;
    await expect(room.victory()).rejects.toThrow('Storage unavailable');
    expect(room.record.won).toBe(false);
    expect(values.has(creditKey(editor))).toBe(false);
    storage.put = put;
    room.sim.won = true;
    await room.victory();
    expect(values.get(creditKey(editor))).toMatchObject({ completed: [3] });
    expect(values.has(creditKey(observer))).toBe(false);
  });
});
