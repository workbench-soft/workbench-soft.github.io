import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { surfaces } from './state-surfaces.js';
import { newLayer } from './document-capture.js';
import { decodeProjectState } from '../../../public/paint/modules/project-decoding.js';
import type { DocumentSnapshot } from './types.js';

export function decodeRecoveryState(
  project: unknown,
  draftId: string | null,
  pixels: Map<number, HTMLCanvasElement>,
): Promise<DocumentSnapshot> {
  return decodeProjectState(project, draftId, pixels, {
    maxPixels: model.maxPixels,
    maxLayers: model.maxLayers,
    maxLayerPixels: model.maxLayerPixels,
    blendModes: recovery.blendModes,
    newLayer,
    resizeHistory: model.resizeHistory,
    rasterTransforms: surfaces.rasterTransforms,
  });
}
