import { describe, expect, it } from 'vitest';
import { MachineRoomSession } from './machine-room-session.ts';
import { saveRoom, type RoomStorage } from './machine-room-storage.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { runSwitchEvents } from './machine-switch-journal.ts';
import { frictionCircuit } from '../src/shared/machine-friction-fixture.ts';
import { advanceRun } from '../src/shared/machine-run-lifecycle.ts';
import { bodies } from '../src/shared/machine.ts';
import { REPLAY_ENGINE } from '../src/shared/machine-checkpoint.ts';

const hooks = { hasPeers: () => true, broadcast: () => {}, changed: () => {}, victory: () => {} };

async function fixture(legacy = false) {
  const design = frictionCircuit();
  design.parts[1] = {
    ...design.parts[1],
    kind: legacy ? 'beltClutch' : 'heavyFrictionClutch',
    ...(legacy ? {} : { clutchTorque: 7.5 }),
  };
  design.parts[2].kind = 'pulleyGiant';
  design.parts[3].kind = 'manualSwitch';
  const saved = new Map<string, unknown>();
  const storage: RoomStorage = {
    get: async (keys) =>
      new Map(keys.filter((key) => saved.has(key)).map((key) => [key, structuredClone(saved.get(key))])),
    put: async (entries) => {
      for (const [key, value] of Object.entries(entries)) saved.set(key, structuredClone(value));
    },
  };
  await saveRoom(storage, { schemaVersion: 1, design, rev: 4, level: -1, won: false });
  const session = new MachineRoomSession(storage);
  await session.load();
  session.sim.clock.prepare();
  const flip = async (on: boolean) => {
    const command = {
      t: 'run-switch' as const,
      id: 'clock',
      on,
      runId: session.sim.clock.runId,
      switchRevision: runSwitchEvents(session.sim.live).length,
    };
    expect(await session.transport(command, hooks)).toBe(true);
  };
  return { saved, storage, session, flip };
}

function advance(session: MachineRoomSession, ticks: number) {
  for (let tick = 0; tick < ticks; tick++) {
    expect(advanceRun(session.sim.live, session.record.design, session.record.level)).toBe(false);
    expect(session.sim.clock.manualStep()).toBe(true);
  }
}

describe('W03 friction clutch persisted reconstruction', () => {
  it('restores configured torque, switch history and native physics in a fresh room session', async () => {
    const { storage, session, flip } = await fixture();
    advance(session, 30);
    await flip(true);
    advance(session, 120);
    await flip(false);
    advance(session, 60);
    await flip(true);
    advance(session, 12);
    await session.pause();
    const restored = new MachineRoomSession(storage);
    await restored.load();
    expect(restored.record).toEqual(session.record);
    expect(restored.record.design.parts[1].clutchTorque).toBe(7.5);
    expect(restored.record.design.parts[3].switchOn).toBeUndefined();
    expect(restored.sim.phase).toBe('paused');
    expect(restored.sim.recoveryNotice).toContain('Run restored');
    expect(restored.sim.live).toEqual(session.sim.live);
    expect(restored.sim.outcome).toEqual(session.sim.outcome);
    expect(runSwitchEvents(restored.sim.live)).toEqual(runSwitchEvents(session.sim.live));
    expect(runSwitchEvents(restored.sim.live)).toHaveLength(3);
    expect(restored.sim.live[2].spin).toBeGreaterThan(0);
    advance(session, 60);
    advance(restored, 60);
    expect(restored.sim.live).toEqual(session.sim.live);
    expect(restored.sim.outcome).toEqual(session.sim.outcome);
  });

  it('retains the legacy blueprint and resets an incompatible v32 paused run', async () => {
    const { storage, saved, session, flip } = await fixture(true);
    await flip(true);
    advance(session, 60);
    await session.pause();
    const checkpoint = saved.get(CHECKPOINT_KEY) as Record<string, unknown>;
    expect(checkpoint.engine).toBe(REPLAY_ENGINE);
    saved.set(CHECKPOINT_KEY, { ...checkpoint, engine: 'kinetic-planck-1.5.1-replay-v32-w04-pneumatics-fields' });
    const restored = new MachineRoomSession(storage);
    await restored.load();
    expect(restored.record).toEqual(session.record);
    expect(restored.sim.phase).toBe('edit');
    expect(restored.sim.recoveryNotice).toContain('Saved blueprint retained');
    expect(restored.sim.live).toEqual(bodies(session.record.design));
    expect(runSwitchEvents(restored.sim.live)).toEqual([]);
  });
});
