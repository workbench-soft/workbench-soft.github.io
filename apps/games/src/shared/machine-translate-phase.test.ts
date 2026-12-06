import { describe, expect, it } from 'vitest';
import { MAX_RUN_TICKS, RUN_BUDGET_MS } from './machine-checkpoint.ts';
import type { MachineSimulation } from '../../worker/machine-simulation.ts';
import { TRANSLATE_ACTOR, TRANSLATE_ID, translationRoom } from '../../worker/machine-translate-fixture.ts';

const phases = ['paused', 'victory', 'timeout'] as const;
function phase(sim: MachineSimulation, value: (typeof phases)[number]) {
  sim.clock.reset();
  sim.won = value === 'victory';
  if (value === 'paused') sim.clock.prepare();
  if (value === 'timeout') sim.clock.restore(TRANSLATE_ID, MAX_RUN_TICKS, RUN_BUDGET_MS);
  expect(sim.phase).toBe(value);
}

describe('Translation simulation phase boundary', () => {
  it('rejects both group and single-part blueprint edits in paused, victory and timeout', async () => {
    for (const value of phases) {
      const { session, storage, envelope } = await translationRoom();
      const before = structuredClone(session.record);
      const writes = storage.writes;
      phase(session.sim, value);
      expect(await session.versionedEdit(envelope, TRANSLATE_ACTOR)).toMatchObject({ reason: 'invalid' });
      expect(session.record).toEqual(before);
      expect(storage.writes).toBe(writes);
      const part = before.design.parts[0];
      expect(await session.edit({ t: 'edit', base: part, part: { ...part, x: part.x + 1 } })).toBe(false);
      expect(session.record).toEqual(before);
      expect(storage.writes).toBe(writes);
    }
  });

  it('returns an already committed group receipt in every non-edit phase without applying it again', async () => {
    const { session, storage, envelope } = await translationRoom();
    const ack = await session.versionedEdit(envelope, TRANSLATE_ACTOR);
    const before = structuredClone(session.record);
    const writes = storage.writes;
    for (const value of phases) {
      phase(session.sim, value);
      expect(await session.versionedEdit(envelope, TRANSLATE_ACTOR)).toEqual(ack);
    }
    session.sim.running = true;
    expect(await session.versionedEdit(envelope, TRANSLATE_ACTOR)).toEqual(ack);
    session.sim.running = false;
    expect(session.record).toEqual(before);
    expect(storage.writes).toBe(writes);
  });

  it('rejects a staged group after real Play/Pause even though the design revision is unchanged', async () => {
    const { session, storage, envelope } = await translationRoom();
    const before = structuredClone(session.record);
    const hooks = { hasPeers: () => true, broadcast: () => {}, changed: () => {}, victory: () => {} };
    try {
      expect(await session.transport({ t: 'play' }, hooks, TRANSLATE_ACTOR)).toBe(true);
      expect(session.sim.running).toBe(true);
      expect(await session.transport({ t: 'pause' }, hooks, TRANSLATE_ACTOR)).toBe(true);
      expect(session.sim.phase).toBe('paused');
      expect(session.record.rev).toBe(envelope.expectedRev);
      const writes = storage.writes;
      expect(await session.versionedEdit(envelope, TRANSLATE_ACTOR)).toMatchObject({ reason: 'invalid' });
      expect(session.record).toEqual(before);
      expect(storage.writes).toBe(writes);
    } finally {
      session.sim.stop();
    }
  });
});
