import type { createHistory } from '../engine/history.js';
import type { createOpacityTransaction } from '../engine/opacity-transaction.js';
import type { createDocumentRevisions } from '../engine/document-model.js';
import type { createLayerFactory } from '../engine/document-model.js';
import type { CorrectionStack } from '../engine/color-correction-stack.js';
import type { DocumentSnapshot, Layer } from './types.js';

// Initialized in dependency order by the editor entry point.
class ModelState {
  history!: ReturnType<typeof createHistory<DocumentSnapshot>>;
  resizeHistory!: WeakSet<DocumentSnapshot>;
  maxPixels!: number;
  maxLayerPixels!: number;
  maxLayers!: number;
  layers!: Layer[];
  activeId!: number;
  compositionCorrection?: CorrectionStack;
  ctx!: CanvasRenderingContext2D;
  loadingProject!: boolean;
  opacityTransaction!: ReturnType<typeof createOpacityTransaction<DocumentSnapshot>>;
  documentRevisions!: ReturnType<typeof createDocumentRevisions>;
  layerFactory!: ReturnType<typeof createLayerFactory<HTMLCanvasElement>>;
}

export const model = new ModelState();
