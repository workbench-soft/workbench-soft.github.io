import { forgetCampaignRoom } from './campaign-session.ts';
import { roomEndpoint } from './room-address.ts';
import { openRecentProjects } from './recent-project-storage.ts';
import { forgetRoom } from './room-resume.ts';

/** Deletes the room for everyone. A room that is already gone counts as deleted, so a retry is safe. */
export async function deleteRoom(room: string, request: typeof fetch = fetch) {
  const response = await request(roomEndpoint(room) + '/delete', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok && response.status !== 410) throw new Error('room-delete:' + response.status);
  await forgetDeletedRoom(room);
}

export async function forgetDeletedRoom(room: string) {
  forgetRoom(room);
  forgetCampaignRoom(room);
  try {
    const db = await openRecentProjects();
    await db.forget(room).finally(() => db.close());
  } catch {
    // The list entry stays; opening it says that the room was deleted.
  }
}
