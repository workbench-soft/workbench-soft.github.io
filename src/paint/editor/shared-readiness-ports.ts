import type { EditorSharedPorts } from './shared-types';
import { inpaint } from './state-inpaint.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { upscale } from './state-upscale.js';
import { saveProject } from './project-save.js';
import { newLayer } from './document-capture.js';
import { makeCanvas } from './surfaces.js';
import { loadV3Editor, currentV3Editor } from './shared-v3-editor-loader.js';
import { prepareSharedV3EditorSurface } from './shared-v3-surface.js';
import { prepareSharedSurface } from '../engine/shared-editor-surface.js';

export function createSharedReadinessPorts(): Pick<
  EditorSharedPorts,
  'ready' | 'busy' | 'canAttach' | 'prepareLocal' | 'exportProject' | 'prepare' | 'prepareV3' | 'loadV3Attachment'
> {
  return {
    ready: () => recovery.recoveryStartup,
    busy: () =>
      Boolean(
        input.gesture ||
        input.touches.size ||
        model.loadingProject ||
        shared.sharedHold ||
        model.opacityTransaction.pending ||
        input.smartPending ||
        inpaint.aiRequest ||
        (shared.sharedDocumentEdits.pending && !shared.sharedDocumentEdits.committing),
      ),
    canAttach: () =>
      !inpaint.aiDialog.open &&
      !upscale.upscaleDialog.open &&
      !ui.exporter.isOpen() &&
      (!recovery.hasUnsavedChanges() || recovery.recoveryIsCurrent()),
    async prepareLocal() {
      if (recovery.hasUnsavedChanges() && !recovery.recoveryIsCurrent()) {
        await recovery.flushRecovery(true);
        if (recovery.hasUnsavedChanges() && !recovery.recoveryIsCurrent())
          throw new Error('Save your local project before joining. Its recovery checkpoint could not be saved.');
      }
    },
    async exportProject() {
      if (!(await saveProject())) throw new Error('Could not export the shared project.');
    },
    async loadV3Attachment() {
      await loadV3Editor();
      return currentV3Editor().createV3EditorAttachment;
    },
    prepareV3: prepareSharedV3EditorSurface,
    prepare: (shared) =>
      prepareSharedSurface(shared, newLayer, recovery.blendModes, {
        makeCanvas,
        rasterTransforms: surfaces.rasterTransforms,
      }),
  };
}
