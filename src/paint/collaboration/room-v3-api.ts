import { createRoomApi, type RoomCredential } from './room-api';
import type { RoomHttpOptions } from './room-http';
import { readRoomTicket } from './room-session-messages';
import { readRoomV3State, type RoomV3Identity } from './room-v3-state';

// Keep the existing v1/v2 API unchanged. Explicit callers negotiate v3 on
// every HTTP request, including private asset access and ticket issuance.
export function createRoomV3Api(options: Omit<RoomHttpOptions, 'documentVersion'> = {}) {
  const api = createRoomApi({ ...options, documentVersion: 3 });
  return {
    ...api,
    reserve(credential: RoomCredential, name: string) {
      api.path(credential);
      return api.json('/rooms', 'POST', {
        v: 1,
        room: credential.room,
        token: credential.token,
        name,
        documentVersion: 3,
      });
    },
    async state(credential: RoomCredential, expected: Omit<RoomV3Identity, 'room'>) {
      return readRoomV3State(await api.room(credential, '/state'), { ...expected, room: credential.room });
    },
    async connection(credential: RoomCredential, now = Date.now()) {
      const ticket = readRoomTicket(await api.room(credential, '/tickets', 'POST'), now);
      const url = new URL('/v1' + api.path(credential, '/socket'), api.origin);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      return { url: url.href, ticket, protocols: ['paint.v3', 'ticket.' + ticket] };
    },
  };
}
