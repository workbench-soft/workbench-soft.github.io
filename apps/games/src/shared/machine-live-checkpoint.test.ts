import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import { CHECKPOINT_KEY } from '../../worker/machine-checkpoint-storage.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import { replayRun } from './machine-replay.ts';

class MemoryStorage implements RoomStorage {
  readonly values = new Map<string, unknown>();
  fail = false;
  async get(keys: string[]) {
    return new Map(keys.filter((key) => this.values.has(key)).map((key) => [key, this.values.get(key)]));
  }
  async put(entries: Record<string, unknown>) {
    if (this.fail) throw new Error('Storage unavailable');
    for (const [key, value] of Object.entries(entries)) this.values.set(key, structuredClone(value));
  }
}

const hooks = {
  hasPeers: () => true,
  broadcast: () => undefined,
  changed: () => undefined,
  victory: () => undefined,
};

async function sandbox() {
  const storage = new MemoryStorage();
  const session = new MachineRoomSession(storage);
  await session.load();
  await session.transport({ t: 'level', level: -1 }, hooks);
  return { storage, session };
}

describe('Kinetic live run recovery', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('persists pause and reconstructs the same world and remaining budget before resuming', async () => {
    const { storage, session } = await sandbox();
    await session.transport({ t: 'play' }, hooks);
    vi.advanceTimersByTime(800);
    await session.transport({ t: 'pause' }, hooks);
    const tick = session.sim.clock.tick;
    expect(tick).toBeGreaterThan(0);
    expect(storage.values.get(CHECKPOINT_KEY)).toMatchObject({ tick, elapsedMs: 800, phase: 'paused' });
    const recovered = new MachineRoomSession(storage);
    await recovered.load();
    expect(recovered.sim.phase).toBe('paused');
    expect(recovered.sim.live).toEqual(session.sim.live);
    expect(recovered.sim.clock.runId).toBe(session.sim.clock.runId);
    vi.advanceTimersByTime(3000);
    expect(recovered.sim.clock.elapsedMs).toBe(800);
    await recovered.transport({ t: 'play' }, hooks);
    vi.advanceTimersByTime(800);
    await recovered.pause();
    expect(recovered.sim.clock.elapsedMs).toBe(1600);
    expect(recovered.sim.clock.tick).toBeGreaterThan(tick);
    expect(recovered.sim.live).toEqual(replayRun(recovered.record.design, -1, recovered.sim.clock.tick));
  });

  it('requests a periodic checkpoint and invalidates it atomically on reset', async () => {
    const { storage, session } = await sandbox();
    const checkpoint = vi.fn<() => void>();
    await session.transport({ t: 'play' }, { ...hooks, checkpoint });
    vi.advanceTimersByTime(4200);
    expect(checkpoint).toHaveBeenCalledTimes(1);
    await session.checkpoint();
    session.sim.stop();
    expect(storage.values.get(CHECKPOINT_KEY)).toMatchObject({ phase: 'paused' });
    const recovered = new MachineRoomSession(storage);
    await recovered.load();
    expect(recovered.sim.phase).toBe('paused');
    await recovered.transport({ t: 'reset' }, hooks);
    expect(storage.values.get(CHECKPOINT_KEY)).toBeNull();
    expect(recovered.sim.phase).toBe('edit');
    const next = new MachineRoomSession(storage);
    await next.load();
    expect(next.sim.phase).toBe('edit');
  });

  it('does not start on a failed checkpoint write and labels an incompatible checkpoint', async () => {
    const { storage, session } = await sandbox();
    storage.fail = true;
    await expect(session.transport({ t: 'play' }, hooks)).rejects.toThrow('Storage unavailable');
    expect(session.sim.running).toBe(false);
    storage.fail = false;
    storage.values.set(CHECKPOINT_KEY, { schemaVersion: 99 });
    const recovered = new MachineRoomSession(storage);
    await recovered.load();
    expect(recovered.sim.phase).toBe('edit');
    expect(recovered.sim.recoveryNotice).toContain('could not be restored');
    expect(recovered.record).toEqual(session.record);
  });
});
