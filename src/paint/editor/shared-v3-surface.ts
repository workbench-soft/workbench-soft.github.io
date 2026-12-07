import type { CorrectionProjection } from '../collaboration/document-v3-projection';
import { prepareSharedV3Surface } from '../engine/shared-editor-surface-v3.js';
import { validateCorrectionStack } from '../engine/color-correction-stack.js';
import { validateCompositionStack } from '../engine/color-correction-composition-stack.js';
import { loadCorrectionRenderer } from './color-correction-renderer.js';
import { newLayer } from './document-capture.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { surfaces } from './state-surfaces.js';
import { makeCanvas } from './surfaces.js';
import type { DocumentSnapshot } from './types.js';

export async function prepareSharedV3EditorSurface(
  projection: CorrectionProjection,
  previous: CorrectionProjection | undefined,
  assertCurrent: () => void,
): Promise<DocumentSnapshot> {
  const document = projection.document;
  // The renderer is lazy loaded, including for the initial shared document.
  if (document.compositionCorrection || document.layers.some((layer) => layer.colorCorrection))
    await loadCorrectionRenderer();
  assertCurrent();
  if (previous?.raster === projection.raster) {
    const layers = new Map(model.layers.map((layer) => [layer.layerKey, layer]));
    return {
      width: document.width,
      height: document.height,
      revision: Symbol(),
      activeId: model.activeId,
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
  return prepareSharedV3Surface(document, newLayer, recovery.blendModes, {
    makeCanvas,
    rasterTransforms: surfaces.rasterTransforms,
  });
}
