import type { SharedHeader } from '../../../src/paint/collaboration/layer-metadata';
import { limits } from '../src/protocol';
import { exactKeys, fail, object } from './errors';

export function validateOperations(operations: unknown[], header: SharedHeader, layers: Set<string>) {
  if (operations.length > limits.operations) fail(413, 'operation-quota');
  let bytes = 0;
  let runs = 0;
  for (const raw of operations) {
    const operation = object(raw);
    exactKeys(operation, ['layerId', 'patch']);
    if (typeof operation.layerId !== 'string' || !layers.has(operation.layerId)) fail(400, 'invalid-raster-layer');
    const patch = object(operation.patch);
    exactKeys(patch, ['pixelCount', 'runs']);
    const pixels = header.width * header.height;
    if (patch.pixelCount !== pixels || !Array.isArray(patch.runs) || !patch.runs.length)
      fail(400, 'invalid-raster-patch');
    let end = 0;
    for (const rawRun of patch.runs) {
      const run = object(rawRun);
      exactKeys(run, ['start', 'rgba']);
      if (
        !Number.isSafeInteger(run.start) ||
        (run.start as number) < end ||
        !(run.rgba instanceof Uint8Array) ||
        !run.rgba.length ||
        run.rgba.length % 4
      )
        fail(400, 'invalid-raster-run');
      end = (run.start as number) + run.rgba.length / 4;
      if (end > pixels) fail(400, 'invalid-raster-bounds');
      bytes += run.rgba.length;
      runs++;
      if (bytes > limits.rasterBytes || runs > 65_536) fail(413, 'raster-quota');
    }
  }
}
