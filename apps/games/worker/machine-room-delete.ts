import type { MachinePeers } from './machine-peers.ts';
import { revokePeer } from './machine-peer-access.ts';
import { privateMember } from './machine-private-admission.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { RoomParts } from './machine-room-load.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { RoomStorage } from './machine-room-storage.ts';

/** Stays after everything else is gone, so an old link can never start the room again. */
const DELETED_KEY = 'room-deleted-v1';
type Storage = RoomStorage & { deleteAll(): Promise<void> };
const headers = { 'cache-control': 'no-store' };

const deletedResponse = () => new Response('room-deleted', { status: 410, headers });
export const isDeleteRequest = (request: Request) =>
  /^\/games\/ws\/machine-private\/[a-f0-9]{24}\/delete$/.test(new URL(request.url).pathname);
const roomDeleted = async (storage: RoomStorage) => (await storage.get([DELETED_KEY])).has(DELETED_KEY);

/** PRG04: only the owner of a private room deletes it. Results already on a player's device stay there. */
export async function deleteRoomResponse(
  request: Request,
  members: RoomMembers,
  peers: Pick<MachinePeers, 'sockets'>,
  session: Pick<MachineRoomSession, 'pause' | 'sim'>,
  storage: Storage,
): Promise<Response> {
  if (request.method !== 'POST' || (await privateMember(request, members))?.role !== 'owner')
    return new Response('denied', { status: 403, headers });
  // A run would write checkpoints after the wipe. A failed save leaves the room as it was.
  if (session.sim.running) await session.pause();
  await storage.deleteAll();
  await storage.put({ [DELETED_KEY]: true });
  for (const ws of peers.sockets()) revokePeer(ws);
  return new Response(null, { status: 204, headers });
}

/** Whether this room object is gone, and the answer to a request for or after its deletion. */
export class RoomDeletion {
  gone = false;
  constructor(private readonly storage: Storage) {}

  async start(load: () => Promise<void>) {
    this.gone = await roomDeleted(this.storage);
    if (!this.gone) await load();
  }

  async answer(request: Request, room: Pick<RoomParts, 'members' | 'peers' | 'session'>) {
    if (this.gone) return deletedResponse();
    if (!isDeleteRequest(request)) return;
    const response = await deleteRoomResponse(request, room.members, room.peers, room.session, this.storage);
    this.gone = response.ok;
    return response;
  }
}
