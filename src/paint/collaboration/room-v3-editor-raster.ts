import type { SharedRole, SharedV3RasterCommands } from './editor-port';
import type { RoomV3Session } from './room-v3-session';
import { SharedRoomFailure } from './room-api';

// Tool selection and permission to start a new stroke are separate. Keep
// the selected brush while a durable write is in flight, but refuse a new
// gesture until the canonical state and journal are ready.
export function createV3RasterEditorCommands(
  options: { session: () => RoomV3Session; role: () => SharedRole; epoch: number },
  target: (layerId: string, revision: number) => boolean,
): SharedV3RasterCommands {
  function capture(layerId: string) {
    const status = options.session().status();
    if (options.role() === 'viewer' || !status.canDraw || status.revision === null || !target(layerId, status.revision))
      return null;
    return { layerId, epoch: options.epoch, revision: status.revision };
  }
  return {
    capture,
    async commit(input) {
      // The connection may have dropped or come back since the stroke began.
      if (options.role() === 'viewer' || input.epoch !== options.epoch) throw new SharedRoomFailure('conflict');
      return options.session().raster(input);
    },
  };
}
