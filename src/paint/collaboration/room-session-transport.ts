import { limits, type ServerMessage } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure, type RoomApi } from './room-api';
import { encodeRoomBytes } from './room-bytes';
import type { PaintPresence } from './presence-types';
import type { SharedRole } from './editor-port';
import type { RoomSessionCache } from './room-session-cache';
import { readRoomTicket } from './room-session-messages';
import { openRoomSocket, type RoomConnection } from './room-session-socket';
import { RoomGenerationChanged } from './room-load-identity';
import type { RoomPauseReason, RoomScheduler, RoomSocket } from './room-session-types';
import type { PendingRoomUpdate } from './room-storage-types';

export function createRoomTransport(options: {
  api: RoomApi;
  cache: RoomSessionCache;
  scheduler: RoomScheduler;
  now: () => number;
  online: () => boolean;
  create: (url: string, protocols: string[]) => RoomSocket;
  events?: Pick<EventTarget, 'addEventListener' | 'removeEventListener'>;
  disabled: () => boolean;
  role: () => SharedRole;
  pause: (reason: RoomPauseReason) => Promise<void>;
  generation: (epoch: number) => Promise<void>;
  prepare?: (entry: PendingRoomUpdate, signal: AbortSignal) => Promise<void>;
  state: (value: unknown) => Promise<void>;
  update: (value: Extract<ServerMessage, { type: 'update' }>) => Promise<void>;
  acknowledge: (id: string, revision: number) => Promise<void>;
  presence: (value: Extract<ServerMessage, { type: 'presence' | 'leave' }>) => void;
  clearPresence: () => void;
  republish: () => void;
  changed: (connection: 'connecting' | 'connected' | 'offline', synced: boolean) => void;
}) {
  let socket: RoomConnection | undefined, connecting: Promise<void> | undefined;
  let flight: { id: string; acknowledging: boolean; sent: boolean } | null = null;
  let preparation: AbortController | undefined;
  let epoch = 0,
    stopped = false,
    synced = false,
    attempts = 0;
  let retry: unknown = null,
    pressure: unknown = null;
  const cancelTimers = () => {
    if (retry !== null) options.scheduler.cancel(retry);
    if (pressure !== null) options.scheduler.cancel(pressure);
    retry = pressure = null;
  };
  const disconnect = () => {
    epoch++;
    synced = false;
    flight = null;
    preparation?.abort();
    preparation = undefined;
    cancelTimers();
    socket?.close();
    socket = undefined;
    options.clearPresence();
    options.changed('offline', false);
  };
  const later = () => {
    if (stopped || options.disabled() || !options.online() || retry !== null) return;
    retry = options.scheduler.schedule(
      () => {
        retry = null;
        void reconnect().catch(() => {});
      },
      Math.min(30_000, 1000 * 2 ** Math.min(attempts++, 5)),
    );
  };
  const failed = (error: unknown, code?: number) => {
    if (stopped || options.disabled()) return;
    disconnect();
    if (error instanceof RoomGenerationChanged) void options.generation(error.latestEpoch).catch(() => {});
    else if (error instanceof SharedRoomFailure && error.code === 'storage')
      void options.pause('storage').catch(() => {});
    else if (
      (code !== undefined && code >= 4400 && code < 4500) ||
      (error instanceof SharedRoomFailure && error.code === 'access')
    )
      void options.pause('access').catch(() => {});
    else if (
      !(error instanceof SharedRoomFailure) ||
      error.code !== 'network' ||
      [1002, 1003, 1007, 1009].includes(code ?? 0)
    )
      void options.pause('commit').catch(() => {});
    else later();
  };
  function pump() {
    if (stopped || options.disabled() || !synced || !socket?.open || flight) return;
    const entry = options.cache.record.pending[0];
    if (!entry || !options.cache.persisted(entry.id)) return;
    try {
      if (options.role() === 'viewer') {
        void options.pause('access').catch(() => {});
        return;
      }
    } catch {
      void options.pause('access').catch(() => {});
      return;
    }
    if (socket.buffered > 262_144) {
      if (pressure === null)
        pressure = options.scheduler.schedule(() => {
          pressure = null;
          pump();
        }, 50);
      return;
    }
    flight = { id: entry.id, acknowledging: false, sent: false };
    const generation = epoch;
    const send = () => {
      if (generation !== epoch || stopped || options.disabled() || !socket?.open || flight?.id !== entry.id) return;
      if (socket.buffered > 262_144) {
        flight = null;
        pump();
        return;
      }
      try {
        if (options.role() === 'viewer') throw new SharedRoomFailure('access');
        flight.sent = true;
        socket.send({
          v: 1,
          type: 'commit',
          id: entry.id,
          update: encodeRoomBytes(entry.update),
          ...(entry.epoch !== undefined ? { epoch: entry.epoch } : {}),
          ...(entry.expectedRevision !== undefined ? { expectedRevision: entry.expectedRevision } : {}),
          ...(entry.guards ? { guards: structuredClone(entry.guards) } : {}),
        });
      } catch (error) {
        failed(error instanceof SharedRoomFailure ? error : new SharedRoomFailure('network'));
      }
    };
    if (!options.prepare) send();
    else {
      preparation = new AbortController();
      void options.prepare(entry, preparation.signal).then(send, (error) => {
        if (generation === epoch && !stopped && !options.disabled()) failed(error);
      });
    }
  }
  const receive = async (message: ServerMessage) => {
    if (message.type === 'state') return options.state(message);
    if (message.type === 'access-denied') return options.pause('access');
    if (message.type === 'presence' || message.type === 'leave') {
      options.presence(message);
      return;
    }
    if (message.type === 'generation') {
      if (options.cache.record.documentVersion !== 2) throw new SharedRoomFailure('operation');
      if (message.epoch > options.cache.record.epoch!) return options.generation(message.epoch);
      if (message.epoch !== options.cache.record.epoch || message.revision > options.cache.record.revision)
        throw new SharedRoomFailure('operation');
      return;
    }
    if (message.type === 'ack' && (!flight || !flight.sent || flight.id !== message.id || flight.acknowledging)) return;
    if (message.type !== 'reject' || message.id === '' || message.id === flight?.id) {
      if (options.cache.record.documentVersion === 2) {
        if (message.epoch === undefined || message.epoch < options.cache.record.epoch!)
          throw new SharedRoomFailure('operation');
        if (message.epoch > options.cache.record.epoch!) return options.generation(message.epoch);
      } else if (message.epoch !== undefined) throw new SharedRoomFailure('operation');
    }
    if (message.type === 'reject') {
      if (message.id === '' || flight?.id === message.id) await options.pause('commit');
      return;
    }
    if (message.type === 'update') {
      if (message.revision <= options.cache.record.revision) return;
      if (message.revision !== options.cache.record.revision + 1) throw new SharedRoomFailure('network');
      return options.update(message);
    }
    if (!flight || flight.id !== message.id || flight.acknowledging) return;
    if (message.revision > options.cache.record.revision + 1) throw new SharedRoomFailure('network');
    flight.acknowledging = true;
    await options.acknowledge(message.id, message.revision);
    flight = null;
    pump();
  };
  function reconnect(): Promise<void> {
    if (stopped || options.disabled()) return Promise.reject(new SharedRoomFailure('access'));
    if (connecting) return connecting;
    disconnect();
    if (!options.online()) return Promise.reject(new SharedRoomFailure('network'));
    const generation = epoch;
    const current = () => !stopped && !options.disabled() && epoch === generation;
    options.changed('connecting', false);
    connecting = (async () => {
      const credential = options.cache.record;
      const state = await options.api.room(credential, '/state');
      if (!current()) throw new SharedRoomFailure('network');
      await options.state(state);
      if (!current()) throw new SharedRoomFailure('network');
      const ticket = readRoomTicket(await options.api.room(credential, '/tickets', 'POST'), options.now());
      if (!current()) throw new SharedRoomFailure('network');
      const url = new URL('/v1' + options.api.path(credential, '/socket'), options.api.origin);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      socket = openRoomSocket({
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
      await socket.ready;
      if (!current()) throw new SharedRoomFailure('network');
      synced = true;
      attempts = 0;
      options.changed('connected', true);
      options.republish();
      pump();
    })()
      .catch((error) => {
        if (current()) failed(error);
        throw error;
      })
      .finally(() => {
        connecting = undefined;
      });
    return connecting;
  }
  const online = () => {
    if (!synced) void reconnect().catch(() => {});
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
      if (!synced || !socket?.open || socket.buffered > 262_144 || stopped || options.disabled()) return;
      const value = { v: 1, type: 'presence', presence };
      if (JSON.stringify(value).length > limits.presenceBytes) return;
      try {
        socket.send(value);
      } catch {
        failed(new SharedRoomFailure('network'));
      }
    },
    stop() {
      if (stopped) return;
      stopped = true;
      disconnect();
      options.events?.removeEventListener('online', online);
      options.events?.removeEventListener('offline', offline);
    },
  };
}
