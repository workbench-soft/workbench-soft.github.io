import type { MachinePeers } from './machine-peers.ts';
import type { Peer } from './machine-peer-access.ts';

// Viewers can observe, but cannot authorize spending the shared run budget.
// Legacy anonymous editors retain their existing play permissions.
export function hasActivePlayers(peers: Pick<MachinePeers, 'sockets'>) {
  return peers.sockets().some((ws) => (ws.deserializeAttachment() as Peer).member?.role !== 'viewer');
}
