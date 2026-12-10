import { describe, expect, it } from 'vitest';
import { currentMissionProgressIdentity } from '../src/shared/machine-mission-progress.ts';
import { newCampaignRecord } from '../src/kinetic/campaign-notebook-record.ts';
import type { ProgressBackup } from '../src/kinetic/progress-backup-record.ts';
import { DeliveryStorage } from './machine-profile-delivery-fixture.ts';
import { PROFILE_PERSONAL_KEY, ProfileErasedError, ProfilePersonal } from './machine-profile-personal.ts';
import { PROFILE_ERASURE_KEY } from './machine-profile-erasure-marker.ts';
import { PROFILE_CREDITS_KEY } from './machine-profile-progress.ts';
import { personalSyncResponse } from './machine-profile-personal-http.ts';

async function documents() {
  const first = (await currentMissionProgressIdentity(-2))!;
  const second = (await currentMissionProgressIdentity(-3))!;
  const base = { kind: 'kinetic-personal-progress', schemaVersion: 1, catalogVersion: 1 } as const;
  const deviceA: ProgressBackup = {
    ...base,
    savedAt: 10,
    completed: [{ level: -2, identities: [first] }],
    notebook: [{ ...newCampaignRecord(first), completed: true, attempts: 3, bestParts: 5 }],
  };
  const deviceB: ProgressBackup = {
    ...base,
    savedAt: 20,
    completed: [{ level: -3, identities: [second] }],
    notebook: [{ ...newCampaignRecord(first), completed: true, attempts: 1, bestParts: 2 }],
  };
  return { deviceA, deviceB };
}

const post = (body: string) => new Request('https://p.test/', { method: 'POST', body });

class CountingStorage extends DeliveryStorage {
  writes = 0;
  override async put(entries: Record<string, unknown>) {
    this.writes++;
    return super.put(entries);
  }
}

describe('Authenticated personal progress sync', () => {
  it('merges two devices by completion identity and better result, and stays separate from verified credits', async () => {
    const { deviceA, deviceB } = await documents();
    const storage = new CountingStorage();
    const personal = new ProfilePersonal(storage);
    await personal.sync(deviceA, 100);
    const merged = await personal.sync(deviceB, 200);
    expect(merged.completed.map((entry) => entry.level)).toEqual([-3, -2]);
    expect(merged.notebook).toHaveLength(1);
    expect(merged.notebook[0]).toMatchObject({ attempts: 3, bestParts: 2, completed: true });
    expect((await new ProfilePersonal(storage).sync(deviceA, 300)).completed).toHaveLength(2);
    expect((await storage.get([PROFILE_CREDITS_KEY])).size).toBe(0);
    expect(JSON.stringify(merged)).not.toMatch(/room-credit|verified/);
  });

  it('writes only when the merged content changes', async () => {
    const { deviceA } = await documents();
    const storage = new CountingStorage();
    const personal = new ProfilePersonal(storage);
    await personal.sync(deviceA, 100);
    const stored = (await storage.get([PROFILE_PERSONAL_KEY])).get(PROFILE_PERSONAL_KEY);
    const writes = storage.writes;
    expect(writes).toBeGreaterThan(0);
    expect(await personal.sync({ ...deviceA, savedAt: 999 }, 500)).toEqual(stored);
    expect(storage.writes).toBe(writes);
  });

  it('rejects malformed or forged documents and refuses an erased profile', async () => {
    const { deviceA } = await documents();
    const storage = new CountingStorage();
    const personal = new ProfilePersonal(storage);
    await expect(personal.sync({ ...deviceA, schemaVersion: 2 })).rejects.toThrow(/invalid/i);
    await expect(personal.sync({ ...deviceA, completed: [{ level: 'x', identities: [] }] })).rejects.toThrow(
      /invalid/i,
    );
    await expect(personal.sync('{}')).rejects.toThrow(/invalid/i);
    expect(storage.writes).toBe(0);
    await storage.put({ [PROFILE_ERASURE_KEY]: true });
    await expect(personal.sync(deviceA)).rejects.toBeInstanceOf(ProfileErasedError);
  });

  it('answers HTTP sync with the merged document, 400 for invalid input and 410 after erasure', async () => {
    const { deviceA } = await documents();
    const storage = new CountingStorage();
    const personal = new ProfilePersonal(storage);
    const ok = await personalSyncResponse(post(JSON.stringify({ progress: deviceA })), personal);
    expect(ok.status).toBe(200);
    expect(ok.headers.get('Cache-Control')).toBe('no-store');
    expect(((await ok.json()) as { progress: ProgressBackup }).progress.completed).toEqual(deviceA.completed);
    expect((await personalSyncResponse(post('not json'), personal)).status).toBe(400);
    expect((await personalSyncResponse(post(JSON.stringify({ progress: 1 })), personal)).status).toBe(400);
    expect((await personalSyncResponse(post('x'.repeat(2 * 1024 * 1024)), personal)).status).toBe(413);
    await storage.put({ [PROFILE_ERASURE_KEY]: true });
    expect((await personalSyncResponse(post(JSON.stringify({ progress: deviceA })), personal)).status).toBe(410);
  });
});
