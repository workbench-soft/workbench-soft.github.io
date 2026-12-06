import { describe, expect, it, vi } from 'vitest';
import { MachineSimulation } from './machine-simulation.ts';
import { commitRunSwitch } from './machine-room-switch.ts';
import { runSwitchEvents } from './machine-switch-journal.ts';
import { CHECKPOINT_KEY, restoreCheckpoint } from './machine-checkpoint-storage.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';

const record: RoomRecord = {
  schemaVersion: 1,
  design: { parts: [{ id: 'switch', kind: 'manualSwitch', x: 100, y: 100, a: 0 }], links: [] },
  rev: 0,
  level: -1,
  won: false,
};
const hooks = {
  hasPeers: () => true,
  broadcast: vi.fn<(value: unknown) => void>(),
  changed: vi.fn<() => void>(),
  victory: vi.fn<() => void>(),
};

function fixture() {
  const sim = new MachineSimulation();
  sim.reset(record.design);
  sim.clock.prepare();
  const saved = new Map<string, unknown>();
  const storage: RoomStorage = {
    get: async (keys) => new Map(keys.map((key) => [key, saved.get(key)])),
    put: async (entries) => {
      for (const [key, value] of Object.entries(entries)) saved.set(key, value);
    },
  };
  const command = { t: 'run-switch', id: 'switch', on: true, runId: sim.clock.runId, switchRevision: 0 };
  return { sim, saved, storage, command };
}

describe('Authoritative switch commands', () => {
  it('persists state before accepting and rejects old revisions or runs', async () => {
    const { sim, saved, storage, command } = fixture();
    expect(await commitRunSwitch(storage, record, sim, command, hooks)).toBe(true);
    expect(sim.live[0].switchOn).toBe(true);
    expect(runSwitchEvents(sim.live)).toHaveLength(1);
    expect(await commitRunSwitch(storage, record, sim, command, hooks)).toBe(false);
    expect(await commitRunSwitch(storage, record, sim, { ...command, runId: 'old' }, hooks)).toBe(false);
    expect(saved.get(CHECKPOINT_KEY)).toBeDefined();
    const restored = new MachineSimulation();
    restored.reset(record.design);
    await restoreCheckpoint(storage, record, restored);
    expect(restored.live).toEqual(sim.live);
    expect(runSwitchEvents(restored.live)).toEqual(runSwitchEvents(sim.live));
    expect(record.design.parts[0].switchOn).toBeUndefined();
  });

  it('does not apply a failed storage write', async () => {
    const { sim, storage, command } = fixture();
    storage.put = async () => {
      throw Error('storage unavailable');
    };
    await expect(commitRunSwitch(storage, record, sim, command, hooks)).rejects.toThrow('storage unavailable');
    expect(sim.live[0].switchOn).toBeUndefined();
    expect(runSwitchEvents(sim.live)).toEqual([]);
  });
});
