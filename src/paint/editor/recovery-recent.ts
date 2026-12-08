import { recovery } from './state-recovery.js';
import { $ } from './dom.js';
import { openProject } from './project-open.js';
import { recoveryError, recoveryRequest, recoveryStatus } from './project-save.js';
import { createRecentPanel } from '../../../public/paint/modules/recent-panel.js';
import { readRecoveryDrafts, deleteRecoveryProject } from '../engine/recovery-drafts.js';

export function initializeRecoveryRecent() {
  recovery.recentPanel = createRecentPanel({
    dialog: $('recoveryPanel'),
    trigger: $('recentFiles')!,
    close: $('recentClose'),
    list: $('recentList'),
    more: $('recentMore'),
    message: $('recentMessage'),
    recovery: recovery.recoveryView,
    load: () =>
      recovery.recoveryReady
        ? recoveryRequest('readonly', (store) => readRecoveryDrafts(store, recovery.recoveryId))
        : [],
    onOpen: (id: string) => openProject(null, id),
    onRemove: async (id: string) => {
      if (!confirm('Permanently remove this local project and its edit history?')) return false;
      await recovery.autosave.enqueue(() => recoveryRequest('readwrite', (store) => deleteRecoveryProject(store, id)));
      await recovery.refreshRecoveryDrafts();
      recoveryStatus('Recent project removed.');
      return true;
    },
    onError: recoveryError,
  });
  recovery.refreshRecoveryDrafts = recovery.recentPanel.refresh;
}
