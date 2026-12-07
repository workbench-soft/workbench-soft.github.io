import type { ServerMessage } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import type { RoomTransportOptions, RoomTransportState } from './room-session-transport-types';

export function createRoomMessageReceiver(
  options: RoomTransportOptions,
  runtime: RoomTransportState,
  pump: () => void,
) {
  const receive = async (message: ServerMessage) => {
    if (message.type === 'state') return options.state(message);
    if (message.type === 'access-denied') return options.pause('access');
    if (message.type === 'presence' || message.type === 'leave') {
      options.presence(message);
      return;
    }
    if (message.type === 'generation') {
      if (options.cache.record.documentVersion !== 2 || message.documentVersion !== 2)
        throw new SharedRoomFailure('operation');
      if (message.epoch > options.cache.record.epoch!) return options.generation(message.epoch);
      if (message.epoch !== options.cache.record.epoch || message.revision > options.cache.record.revision)
        throw new SharedRoomFailure('operation');
      return;
    }
    if (
      message.type === 'ack' &&
      (!runtime.flight || !runtime.flight.sent || runtime.flight.id !== message.id || runtime.flight.acknowledging)
    )
      return;
    if (message.type !== 'reject' || message.id === '' || message.id === runtime.flight?.id) {
      if (options.cache.record.documentVersion === 2) {
        if (message.epoch === undefined || message.epoch < options.cache.record.epoch!)
          throw new SharedRoomFailure('operation');
        if (message.epoch > options.cache.record.epoch!) return options.generation(message.epoch);
      } else if (message.epoch !== undefined) throw new SharedRoomFailure('operation');
    }
    if (message.type === 'reject') {
      if (message.id === '' || runtime.flight?.id === message.id) await options.pause('commit');
      return;
    }
    if (message.type === 'update') {
      if (message.revision <= options.cache.record.revision) return;
      if (message.revision !== options.cache.record.revision + 1) throw new SharedRoomFailure('network');
      return options.update(message);
    }
    if (!runtime.flight || runtime.flight.id !== message.id || runtime.flight.acknowledging) return;
    if (message.revision > options.cache.record.revision + 1) throw new SharedRoomFailure('network');
    runtime.flight.acknowledging = true;
    await options.acknowledge(message.id, message.revision);
    runtime.flight = null;
    pump();
  };
  return receive;
}
