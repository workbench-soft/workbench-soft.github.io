import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { settleOpacity } from './document-raster.js';
import { documentState, markSaved } from './document-capture.js';
import { say } from './tool-settings.js';
import { saveLayeredProject } from '../engine/project-commands.js';
import { encodeCompositionProject } from '../engine/color-correction-composition-project.js';
import { versionCorrectionProject } from '../engine/color-correction-project.js';
import { createProjectEncoder } from '../engine/project-encoding.js';
import { portableProject } from '../engine/project-format.js';
import { encodeRecoveryRaster } from '../engine/recovery-encoder.js';
import { downloadBlob } from './download-blob.js';
import { runRecoveryTransaction } from '../engine/recovery-transaction.js';
import { pausedRecoveryStatus } from '../engine/recovery-preference.js';
import type { RecoveryMode, RecoveryStore } from './recovery-types.js';

export function saveProject() {
  const { generation } = model.documentRevisions;
  const encode = createProjectEncoder(model.resizeHistory, surfaces.rasterTransforms, encodeRecoveryRaster);
  return saveLayeredProject({
    busy: () => Boolean(input.gesture || model.loadingProject),
    settleOpacity,
    capture: documentState,
    encode: async (state) =>
      encodeCompositionProject(
        versionCorrectionProject(await portableProject(await encode(state, new Map())), state.layers),
        state.compositionCorrection,
      ),
    download: (contents) =>
      downloadBlob(
        new Blob([contents], { type: 'application/json' }),
        'artwork.paint.json',
        surfaces.image.ownerDocument,
      ),
    markSaved(state) {
      if (generation === model.documentRevisions.generation) markSaved(state.revision);
    },
    say,
  });
}

// Local projects keep their original, current state and bounded undo/redo history.
export async function recoveryRequest<M extends RecoveryMode, T>(
  mode: M,
  action: (store: RecoveryStore<M>) => T | Promise<T>,
): Promise<T> {
  const database = recovery.recoveryDb;
  if (!database) throw new Error('Browser recovery storage is unavailable.');
  return runRecoveryTransaction({ transaction: () => database.transaction('drafts', mode) }, mode, action);
}

export function recoveryStatus(message: string, respectPreference?: true) {
  ui.editorStatus.set(
    'recoveryStatus',
    respectPreference && !recovery.recoveryView.getSnapshot().enabled ? pausedRecoveryStatus : message,
  );
}

export function recoveryError() {
  recoveryStatus('Local autosave failed. Save a project file to keep your work.');
}
