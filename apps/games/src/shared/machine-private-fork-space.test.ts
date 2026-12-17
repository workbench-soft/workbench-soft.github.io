import { describe, expect, it } from 'vitest';
import { bootstrapFork } from '../../worker/machine-private-fork.ts';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import { blankWorkshopBackup } from '../kinetic/starter-examples.ts';
import { newDraft } from '../kinetic/local-draft-record.ts';
import { blueprintForkPayload, decodeBackup } from './machine-blueprint-backup.ts';
import { CAMPAIGN_SERIES } from './machine-campaign-series.ts';
import { levelBlueprint } from './machine-levels.ts';
import { request, setup } from './machine-private-fork-fixture.ts';

describe('Separate 2D and 3D workshops', () => {
  it.each(['planar', 'spatial'] as const)('saves and opens a blank %s world locally and online', async (space) => {
    const backup = blankWorkshopBackup('Workshop', space, 1000);
    expect(newDraft(backup).backup).toEqual(backup);
    const payload = blueprintForkPayload(backup);
    expect(payload.schemaVersion).toBe(space === 'spatial' ? 2 : 1);
    const { members, session, storage } = await setup();
    expect((await bootstrapFork(request(payload), members, session)).status).toBe(201);
    expect(session.record.design).toEqual(backup.design);
    const restored = new MachineRoomSession(storage);
    await restored.load();
    expect(restored.record.design).toEqual(backup.design);
    expect(restored.record.level).toBe(-1);
  });

  it('opens the first real 3D mission without mistaking the backup version for the wire version', async () => {
    const level = CAMPAIGN_SERIES.find(({ id }) => id === 'depth')!.missions[0]!.id;
    const backup = decodeBackup({
      ...blankWorkshopBackup('Mission', 'spatial', 1000),
      level,
      design: levelBlueprint(level),
    });
    const { members, session } = await setup();
    expect((await bootstrapFork(request(blueprintForkPayload(backup)), members, session)).status).toBe(201);
    expect(session.record.level).toBe(level);
    expect(session.record.design.space).toBe('spatial');
  });
});
