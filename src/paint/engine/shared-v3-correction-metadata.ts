import type { SharedCanvasDocumentV3 } from '../collaboration/document-v3-projection';
import { validateCorrectionStack } from './color-correction-stack.js';
import { validateCompositionStack } from './color-correction-composition-stack.js';

export function projectV3CorrectionMetadata<L extends { layerKey: string }>(
  document: SharedCanvasDocumentV3,
  currentLayers: readonly L[],
  activeId: number,
) {
  const layers = new Map(currentLayers.map((layer) => [layer.layerKey, layer]));
  return {
    width: document.width,
    height: document.height,
    revision: Symbol(),
    activeId,
    compositionCorrection: document.compositionCorrection
      ? validateCompositionStack(document.compositionCorrection, document)
      : undefined,
    layers: document.layers.map((layer) => {
      const current = layers.get(layer.id);
      if (!current) throw new Error('The shared raster surface changed.');
      return {
        ...current,
        colorCorrection: layer.colorCorrection ? validateCorrectionStack(layer.colorCorrection, document) : undefined,
      };
    }),
  };
}
