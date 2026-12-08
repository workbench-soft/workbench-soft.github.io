import { describe, expect, it } from 'vitest';
import { levelBlueprint } from '../src/shared/machine-levels.ts';
import type { Replacement, TransportCommand } from '../src/shared/machine-transport-command.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { roomWrites } from './machine-room-storage.ts';
import { ACTOR, PROFILE, DeliveryStorage } from './machine-profile-delivery-fixture.ts';
import { RUN_PEER, runHooks } from './machine-run-control-fixture.ts';
import { linkProfile, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { creditKey } from './machine-personal-credit.ts';
import { replaceRoom } from './machine-room-replacement.ts';
import { PARTICIPATION_KEY } from './machine-participation.ts';

const level = 3;

async function setup() {
  const storage = new DeliveryStorage();
  await storage.put(roomWrites({ schemaVersion: 1, design: levelBlueprint(level), level, rev: 5, won: false }));
  const session = new MachineRoomSession(storage);
  await session.load();
  await linkProfile(storage, ACTOR, PROFILE);
  await linkProfile(storage, RUN_PEER, 'c'.repeat(32));
  const part = { id: 'old-ramp', kind: 'ramp' as const, x: 300, y: 300, a: 0 };
  expect(await session.edit({ t: 'put', part }, undefined, ACTOR)).toBe(true);
  return { storage, session };
}

function command(session: MachineRoomSession, op: Replacement): TransportCommand {
  return {
    t: 'transport-command',
    v: 1,
    commandId: crypto.randomUUID(),
    expectedRev: session.record.rev,
    expectedControlRev: session.controls.revision,
    runId: session.sim.clock.runId,
    op,
  };
}

async function replace(session: MachineRoomSession, op: Replacement, versioned: boolean) {
  const accepted = versioned
    ? (await replaceRoom(session, command(session, op), RUN_PEER, async () => undefined)).t === 'run-ack'
    : await session.transport(op, runHooks, RUN_PEER);
  expect(accepted).toBe(true);
}

async function restore(storage: DeliveryStorage) {
  const session = new MachineRoomSession(storage);
  await session.load();
  return session;
}

describe.each([false, true])('mission participation replacement (versioned=%s)', (versioned) => {
  it('does not credit an abandoned design after reselecting the same mission', async () => {
    const { storage, session } = await setup();
    await replace(session, { t: 'level', level }, versioned);
    expect(session.record.design).toEqual(levelBlueprint(level));
    expect(storage.values.get(PARTICIPATION_KEY)).toMatchObject({ actors: [] });
    const recovered = await restore(storage);
    const part = { id: 'new-ramp', kind: 'ramp' as const, x: 330, y: 300, a: 0 };
    expect(await recovered.edit({ t: 'put', part }, undefined, RUN_PEER)).toBe(true);
    await recovered.victory();
    expect(storage.values.has(creditKey(ACTOR))).toBe(false);
    expect(storage.values.get(creditKey(RUN_PEER))).toMatchObject({ completed: [level] });
    expect(await readProfileDeliveries(storage)).toEqual([
      expect.objectContaining({ actor: ACTOR, generation: 1 }),
      expect.objectContaining({ actor: RUN_PEER, generation: 2 }),
    ]);
  });

  it('keeps participation for Reset, which retains the existing design', async () => {
    const { storage, session } = await setup();
    const design = structuredClone(session.record.design);
    await replace(session, { t: 'reset' }, versioned);
    expect(session.record.design).toEqual(design);
    await (await restore(storage)).victory();
    expect(storage.values.get(creditKey(ACTOR))).toMatchObject({ completed: [level] });
    expect(storage.values.has(creditKey(RUN_PEER))).toBe(false);
  });

  it('keeps the old design and participation when mission replacement cannot commit', async () => {
    const { storage, session } = await setup();
    const design = structuredClone(session.record.design);
    storage.fail = true;
    await expect(replace(session, { t: 'level', level }, versioned)).rejects.toThrow('Storage unavailable');
    storage.fail = false;
    const recovered = await restore(storage);
    expect(recovered.record.design).toEqual(design);
    await recovered.victory();
    expect(storage.values.get(creditKey(ACTOR))).toMatchObject({ completed: [level] });
  });
});
