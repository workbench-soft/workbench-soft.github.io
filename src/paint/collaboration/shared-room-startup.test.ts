import { describe, expect, it, vi } from 'vitest';
import { SharedRoomFailure } from './room-api';
import { startSharedRooms } from './shared-room-startup';
import type { SharedRecovery, SharedRoomControlsPort } from './shared-room-types';

const recovery = (id: string, updatedAt: number, extra: Partial<SharedRecovery> = {}): SharedRecovery => ({
  id,
  projectName: 'Paint',
  pendingOperations: 0,
  active: true,
  updatedAt,
  ...extra,
});

function controls(records: readonly SharedRecovery[]) {
  const recoveries = vi.fn(async () => records);
  const resume = vi.fn(async () => {});
  const recover = vi.fn(async () => {});
  const join = vi.fn(async () => {});
  return {
    port: { recoveries, resume, recover, join } as unknown as SharedRoomControlsPort,
    recoveries,
    resume,
    recover,
    join,
  };
}

describe('shared room startup recovery', () => {
  it('restores the newest active membership across V2 and V3', async () => {
    const f = controls([
      recovery('old-v2', 10, { documentVersion: 2 }),
      recovery('new-v3', 20, { documentVersion: 3 }),
      recovery('left-v3', 30, { documentVersion: 3, active: false }),
    ]);
    await startSharedRooms(f.port, null, () => true);
    expect(f.resume).toHaveBeenCalledWith('new-v3');
    expect(f.recover).not.toHaveBeenCalled();
  });

  it('opens rejected or pending-generation V3 state as read-only recovery', async () => {
    for (const extra of [
      { reason: 'commit' as const },
      { generationDraft: {} as NonNullable<SharedRecovery['generationDraft']> },
    ]) {
      const f = controls([recovery('v3', 20, { documentVersion: 3, ...extra })]);
      await startSharedRooms(f.port, null, () => true);
      expect(f.recover).toHaveBeenCalledWith('v3');
      expect(f.resume).not.toHaveBeenCalled();
    }
  });

  it('falls back to the exact cached V3 projection after a network failure', async () => {
    const f = controls([recovery('v3', 20, { documentVersion: 3, pendingOperations: 2 })]);
    f.resume.mockRejectedValueOnce(new SharedRoomFailure('network'));
    await startSharedRooms(f.port, null, () => true);
    expect(f.resume).toHaveBeenCalledWith('v3');
    expect(f.recover).toHaveBeenCalledWith('v3');
  });

  it('keeps non-recovery failures visible instead of hiding a live tab conflict', async () => {
    const f = controls([recovery('v3', 20, { documentVersion: 3 })]);
    f.resume.mockRejectedValueOnce(new SharedRoomFailure('tab'));
    await expect(startSharedRooms(f.port, null, () => true)).rejects.toThrow('tab');
    expect(f.recover).not.toHaveBeenCalled();
  });

  it('preserves the V2 rejected-copy and ordinary resume paths', async () => {
    const rejected = controls([recovery('v2', 20, { documentVersion: 2, rejected: true })]);
    await startSharedRooms(rejected.port, null, () => true);
    expect(rejected.recover).toHaveBeenCalledWith('v2');
    const active = controls([recovery('v2', 20, { documentVersion: 2 })]);
    await startSharedRooms(active.port, null, () => true);
    expect(active.resume).toHaveBeenCalledWith('v2');
  });

  it('gives invitations priority and ignores inactive or stale startup work', async () => {
    const invited = controls([recovery('v3', 20, { documentVersion: 3 })]);
    await startSharedRooms(invited.port, 'invite', () => true);
    expect(invited.join).toHaveBeenCalledOnce();
    expect(invited.recoveries).not.toHaveBeenCalled();
    const inactive = controls([recovery('v3', 20, { documentVersion: 3, active: false })]);
    await startSharedRooms(inactive.port, null, () => true);
    expect(inactive.resume).not.toHaveBeenCalled();
    const stale = controls([recovery('v3', 20, { documentVersion: 3 })]);
    await startSharedRooms(stale.port, null, () => false);
    expect(stale.resume).not.toHaveBeenCalled();
  });
});
