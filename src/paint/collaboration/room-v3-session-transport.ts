import type { ServerMessage } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { openRoomSocket, type RoomConnection } from './room-session-socket';
import { roomScheduler } from './room-session-types';
import type { V3SessionOptions } from './room-v3-session-types';
import type { V3SessionResources } from './room-v3-session-resources';

export function createV3SessionTransport(
  options: V3SessionOptions,
  ports: V3SessionResources,
  assertActive: () => void,
  receive: (message: ServerMessage, assertConnection: () => void) => Promise<void>,
  failed: (error: unknown) => void,
) {
  let generation = 0;
  let socket: RoomConnection | undefined;
  function disconnect() {
    generation++;
    socket?.close();
    socket = undefined;
  }
  return {
    disconnect,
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
          await receive(message, assertConnection);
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
