import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { documentState, warnBeforeUnload } from './document-capture.js';
import { recoveryError, recoveryRequest, recoveryStatus } from './project-save.js';
import { createAutosaveController } from '../engine/autosave-controller.js';
import { encodeCompositionProject } from '../engine/color-correction-composition-project.js';
import { versionCorrectionProject } from '../engine/color-correction-project.js';
import { createProjectEncoder } from '../engine/project-encoding.js';
import { encodeRecoveryRaster } from '../engine/recovery-encoder.js';
import { createRecoveryWriter } from '../engine/recovery-raster-storage.js';
import { saveRecoveryProject } from '../engine/recovery-drafts.js';
import { makeProjectId } from './document-state.js';
import { showRecoveryNotice } from './recovery-notice.js';
import type { DocumentSnapshot } from './types.js';

export function initializeRecoveryAutosave() {
  recovery.seenVersions = new Map();
  const encode = createProjectEncoder(model.resizeHistory, surfaces.rasterTransforms, encodeRecoveryRaster);
  recovery.autosave = createAutosaveController<DocumentSnapshot, unknown>({
    read: () => ({
      id: recovery.recoveryId,
      name: recovery.projectName,
      original: recovery.originalState,
      generation: model.documentRevisions.generation,
      revision: model.documentRevisions.revision,
      activeId: model.activeId,
      past: model.history.past,
      next: model.history.next,
      enabled: recovery.recoveryView.getSnapshot().enabled && !shared.sharedEditor?.active,
      ready: recovery.recoveryReady,
      gesture: input.gesture,
      loading: model.loadingProject,
      opacityEdit: model.opacityTransaction.pending,
    }),
    snapshot: documentState,
    encode: async (state, pixels) =>
      encodeCompositionProject(
        versionCorrectionProject(await encode(state, pixels), state.layers),
        state.compositionCorrection,
      ),
    write: createRecoveryWriter(async (record) => {
      const saved = await recoveryRequest('readwrite', (store) =>
        saveRecoveryProject(store, record, recovery.seenVersions, makeProjectId),
      );
      recovery.seenVersions.set(saved.id, saved.updated);
      if (saved === record || recovery.recoveryId !== record.id) return;
      recovery.recoveryId = saved.id;
      recovery.projectName = saved.name;
      void showRecoveryNotice('copy');
    }),
    onStatus: recoveryStatus,
    onError: recoveryError,
    onCheckpoint: () => {
      try {
        sessionStorage.setItem('paint-recent-project', recovery.recoveryId);
      } catch {
        // Recent files are still available without session storage.
      }
    },
    onCommit: () => {
      if (recovery.autosave.current() && !model.opacityTransaction.pending)
        window.removeEventListener('beforeunload', warnBeforeUnload);
    },
  });
  recovery.recoveryIsCurrent = recovery.autosave.current;
  recovery.scheduleRecovery = recovery.autosave.schedule;
  recovery.flushRecovery = recovery.autosave.flush;
}
