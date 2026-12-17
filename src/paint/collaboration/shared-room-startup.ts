import { SharedRoomFailure } from './room-api';
import { openRoomStorage } from './room-storage';
import { defaultRoomServiceOrigin } from './room-staging-origin';
import type { SharedRoomControlsPort, SharedRecovery } from './shared-room-types';

function newestActive(records: readonly SharedRecovery[]) {
  return records
    .filter((record) => record.active !== false)
    .slice()
    .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))[0];
}

async function resumeV3(port: SharedRoomControlsPort, record: SharedRecovery, alive: () => boolean) {
  if (record.reason || record.generationDraft) return port.recover?.(record.id);
  try {
    await port.resume?.(record.id);
  } catch (error) {
    if (
      !alive() ||
      !(error instanceof SharedRoomFailure) ||
      !['network', 'access', 'generation', 'commit'].includes(error.code)
    )
      throw error;
    await port.recover?.(record.id);
  }
}

export async function startSharedRooms(port: SharedRoomControlsPort, invitation: string | null, alive: () => boolean) {
  if (invitation) {
    if (alive()) await port.join(invitation, { name: 'Guest', color: '#3260cc' });
    return;
  }
  if (port.recoveries) {
    const previous = newestActive(await port.recoveries());
    if (!alive() || !previous) return;
    if (previous.documentVersion === 3) return resumeV3(port, previous, alive);
    if (previous.rejected) await port.recover?.(previous.id);
    else await port.resume?.(previous.id);
    return;
  }
  const origin = defaultRoomServiceOrigin();
  const storage = await openRoomStorage();
  try {
    const records = await storage.list();
    const previous = records
      .filter((record) => record.origin === origin && record.active)
      .sort((a, b) => b.updatedAt - a.updatedAt)[0];
    if (!alive() || !previous) return;
    if (previous.rejected) await port.recover?.(previous.id);
    else await port.resume?.(previous.id);
  } finally {
    storage.close();
  }
}
