import { describe, expect, it, vi } from 'vitest';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import { CHECKPOINT_KEY } from '../../worker/machine-checkpoint-storage.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import { part } from './machine-puzzle-builder.ts';

describe('Authoritative W03 run guard', () => {
  it('blocks play before checkpointing and permits a repaired blueprint', async () => {
    const values = new Map<string, unknown>();
    const storage: RoomStorage = {
      async get(keys) {
        return new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)]));
      },
      async put(entries) {
        for (const [key, value] of Object.entries(entries)) values.set(key, structuredClone(value));
      },
    };
    const session = new MachineRoomSession(storage);
    const hooks = {
      hasPeers: () => true,
      broadcast: vi.fn<(value: unknown) => void>(),
      changed: () => undefined,
      victory: () => undefined,
    };
    await session.load();
    await session.transport({ t: 'level', level: -1 }, hooks);
    const a = part('a', 'gearDrive', 1000, 1000);
    const b = part('b', 'gearPinion', 1048, 1000);
    expect(await session.edit({ t: 'put', part: a })).toBe(true);
    expect(await session.edit({ t: 'put', part: b })).toBe(true);
    expect(await session.edit({ t: 'link', from: 'a', to: 'b' })).toBe(true);
    const moved = { ...b, x: 1100 };
    expect(await session.edit({ t: 'edit', part: moved, base: b })).toBe(true);
    const before = session.record;
    await session.transport({ t: 'play' }, hooks);
    expect(hooks.broadcast).toHaveBeenCalledWith({ t: 'notice', message: expect.stringContaining('spacing') });
    expect(session.record).toBe(before);
    expect(session.sim.phase).toBe('edit');
    expect(session.sim.clock.runId).toBeUndefined();
    expect(values.get(CHECKPOINT_KEY)).toBeNull();
    expect(await session.edit({ t: 'edit', part: b, base: moved })).toBe(true);
    try {
      await session.transport({ t: 'play' }, hooks);
      expect(session.sim.running).toBe(true);
    } finally {
      session.sim.stop();
    }
  });
});
