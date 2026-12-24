import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { ui } from './state-ui.js';
import { blockSharedChange } from './shared-access.js';
import { recoveryRequest, recoveryStatus } from './project-save.js';
import { decodeRecoveryState } from './recovery-lifecycle.js';
import { resetCanvas } from './document-reset.js';
import { restore } from './document-restore.js';
import { markSaved } from './document-capture.js';
import { say } from './tool-settings.js';
import { showRecoveryNotice } from './recovery-notice.js';
import { requiredElement } from './dom.js';
import { openLayeredProject } from '../engine/project-opening.js';
import { loadProjectHistory } from '../engine/project-history-loader.js';
import { updateHistoryButtons } from '../../../public/paint/modules/file-commands.js';

export async function openProject(file: File | null, draftId: string | null = null) {
  if (blockSharedChange()) return;
  const database = recovery.recoveryDb;
  return openLayeredProject(file, draftId, {
    busy: () => Boolean(input.gesture || model.loadingProject),
    generation: () => model.documentRevisions.generation,
    setLoading(loading) {
      model.loadingProject = loading;
      if (loading) say('Opening project…');
    },
    load: async (file, id) => {
      const loaded = await loadProjectHistory(file, id, {
        maxFileBytes: 512 * 1024 * 1024,
        readDraft: async (id) => {
          const record = await recoveryRequest('readonly', (store) => store.get(id));
          if (record?.updated) recovery.seenVersions.set(id, record.updated);
          return record ? { ...record, project: record.project } : record;
        },
        decode: decodeRecoveryState,
      });
      return { ...loaded, record: loaded.record ?? null };
    },
    confirmDiscard: async (message) => {
      const confirmed = await recovery.confirmDiscard(message);
      if (!confirmed) say('Project opening cancelled. Your artwork is unchanged.');
      return confirmed;
    },
    reset: resetCanvas,
    restore,
    setBaseline(state) {
      recovery.originalState = state;
    },
    replaceHistory: model.history.replace,
    setName(name) {
      recovery.projectName = name;
    },
    setDraftId(id) {
      recovery.recoveryId = id;
    },
    checkpoint(state, past, next) {
      if (!database || recovery.recoveryDb !== database) return false;
      recovery.autosave.mark(state, past, next);
      return true;
    },
    status: recoveryStatus,
    enableReset: () => recovery.recoveryView.update({ canReset: true }),
    markSaved,
    refreshHistory,
    refreshRecent: recovery.refreshRecoveryDrafts,
    recentOpen: recovery.recentPanel.isOpen,
    damagedNotice: () => void showRecoveryNotice('damaged'),
    say,
    scheduleRecovery: recovery.scheduleRecovery,
  });
}

export function refreshHistory() {
  const canUndo = shared.sharedEditor?.active
    ? (shared.sharedEditor.commands?.canUndo() ?? false)
    : model.history.canUndo;
  const canRedo = shared.sharedEditor?.active
    ? (shared.sharedEditor.commands?.canRedo() ?? false)
    : model.history.canRedo;
  ui.fileCommandPort?.setHistory(canUndo, canRedo);
  if (!ui.fileCommandPort?.isReactOwned())
    updateHistoryButtons(
      requiredElement('undo', HTMLButtonElement),
      requiredElement('redo', HTMLButtonElement),
      canUndo,
      canRedo,
    );
}

export function capture() {
  return model.ctx.getImageData(0, 0, surfaces.image.width, surfaces.image.height);
}
