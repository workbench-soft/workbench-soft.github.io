import { vi } from 'vitest';
import { MachinePeers } from './machine-peers.ts';
import type { Peer } from './machine-peer-access.ts';
import type { RoomRole } from './machine-member-capability.ts';

export type Packet = Record<string, unknown> & { t: string };

const id = (ws: WebSocket) => (ws.deserializeAttachment() as Peer).id;

// Fake sockets and a storage spy: presence must relay without a Durable Object write.
export function presenceRoom() {
  const sockets: WebSocket[] = [];
  const sent: { ws: WebSocket; packet: Packet }[] = [];
  const storage = {
    put: vi.fn<() => void>(),
    delete: vi.fn<() => void>(),
    get: vi.fn<() => void>(),
    transaction: vi.fn<() => void>(),
  };
  const peers = new MachinePeers({
    storage,
    getWebSockets: () => sockets,
    acceptWebSocket: (ws: WebSocket) => sockets.push(ws),
  } as unknown as DurableObjectState);
  function join(role: RoomRole = 'editor', participantId: string = crypto.randomUUID()) {
    let attachment: Peer | null = null;
    const ws = {
      readyState: 1,
      deserializeAttachment: () => attachment,
      serializeAttachment: (value: Peer) => {
        attachment = structuredClone(value);
      },
      send: (value: string) => sent.push({ ws, packet: JSON.parse(value) as Packet }),
      close: () => {},
    } as unknown as WebSocket;
    peers.accept(ws, { role, participantId });
    return ws;
  }
  const say = (ws: WebSocket, value: unknown) =>
    peers.parse(ws, typeof value === 'string' ? value : JSON.stringify(value));
  const received = (ws: WebSocket, t = 'presence') =>
    sent.filter((item) => item.ws === ws && item.packet.t === t).map((item) => item.packet);
  return { peers, sockets, sent, storage, join, id, say, received };
}

export const claim = (selected: string[], dragging?: string) => ({ t: 'presence', v: 1, selected, dragging });
