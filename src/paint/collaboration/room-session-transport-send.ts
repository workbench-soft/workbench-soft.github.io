import { SharedRoomFailure } from './room-api';
import { encodeRoomBytes } from './room-bytes';
import type { RoomTransportOptions, RoomTransportState } from './room-session-transport-types';

export function createRoomCommitPump(
  options: RoomTransportOptions,
  runtime: RoomTransportState,
  failed: (error: unknown, code?: number) => void,
) {
  function pump() {
    if (runtime.stopped || options.disabled() || !runtime.synced || !runtime.socket?.open || runtime.flight) return;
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
    if (runtime.socket.buffered > 262_144) {
      if (runtime.pressure === null)
        runtime.pressure = options.scheduler.schedule(() => {
          runtime.pressure = null;
          pump();
        }, 50);
      return;
    }
    runtime.flight = { id: entry.id, acknowledging: false, sent: false };
    const generation = runtime.epoch;
    const send = () => {
      if (
        generation !== runtime.epoch ||
        runtime.stopped ||
        options.disabled() ||
        !runtime.socket?.open ||
        runtime.flight?.id !== entry.id
      )
        return;
      if (runtime.socket.buffered > 262_144) {
        runtime.flight = null;
        pump();
        return;
      }
      try {
        if (options.role() === 'viewer') throw new SharedRoomFailure('access');
        runtime.flight.sent = true;
        runtime.socket.send({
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
      runtime.preparation = new AbortController();
      void options.prepare(entry, runtime.preparation.signal).then(send, (error) => {
        if (generation === runtime.epoch && !runtime.stopped && !options.disabled()) failed(error);
      });
    }
  }
  return pump;
}
