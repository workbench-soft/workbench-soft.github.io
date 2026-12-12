import { input } from './state-input.js';
import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { documentState, refreshDirtyState } from './document-capture.js';
import { openProject } from './project-open.js';
import { recoveryError, recoveryStatus } from './project-save.js';
import { blockSharedChange } from './shared-access.js';
import { settleOpacity } from './document-raster.js';
import { restore } from './document-restore.js';
import { clearMask } from './selection-state.js';
import { remember } from './document-reset.js';
import { say } from './tool-settings.js';
import { startRecentProject, revertToOriginal } from '../engine/project-commands.js';
import { initializeRecovery } from '../engine/recovery-startup.js';
import { openRecoveryDatabase } from '../../../public/paint/modules/recovery-store.js';
import { changeRecoveryPreference } from '../engine/recovery-preference.js';
export { decodeRecoveryState } from './recovery-decoding.js';

export function startRecent(name: string | null | undefined) {
  startRecentProject(name, {
    setName(name) {
      recovery.projectName = name;
    },
    snapshot: documentState,
    setOriginal(state) {
      recovery.originalState = state;
    },
    resetAutosave: recovery.autosave.reset,
    enableReset: () => recovery.recoveryView.update({ canReset: true }),
    refreshDirtyState,
  });
}

export function initRecovery(reconnect = false) {
  return initializeRecovery(
    {
      preference: () => localStorage.getItem('paint-local-recovery'),
      generation: () => model.documentRevisions.generation,
      setEnabled: (enabled) => recovery.recoveryView.update({ enabled }),
      openDatabase: (unavailable) => openRecoveryDatabase(unavailable),
      setDatabase(database) {
        recovery.recoveryDb = database;
      },
      setReady(ready) {
        recovery.recoveryReady = ready;
        if (!ready) {
          recovery.recoveryDb = undefined;
          recovery.autosave.reset();
          refreshDirtyState();
        }
      },
      refreshRecent: recovery.refreshRecoveryDrafts,
      previousId: () => sessionStorage.getItem('paint-recent-project'),
      state: () => ({
        hasOriginal: Boolean(recovery.originalState),
        busy: Boolean(input.gesture || model.loadingProject || shared.sharedEditor?.active),
      }),
      hasRecent: recovery.recentPanel.has,
      openRecent: (id) => openProject(null, id),
      status: (message) => recoveryStatus(message, true),
      schedule: recovery.scheduleRecovery,
      error: recoveryError,
    },
    reconnect,
  );
}

export function setRecoveryEnabled(enabled: boolean) {
  if (blockSharedChange()) return;
  changeRecoveryPreference(enabled, {
    update: (enabled) => recovery.recoveryView.update({ enabled }),
    persist: (value) => localStorage.setItem('paint-local-recovery', value),
    current: recovery.recoveryIsCurrent,
    projectName: () => recovery.projectName,
    status: recoveryStatus,
    schedule: recovery.scheduleRecovery,
    cancel: recovery.autosave.cancel,
  });
}

export function resetOriginal() {
  if (blockSharedChange()) return;
  revertToOriginal({
    original: () => recovery.originalState,
    busy: () => Boolean(input.gesture || model.loadingProject),
    settleOpacity,
    confirm: (message) => confirm(message),
    snapshot: documentState,
    restore,
    clearMask,
    remember,
    dismissRecent: recovery.recentPanel.dismiss,
    say,
    flushRecovery: recovery.flushRecovery,
  });
}
