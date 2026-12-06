import { hasLayerCorrection, validateLayerCorrection } from './color-correction-layer.js';
import type { CorrectableLayer, LayerColorCorrection } from './color-correction-layer.js';

export function versionCorrectionProject<T extends { version: number }>(
  project: T,
  layers: readonly CorrectableLayer[],
): T {
  return hasLayerCorrection(layers) ? { ...project, version: 2 } : project;
}

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

// Version two carries re-editable adjustments alongside original PNGs.
// Existing raster admission remains authoritative for dimensions and images.
export function prepareCorrectionProject(value: unknown) {
  const corrections: Array<LayerColorCorrection | undefined> = [];
  if (!object(value) || value.format !== 'workbench-paint' || !Array.isArray(value.layers))
    return { project: value, corrections };
  if (value.layers.length > 32) throw new RangeError('Too many correction layers.');
  for (const layer of value.layers) {
    if (!object(layer) || layer.colorCorrection === undefined) corrections.push(undefined);
    else {
      if (value.version !== 2) throw new TypeError('Layer correction requires project version two.');
      corrections.push(validateLayerCorrection(layer.colorCorrection));
    }
  }
  return { project: value.version === 2 ? { ...value, version: 1 } : value, corrections };
}

export function restoreCorrectionLayers<L extends CorrectableLayer>(
  layers: readonly L[],
  corrections: readonly (LayerColorCorrection | undefined)[],
): L[] {
  if (corrections.length && corrections.length !== layers.length) throw new Error('Correction layer count changed.');
  return layers.map((layer, index) => {
    const correction = corrections[index];
    return correction ? { ...layer, colorCorrection: correction } : layer;
  });
}
