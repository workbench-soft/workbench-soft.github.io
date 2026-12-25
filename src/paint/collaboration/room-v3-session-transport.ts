import type { ServerMessage } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { openRoomSocket, type RoomConnection } from './room-session-socket';
import { roomScheduler } from './room-session-types';
import type { V3SessionOptions } from './room-v3-session-types';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionState } from './room-v3-session-state';
import { createV3SessionPresence } from './room-v3-session-presence';

export function createV3SessionTransport(
  options: V3SessionOptions,
  ports: V3SessionResources,
  state: V3SessionState,
  assertActive: () => void,
  receive: (message: ServerMessage, assertConnection: () => void) => Promise<void>,
  failed: (error: unknown) => void,
) {
  let generation = 0;
  let socket: RoomConnection | undefined;
  let ready = false;
  const presence = createV3SessionPresence(state, () => (ready ? socket : undefined), failed);
  function disconnect() {
    generation++;
    ready = false;
    socket?.close();
    socket = undefined;
    presence.clearRemote();
  }
  return {
    disconnect,
    awareness: presence.awareness,
    dispose: presence.dispose,
    async connect() {
      disconnect();
      const captured = generation;
      const assertConnection = () => {
        assertActive();
        if (captured !== generation) throw new SharedRoomFailure('network');
      };
      const connection = await ports.api.connection(ports.credential);
      assertConnection();
      socket = openRoomSocket({
        url: connection.url,
        ticket: connection.ticket,
        protocol: 'paint.v3',
        create: options.websocket ?? ((url, protocols) => new WebSocket(url, protocols)),
        scheduler: options.scheduler ?? roomScheduler,
        message: async (message) => {
          assertConnection();
          if (message.type === 'access-denied') throw new SharedRoomFailure('access');
          if (message.type === 'presence' || message.type === 'leave') {
            presence.receive(message);
            return;
          }
          // A service that does not know this tool yet refuses the sample. The room itself is fine.
          if (message.type === 'reject' && message.reason === 'invalid-presence') return;
          if (message.type === 'generation' && message.documentVersion === 3 && message.epoch > options.epoch)
            throw new SharedRoomFailure('generation');
          await receive(message, assertConnection);
          assertConnection();
          if (message.type === 'state') {
            // The state envelope has been admitted. Validate coordinates against
            // the actual canvas, not the provisional pre-decode dimensions.
            presence.replace(message.participants);
            ready = true;
            if (presence.awareness.getStates().has(0)) presence.republish();
          }
        },
        failed(error, code) {
          if (captured !== generation) return;
          disconnect();
          failed(code === 1008 ? new SharedRoomFailure('access') : error);
        },
      });
      await socket.ready;
      assertConnection();
    },
  };
}
