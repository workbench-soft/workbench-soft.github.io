import { describe, expect, it } from 'vitest';
import { bootstrapFork } from '../../worker/machine-private-fork.ts';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import { RUN_CONTROLS_KEY, decodeRunControls } from '../../worker/machine-run-control-record.ts';
import { starterBlueprint, starterExamples } from '../kinetic/starter-examples.ts';
import { blueprintHash } from './machine-checkpoint.ts';
import { request, setup } from './machine-private-fork-fixture.ts';

const hooks = {
  hasPeers: () => true,
  broadcast: () => undefined,
  changed: () => undefined,
  victory: () => undefined,
};

describe('Kinetic first run after private fork', () => {
  it.each([...starterExamples, 'blank' as const])('starts %s without resetting the imported design', async (example) => {
    const { members, session, storage } = await setup();
    const backup = starterBlueprint(example === 'blank' ? 'gravity' : example, 1000);
    if (example === 'blank') backup.design = { parts: [], links: [] };
    expect((await bootstrapFork(request(backup), members, session)).status).toBe(201);
    expect(session.controls.available).toBe(true);
    const saved = decodeRunControls((await storage.get([RUN_CONTROLS_KEY])).get(RUN_CONTROLS_KEY));
    expect(saved).toMatchObject({
      blueprintHash: await blueprintHash(session.record),
      designRev: 0,
      controlRev: 0,
      receipts: [],
    });

    const restored = new MachineRoomSession(storage);
    await restored.load();
    expect(restored.controls.available).toBe(true);
    expect(restored.record.design).toEqual(backup.design);
    try {
      expect(await restored.transport({ t: 'play' }, hooks)).toBe(true);
      expect(restored.sim.phase).toBe('running');
      expect(restored.record.rev).toBe(0);
      expect(restored.record.design).toEqual(backup.design);
    } finally {
      await restored.pause();
    }
  });

  it('recovers an untouched legacy fork but never replaces metadata for a prior run', async () => {
    const { members, session, storage } = await setup();
    const initial = (await storage.get([RUN_CONTROLS_KEY])).get(RUN_CONTROLS_KEY);
    const stale = decodeRunControls(initial);
    expect(stale).toBeDefined();
    const backup = starterBlueprint('gravity', 1000);
    expect((await bootstrapFork(request(backup), members, session)).status).toBe(201);
    await storage.put({ [RUN_CONTROLS_KEY]: initial });
    const restored = new MachineRoomSession(storage);
    await restored.load();
    expect(restored.controls.available).toBe(true);
    expect(restored.record.design).toEqual(backup.design);
    expect((await storage.get([RUN_CONTROLS_KEY])).get(RUN_CONTROLS_KEY)).toMatchObject({
      blueprintHash: await blueprintHash(restored.record),
    });
    const priorRun = { ...stale!, controlRev: 1 };
    await storage.put({ [RUN_CONTROLS_KEY]: priorRun });
    const disputed = new MachineRoomSession(storage);
    await disputed.load();
    expect(disputed.controls.available).toBe(false);
    expect((await storage.get([RUN_CONTROLS_KEY])).get(RUN_CONTROLS_KEY)).toEqual(priorRun);
  });
});
