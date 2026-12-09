import { openRoomStorage } from './room-storage';
import { defaultRoomServiceOrigin } from './room-staging-origin';
import type { SharedRoomControlsPort } from './shared-room-types';

export async function startSharedRooms(port: SharedRoomControlsPort, invitation: string | null, alive: () => boolean) {
  if (invitation) {
    if (alive()) await port.join(invitation, { name: 'Guest', color: '#3260cc' });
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
