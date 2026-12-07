import { socketProtocol, type ServerMessage } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { readRoomMessage } from './room-session-messages';
import type { RoomScheduler, RoomSocket } from './room-session-types';

export function openRoomSocket(options: {
  url: string;
  ticket: string;
  protocol?: 'paint.v1' | 'paint.v3';
  create: (url: string, protocols: string[]) => RoomSocket;
  scheduler: RoomScheduler;
  message: (message: ServerMessage) => Promise<void>;
  failed: (error: unknown, code?: number) => void;
}) {
  const protocol = options.protocol ?? socketProtocol;
  let socket: RoomSocket;
  try {
    socket = options.create(options.url, [protocol, 'ticket.' + options.ticket]);
  } catch {
    throw new SharedRoomFailure('network');
  }
  let stopped = false,
    initialized = false;
  let received = Promise.resolve();
  let resolveReady: () => void, rejectReady: (error: unknown) => void;
  const ready = new Promise<void>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  const timeout = options.scheduler.schedule(() => fail(new SharedRoomFailure('network')), 15_000);
  function fail(error: unknown, code?: number) {
    if (stopped) return;
    options.failed(error, code);
  }
  const opened = () => {
    if (socket.protocol !== protocol) fail(new TypeError('Unexpected room socket protocol.'));
  };
  const closed = (event: Event) => fail(new SharedRoomFailure('network'), (event as CloseEvent).code);
  const errored = () => fail(new SharedRoomFailure('network'));
  const message = (event: Event) => {
    received = received
      .then(async () => {
        if (stopped) return;
        const value = readRoomMessage((event as MessageEvent).data);
        if (!initialized && value.type !== 'state' && value.type !== 'access-denied')
          throw new TypeError('Room state must precede updates.');
        await options.message(value);
        if (stopped) return;
        if (!initialized) {
          initialized = true;
          options.scheduler.cancel(timeout);
          resolveReady();
        }
      })
      .catch((error) => {
        if (!stopped) fail(error);
      });
  };
  socket.addEventListener('open', opened);
  socket.addEventListener('close', closed);
  socket.addEventListener('error', errored);
  socket.addEventListener('message', message);
  if (socket.readyState === 1)
    void Promise.resolve().then(() => {
      if (!stopped) opened();
    });
  return {
    ready,
    get open() {
      return !stopped && socket.readyState === 1;
    },
    get buffered() {
      return socket.bufferedAmount;
    },
    send: (value: unknown) => socket.send(JSON.stringify(value)),
    close() {
      if (stopped) return;
      stopped = true;
      options.scheduler.cancel(timeout);
      socket.removeEventListener('open', opened);
      socket.removeEventListener('close', closed);
      socket.removeEventListener('error', errored);
      socket.removeEventListener('message', message);
      try {
        socket.close(1000, 'Session ended');
      } catch {}
      rejectReady(new SharedRoomFailure('network'));
    },
  };
}
export type RoomConnection = ReturnType<typeof openRoomSocket>;
