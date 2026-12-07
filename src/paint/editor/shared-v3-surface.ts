import type { CorrectionProjection } from '../collaboration/document-v3-projection';
import { loadV3Editor, currentV3Editor } from './shared-v3-editor-loader.js';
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
  await loadV3Editor();
  const document = projection.document;
  if (document.compositionCorrection || document.layers.some((layer) => layer.colorCorrection))
    await loadCorrectionRenderer();
  assertCurrent();
  const editor = currentV3Editor();
  if (previous?.raster === projection.raster)
    return editor.projectV3CorrectionMetadata(document, model.layers, model.activeId);
  return editor.prepareSharedV3Surface(document, newLayer, recovery.blendModes, {
    makeCanvas,
    rasterTransforms: surfaces.rasterTransforms,
  });
}
