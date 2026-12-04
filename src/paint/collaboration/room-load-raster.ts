import { limits } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { roomKeys, roomObject } from './room-load-values';
import type { SharedHeader } from './layer-metadata';

export function validateRoomRaster(operations: unknown[], header: SharedHeader, layers: Set<string>) {
  if (operations.length > limits.operations) throw new SharedRoomFailure('limit');
  let bytes = 0;
  let runs = 0;
  for (const value of operations) {
    const operation = roomObject(value);
    roomKeys(operation, ['layerId', 'patch']);
    if (typeof operation.layerId !== 'string' || !layers.has(operation.layerId))
      throw new SharedRoomFailure('operation');
    const patch = roomObject(operation.patch);
    roomKeys(patch, ['pixelCount', 'runs']);
    const pixels = header.width * header.height;
    if (patch.pixelCount !== pixels || !Array.isArray(patch.runs) || !patch.runs.length)
      throw new SharedRoomFailure('operation');
    let end = 0;
    for (const value of patch.runs) {
      const run = roomObject(value);
      roomKeys(run, ['start', 'rgba']);
      if (
        !Number.isSafeInteger(run.start) ||
        (run.start as number) < end ||
        !(run.rgba instanceof Uint8Array) ||
        !run.rgba.length ||
        run.rgba.length % 4
      )
        throw new SharedRoomFailure('operation');
      end = (run.start as number) + run.rgba.length / 4;
      if (end > pixels) throw new SharedRoomFailure('operation');
      bytes += run.rgba.length;
      if (bytes > limits.rasterBytes || ++runs > 65_536) throw new SharedRoomFailure('limit');
    }
  }
}
