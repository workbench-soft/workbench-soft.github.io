import type { V3Schema } from './schema-v3';
import { fail } from './errors';

export function verifyV3Resize(previous: V3Schema, next: V3Schema, memberId: string) {
  const before = previous.raster;
  const after = next.raster;
  const layer = after.layers[0];
  if (
    (before.header.width === after.header.width && before.header.height === after.header.height) ||
    after.layers.length !== 1 ||
    !layer ||
    layer.createdBy !== memberId ||
    before.layers.some(({ id }) => id === layer.id) ||
    !layer.visible ||
    layer.locked ||
    layer.opacity !== 1 ||
    layer.blend !== 'source-over' ||
    after.objects.get(layer.id) ||
    next.entries.size !== 0
  )
    fail(409, 'resize-content-invalid');
}
