import type { createHistory } from '../engine/history.js';
import type { createOpacityTransaction } from '../engine/opacity-transaction.js';
import type { createDocumentRevisions } from '../engine/document-model.js';
import type { createLayerFactory } from '../engine/document-model.js';
import type { CorrectionStack } from '../engine/color-correction-stack.js';
import type { DocumentSnapshot, Layer } from './types.js';

// Initialized in dependency order by the editor entry point.
class ModelState {
  declare history: ReturnType<typeof createHistory<DocumentSnapshot>>;
  declare resizeHistory: WeakSet<DocumentSnapshot>;
  declare maxPixels: number;
  declare maxLayerPixels: number;
  declare maxLayers: number;
  declare layers: Layer[];
  declare activeId: number;
  compositionCorrection?: CorrectionStack;
  declare ctx: CanvasRenderingContext2D;
  declare loadingProject: boolean;
  declare opacityTransaction: ReturnType<typeof createOpacityTransaction<DocumentSnapshot>>;
  declare documentRevisions: ReturnType<typeof createDocumentRevisions>;
  declare layerFactory: ReturnType<typeof createLayerFactory<HTMLCanvasElement>>;
}

export const model = new ModelState();
