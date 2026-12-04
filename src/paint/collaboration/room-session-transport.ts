import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import type { PaintPresence } from './presence-types';
import { createRoomTransportLifecycle } from './room-session-transport-lifecycle';
import { createRoomCommitPump } from './room-session-transport-send';
import { createRoomMessageReceiver } from './room-session-transport-receive';
import { createRoomReconnect } from './room-session-transport-connect';
import type { RoomTransportOptions, RoomTransportState } from './room-session-transport-types';

export function createRoomTransport(options: RoomTransportOptions) {
  const runtime: RoomTransportState = {
    flight: null,
    epoch: 0,
    stopped: false,
    synced: false,
    attempts: 0,
    retry: null,
    pressure: null,
  };
  const lifecycle = createRoomTransportLifecycle(options, runtime, () => reconnect());
  const { disconnect, later, failed } = lifecycle;
  const pump = createRoomCommitPump(options, runtime, failed);
  const receive = createRoomMessageReceiver(options, runtime, pump);
  const reconnect = createRoomReconnect(options, runtime, lifecycle, receive, pump);
  const online = () => {
    if (!runtime.synced) void reconnect().catch(() => {});
  };
  const offline = () => disconnect();
  options.events?.addEventListener('online', online);
  options.events?.addEventListener('offline', offline);
  return {
    reconnect,
    pump,
    retryOffline: () => {
      options.changed('offline', false);
      later();
    },
    presence(presence: PaintPresence | null) {
      if (
        !runtime.synced ||
        !runtime.socket?.open ||
        runtime.socket.buffered > 262_144 ||
        runtime.stopped ||
        options.disabled()
      )
        return;
      const value = { v: 1, type: 'presence', presence };
      if (JSON.stringify(value).length > limits.presenceBytes) return;
      try {
        runtime.socket.send(value);
      } catch {
        failed(new SharedRoomFailure('network'));
      }
    },
    stop() {
      if (runtime.stopped) return;
      runtime.stopped = true;
      disconnect();
      options.events?.removeEventListener('online', online);
      options.events?.removeEventListener('offline', offline);
    },
  };
}
export type RoomTransport = ReturnType<typeof createRoomTransport>;
