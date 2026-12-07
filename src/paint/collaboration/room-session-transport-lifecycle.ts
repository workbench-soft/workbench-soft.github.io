import { SharedRoomFailure } from './room-api';
import { RoomGenerationChanged } from './room-load-identity';
import type { RoomTransportOptions, RoomTransportState } from './room-session-transport-types';

export function createRoomTransportLifecycle(
  options: RoomTransportOptions,
  runtime: RoomTransportState,
  reconnect: () => Promise<void>,
) {
  const cancelTimers = () => {
    if (runtime.retry !== null) options.scheduler.cancel(runtime.retry);
    if (runtime.pressure !== null) options.scheduler.cancel(runtime.pressure);
    runtime.retry = runtime.pressure = null;
  };
  const disconnect = () => {
    runtime.epoch++;
    runtime.synced = false;
    runtime.connecting = undefined;
    runtime.flight = null;
    runtime.preparation?.abort();
    runtime.preparation = undefined;
    cancelTimers();
    runtime.socket?.close();
    runtime.socket = undefined;
    options.clearPresence();
    options.changed('offline', false);
  };
  const later = () => {
    if (runtime.stopped || options.disabled() || !options.online() || runtime.retry !== null) return;
    runtime.retry = options.scheduler.schedule(
      () => {
        runtime.retry = null;
        void reconnect().catch(() => {});
      },
      Math.min(30_000, 1000 * 2 ** Math.min(runtime.attempts++, 5)),
    );
  };
  const failed = (error: unknown, code?: number) => {
    if (runtime.stopped || options.disabled()) return;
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
  return { disconnect, later, failed };
}
export type RoomTransportLifecycle = ReturnType<typeof createRoomTransportLifecycle>;
