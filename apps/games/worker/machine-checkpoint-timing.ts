import { roomEvent } from './kinetic-room-telemetry.ts';
import type { AdmissionPeers } from './machine-peer-admission.ts';
import type { Peer } from './machine-peer-access.ts';
import type { RoomStorage } from './machine-room-storage.ts';

const rooms = new WeakMap<RoomStorage, AdmissionPeers>();
type Source = 'checkpoint' | 'control' | 'room';

export function bindCheckpointTiming(storage: RoomStorage, peers: AdmissionPeers) {
  rooms.set(storage, peers);
}

function occupancy(peers: AdmissionPeers) {
  const people = new Set<string>();
  let anonymous = 0;
  let sockets = 0;
  for (const socket of peers.sockets()) {
    const peer = socket.deserializeAttachment() as Peer | null;
    if (socket.readyState !== 1 || !peer || peer.revoked) continue;
    sockets++;
    if (peer.member) people.add(peer.member.participantId);
    else anonymous++;
  }
  return { sockets, participants: people.size + anonymous, anonymous };
}

export async function timedRoomWrite(
  storage: RoomStorage,
  entries: Record<string, unknown>,
  source: Source,
  checkpoint: boolean,
) {
  const peers = rooms.get(storage);
  if (!peers) return storage.put(entries);
  let counts;
  try {
    counts = occupancy(peers);
  } catch {
    return storage.put(entries);
  }
  const start = Date.now();
  let ok = false;
  try {
    await storage.put(entries);
    ok = true;
  } finally {
    try {
      const writeMs = Math.max(0, Date.now() - start);
      roomEvent(peers, 'room_write', { ...counts, source, checkpoint, writeMs, ok });
    } catch {
      // A logging failure must not change the outcome of a committed write.
    }
  }
}
