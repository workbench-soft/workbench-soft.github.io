import type { ServerMessage } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { readRoomTicket } from './room-session-messages';
import { openRoomSocket } from './room-session-socket';
import type { RoomTransportOptions, RoomTransportState } from './room-session-transport-types';
import type { RoomTransportLifecycle } from './room-session-transport-lifecycle';

export function createRoomReconnect(
  options: RoomTransportOptions,
  runtime: RoomTransportState,
  lifecycle: RoomTransportLifecycle,
  receive: (message: ServerMessage) => Promise<void>,
  pump: () => void,
) {
  const { disconnect, failed } = lifecycle;
  function reconnect(): Promise<void> {
    if (runtime.stopped || options.disabled()) return Promise.reject(new SharedRoomFailure('access'));
    if (runtime.connecting) return runtime.connecting;
    disconnect();
    if (!options.online()) return Promise.reject(new SharedRoomFailure('network'));
    const generation = runtime.epoch;
    const current = () => !runtime.stopped && !options.disabled() && runtime.epoch === generation;
    options.changed('connecting', false);
    runtime.connecting = (async () => {
      const credential = options.cache.record;
      const state = await options.api.room(credential, '/state');
      if (!current()) throw new SharedRoomFailure('network');
      await options.state(state);
      if (!current()) throw new SharedRoomFailure('network');
      const ticket = readRoomTicket(await options.api.room(credential, '/tickets', 'POST'), options.now());
      if (!current()) throw new SharedRoomFailure('network');
      const url = new URL('/v1' + options.api.path(credential, '/socket'), options.api.origin);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      runtime.socket = openRoomSocket({
        url: url.href,
        ticket,
        create: options.create,
        scheduler: options.scheduler,
        message: async (value) => {
          if (current()) await receive(value);
        },
        failed: (error, code) => {
          if (current()) failed(error, code);
        },
      });
      await runtime.socket.ready;
      if (!current()) throw new SharedRoomFailure('network');
      runtime.synced = true;
      runtime.attempts = 0;
      options.changed('connected', true);
      options.republish();
      pump();
    })()
      .catch((error) => {
        if (current()) failed(error);
        throw error;
      })
      .finally(() => {
        if (runtime.epoch === generation) runtime.connecting = undefined;
      });
    return runtime.connecting;
  }
  return reconnect;
}
