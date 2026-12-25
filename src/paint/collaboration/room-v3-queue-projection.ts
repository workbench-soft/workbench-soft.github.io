import type { CorrectionProjection } from './document-v3-projection';
import type { RasterHistoryPatch } from './room-v3-raster-history-types';

export type LocalStroke = { id: string; layerId: string; patch: RasterHistoryPatch };

/**
 * Shows unsent strokes on top of the confirmed document, which stays as it is.
 * A stroke that the document already holds isn't drawn a second time.
 */
export function projectLocalStrokes(confirmed: CorrectionProjection, strokes: readonly LocalStroke[]) {
  const saved = new Set(confirmed.snapshot.raster.operations.map(({ id }) => id));
  const pixels = new Map<string, Uint8ClampedArray>();
  for (const { id, layerId, patch } of strokes) {
    const source = confirmed.raster.layers.find((layer) => layer.id === layerId)?.pixels;
    if (saved.has(id) || !source || source.length !== patch.pixelCount * 4) continue;
    const target = pixels.get(layerId) ?? new Uint8ClampedArray(source);
    for (const { start, rgba } of patch.runs) target.set(rgba, start * 4);
    pixels.set(layerId, target);
  }
  if (!pixels.size) return confirmed;
  const show = <Layer extends { id: string; pixels: Uint8ClampedArray }>(layer: Layer) => {
    const next = pixels.get(layer.id);
    return next ? { ...layer, pixels: next } : layer;
  };
  const raster = { ...confirmed.raster, layers: confirmed.raster.layers.map(show) };
  return {
    ...confirmed,
    raster,
    document: { ...confirmed.document, layers: confirmed.document.layers.map(show) },
  };
}
