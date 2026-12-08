import type { PaintRoom } from './room';
import { validateV2 } from './schema-v2';
import { validateV3, type V3Schema } from './schema-v3';
import type { Asset } from './record';
import type * as Y from 'yjs';
import { fail } from './errors';
import { loadRetained } from './generation-storage';

export function generationEnabled(room: PaintRoom, version: number | undefined) {
  return version === 2 || (version === 3 && room.env.PAINT_ENABLE_V3_GENERATIONS === 'true');
}

// Reuse the existing bounded raster renderer and retention ledger. Include
// live correction masks in the manifest rather than just raster references.
export function generationRaster(schema: V3Schema) {
  return { ...schema.raster, refs: schema.refs, assets: schema.assets };
}

export function generationSchema(
  doc: Y.Doc,
  assets: Record<string, Asset>,
  epoch: number,
  version: number | undefined,
) {
  if (version === 3) {
    const corrections = validateV3(doc, assets, epoch);
    return { raster: generationRaster(corrections), corrections };
  }
  return { raster: validateV2(doc, assets, epoch), corrections: null };
}

// Restoring a V3 generation must reproduce the retained artwork, not an
// arbitrary client-authored replacement. Admission uses the retained epoch.
export async function retainedV3Generation(room: PaintRoom) {
  const record = room.required();
  const retained = record.retained;
  if (!retained || retained.expiresAt <= Date.now()) fail(409, 'generation-not-found');
  const doc = await loadRetained(room.ctx.storage, retained);
  try {
    return generationSchema(doc, record.assets, retained.epoch, 3);
  } finally {
    doc.destroy();
  }
}
