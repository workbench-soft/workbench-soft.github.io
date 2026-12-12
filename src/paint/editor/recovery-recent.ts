import { recovery } from './state-recovery.js';
import { $ } from './dom.js';
import { openProject } from './project-open.js';
import { initRecovery } from './recovery-lifecycle.js';
import { recoveryRequest } from './project-save.js';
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
    load: async () => {
      if (!recovery.recoveryReady) {
        const pending = recovery.recoveryStartup;
        await pending;
        if (!recovery.recoveryReady && pending === recovery.recoveryStartup)
          recovery.recoveryStartup = initRecovery(true);
        await recovery.recoveryStartup;
      }
      if (!recovery.recoveryReady) throw Error('Browser recovery storage is unavailable.');
      return recoveryRequest('readonly', (store) => readRecoveryDrafts(store, recovery.recoveryId));
    },
    onOpen: (id: string) => openProject(null, id),
    onRemove: async (id: string) => {
      if (!confirm('Permanently remove this local project and its edit history?')) return false;
      await recovery.autosave.enqueue(() => recoveryRequest('readwrite', (store) => deleteRecoveryProject(store, id)));
      return true;
    },
    // Recent reports its own read errors without replacing the active autosave status.
    onError: () => {},
  });
  // Document adoption must not wait for recovery startup; explicit Recent opens can wait.
  recovery.refreshRecoveryDrafts = () => (recovery.recoveryReady ? recovery.recentPanel.refresh() : Promise.resolve(0));
}
