import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { surfaces } from './state-surfaces.js';
import { newLayer } from './document-capture.js';
import { restoreCorrectionLayers } from '../engine/color-correction-project.js';
import { prepareCompositionProject } from '../engine/color-correction-composition-project.js';
import { decodeProjectState } from '../../../public/paint/modules/project-decoding.js';
import { loadCorrectionRenderer } from './color-correction-renderer.js';
import { hasEnabledCorrection } from '../engine/color-correction-layer.js';
import type { DocumentSnapshot } from './types.js';

export async function decodeRecoveryState(
  project: unknown,
  draftId: string | null,
  pixels: Map<number, HTMLCanvasElement>,
): Promise<DocumentSnapshot> {
  const prepared = prepareCompositionProject(project);
  if (hasEnabledCorrection(prepared.compositionCorrection) || prepared.corrections.some(hasEnabledCorrection))
    await loadCorrectionRenderer();
  const decoded: DocumentSnapshot = await decodeProjectState(prepared.project, draftId, pixels, {
    maxPixels: model.maxPixels,
    maxLayers: model.maxLayers,
    maxLayerPixels: model.maxLayerPixels,
    blendModes: recovery.blendModes,
    newLayer,
    resizeHistory: model.resizeHistory,
    rasterTransforms: surfaces.rasterTransforms,
  });
  // Keep the snapshot identity registered in resizeHistory by decodeProjectState.
  decoded.layers = restoreCorrectionLayers(decoded.layers, prepared.corrections);
  decoded.compositionCorrection = prepared.compositionCorrection;
  return decoded;
}
