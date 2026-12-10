import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it, vi } from 'vitest';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { openPersonalProgress } from './personal-progress-storage.ts';
import { collectProgressBackup } from './progress-backup-storage.ts';
import { mergeProgressDocuments } from './progress-sync-merge.ts';
import type { ProgressBackup } from './progress-backup-record.ts';
import { syncProfileProgress } from './profile-progress-sync.ts';

const PROFILE = 'b'.repeat(32);

// A fake profile service that keeps one merged document, like the Worker.
function profileService() {
  let stored: ProgressBackup | undefined;
  const bodies: unknown[] = [];
  const request = vi.fn<(path: string | URL | Request, init?: RequestInit) => Promise<Response>>(
    async (_path, init) => {
      const body = JSON.parse(String(init?.body));
      bodies.push(body);
      if (body.expectedProfileId !== PROFILE) return new Response('changed', { status: 409 });
      stored = mergeProgressDocuments(stored, body.progress, Date.now()).value;
      return Response.json({ progress: stored });
    },
  ) as unknown as typeof fetch;
  return { request, bodies, stored: () => stored };
}

async function complete(factory: IDBFactory, level: number) {
  const progress = await openPersonalProgress(factory);
  try {
    await progress.record(level);
  } finally {
    progress.close();
  }
}

describe('Personal progress sync between two signed-in devices', () => {
  it('shows progress from device A on device B and keeps both histories', async () => {
    const service = profileService();
    const deviceA = new IDBFactory();
    const deviceB = new IDBFactory();
    await complete(deviceA, -2);
    await complete(deviceB, -3);
    expect(await syncProfileProgress(PROFILE, { request: service.request, factory: deviceA })).toEqual({
      kind: 'synced',
      completed: 1,
      changed: false,
    });
    const second = await syncProfileProgress(PROFILE, { request: service.request, factory: deviceB });
    expect(second).toEqual({ kind: 'synced', completed: 2, changed: true });
    expect(
      (await collectProgressBackup(deviceB)).completed.map((entry) => entry.level).toSorted((a, b) => a - b),
    ).toEqual([-3, -2]);
    await syncProfileProgress(PROFILE, { request: service.request, factory: deviceA });
    expect(
      (await collectProgressBackup(deviceA)).completed.map((entry) => entry.level).toSorted((a, b) => a - b),
    ).toEqual([-3, -2]);
    const identity = (await currentMissionProgressIdentity(-2))!;
    expect(service.stored()?.completed.find((entry) => entry.level === -2)?.identities).toEqual([identity]);
    expect(JSON.stringify(service.bodies)).not.toMatch(/room-credit|participantId|token/);
  });

  it('reports session changes, oversize progress and failures without touching local data', async () => {
    const factory = new IDBFactory();
    await complete(factory, -2);
    const before = (await collectProgressBackup(factory)).completed;
    for (const [status, kind] of [
      [409, 'session-changed'],
      [413, 'too-large'],
      [503, 'failed'],
    ] as const) {
      const request = (async () => new Response('', { status })) as unknown as typeof fetch;
      expect(await syncProfileProgress(PROFILE, { request, factory })).toEqual({ kind });
    }
    const forged = (async () => Response.json({ progress: { kind: 'other' } })) as unknown as typeof fetch;
    await expect(syncProfileProgress(PROFILE, { request: forged, factory })).rejects.toThrow(/invalid/i);
    expect((await collectProgressBackup(factory)).completed).toEqual(before);
  });
});
