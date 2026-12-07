import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { settleOpacity } from './document-raster.js';
import { documentState } from './document-capture.js';
import { refreshHistory } from './project-open.js';
import { renderLayers } from './layer-presentation.js';
import { reconcileSharedTool } from './shared-tool-recovery.js';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { createShareSource } from '../engine/share-source.js';
import { hasLayerCorrection } from '../engine/color-correction-layer.js';
import { sharedSourceSummary, captureSharedSource } from '../engine/shared-source-capture.js';

export function initializeSharedSource() {
  registerPaintPort(
    document,
    'sharing-source',
    createShareSource({
      busy: shared.sharedEditor.port.busy,
      local: () => !shared.sharedEditor.active,
      revision: () => model.documentRevisions.revision,
      settle: settleOpacity,
      id: () => crypto.randomUUID(),
      summary: () => ({
        name: recovery.projectName,
        width: surfaces.image.width,
        height: surfaces.image.height,
        layers: model.layers.length,
        ...sharedSourceSummary(documentState(), surfaces.rasterTransforms),
        ...(model.compositionCorrection || hasLayerCorrection(model.layers) ? { reason: 'unsupported' as const } : {}),
      }),
      capture() {
        if (model.compositionCorrection || hasLayerCorrection(model.layers))
          throw new Error('Cannot share color corrections.');
        return captureSharedSource(documentState(), surfaces.rasterTransforms);
      },
      captureCurrent() {
        if (
          !shared.sharedEditor.active ||
          (!shared.sharedHold &&
            (shared.sharedEditor.port.busy() || !shared.sharedEditor.commands?.document?.access('result').allowed))
        )
          throw new Error('Finish the current edit before capturing the shared project.');
        return captureSharedSource(documentState(), surfaces.rasterTransforms);
      },
      hold(recovery = false) {
        if (
          !shared.sharedEditor.active ||
          shared.sharedHold ||
          shared.sharedEditor.port.busy() ||
          shared.sharedDocumentEdits.pending ||
          (!recovery && !shared.sharedEditor.commands?.document?.access('result').allowed)
        )
          throw new Error('Finish the current edit before changing the shared generation.');
        shared.sharedHold = true;
        model.loadingProject = true;
        refreshHistory();
        renderLayers();
        let held = true;
        return () => {
          if (!held) return;
          held = false;
          shared.sharedHold = false;
          model.loadingProject = false;
          reconcileSharedTool();
          refreshHistory();
          renderLayers();
          shared.sharedEditor.flush();
        };
      },
    }),
  );
}
