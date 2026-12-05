import { describe, expect, it } from 'vitest';
import { MachineSimulation } from './machine-simulation.ts';
import { commitRunSwitch } from './machine-room-switch.ts';
import { restoreSwitchEvents, runSwitchEvents } from './machine-switch-journal.ts';
import { restoreCheckpoint } from './machine-checkpoint-storage.ts';
import { MAX_SWITCH_EVENTS } from '../src/shared/machine-run-switch-events.ts';
import { activeSignals } from '../src/shared/machine-signals.ts';
import { step } from '../src/shared/machine-physics.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';

const hooks = { hasPeers: () => true, broadcast: () => {}, changed: () => {}, victory: () => {} };
function fixture() {
  const record: RoomRecord = {
    schemaVersion: 1,
    rev: 0,
    level: -1,
    won: false,
    design: { parts: [{ id: 'button', kind: 'manualButton', x: 100, y: 100, a: 0 }], links: [] },
  };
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
  const command = { t: 'run-switch', id: 'button', on: true, runId: sim.clock.runId, switchRevision: 0 };
  return { record, sim, storage, command };
}

describe('Persisted button presses', () => {
  it('commits repeated presses, rejects duplicates and resumes a paused pulse after restart', async () => {
    const { record, sim, storage, command } = fixture();
    expect(await commitRunSwitch(storage, record, sim, command, hooks)).toBe(true);
    expect(activeSignals(sim.live)).toEqual([]);
    expect(await commitRunSwitch(storage, record, sim, command, hooks)).toBe(false);
    for (let tick = 0; tick < 3; tick++) {
      step(sim.live, []);
      expect(sim.clock.manualStep()).toBe(true);
    }
    expect(await commitRunSwitch(storage, record, sim, { ...command, switchRevision: 1 }, hooks)).toBe(true);
    expect(runSwitchEvents(sim.live)).toHaveLength(2);
    const restored = new MachineSimulation();
    restored.reset(record.design);
    await restoreCheckpoint(storage, record, restored);
    expect(restored.live).toEqual(sim.live);
    expect(restored.phase).toBe('paused');
    for (let tick = 0; tick < 7; tick++) {
      step(restored.live, []);
      step(sim.live, []);
      expect(activeSignals(restored.live)).toEqual(activeSignals(sim.live));
      expect(activeSignals(restored.live).includes('button')).toBe(tick < 6);
    }
  });

  it('never starts a pulse if persistence fails', async () => {
    const { record, sim, storage, command } = fixture();
    storage.put = async () => {
      throw Error('storage unavailable');
    };
    await expect(commitRunSwitch(storage, record, sim, command, hooks)).rejects.toThrow('storage unavailable');
    expect(runSwitchEvents(sim.live)).toEqual([]);
    step(sim.live, []);
    expect(activeSignals(sim.live)).toEqual([]);
  });

  it('rejects release, stale runs and the exhausted journal', async () => {
    const { record, sim, storage, command } = fixture();
    for (const invalid of [
      { ...command, on: false },
      { ...command, runId: 'old' },
    ])
      expect(await commitRunSwitch(storage, record, sim, invalid, hooks)).toBe(false);
    restoreSwitchEvents(
      sim.live,
      Array.from({ length: MAX_SWITCH_EVENTS }, () => ({ tick: 0, partId: 'button', on: true })),
    );
    expect(await commitRunSwitch(storage, record, sim, { ...command, switchRevision: MAX_SWITCH_EVENTS }, hooks)).toBe(
      false,
    );
    expect(runSwitchEvents(sim.live)).toHaveLength(MAX_SWITCH_EVENTS);
    sim.reset(record.design);
    expect(runSwitchEvents(sim.live)).toEqual([]);
  });
});
