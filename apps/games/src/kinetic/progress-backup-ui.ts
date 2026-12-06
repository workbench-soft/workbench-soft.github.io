import { h, render } from 'preact';
import { ProgressBackups } from '../components/kinetic/ProgressBackups.tsx';
import {
  collectProgressBackup,
  importProgressBackup,
  pendingProgressBackup,
  clearLocalProgress,
} from './progress-backup-storage.ts';
import { readProgressBackup, exportProgressBackup } from './progress-backup-file.ts';
import { openPersonalProgress } from './personal-progress-storage.ts';
import { browserStorage } from './library-preferences.ts';
import { refreshDeviceCampaign } from './campaign-ui.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

const mounted = new WeakSet<EditorState>();
const changed = async (s: EditorState) => {
  await refreshDeviceCampaign(s);
  window.dispatchEvent(new Event('kinetic-campaign-updated'));
};

export function updateProgressBackups(s: EditorState) {
  if (mounted.has(s)) return;
  mounted.add(s);
  render(
    h(ProgressBackups, {
      onPreview: readProgressBackup,
      onRecover: pendingProgressBackup,
      onImport: async (backup) => {
        try {
          await importProgressBackup(backup);
        } catch (error) {
          throw Error(
            'Progress import is unfinished. Retry after resolving the storage error: ' +
              (error instanceof Error ? error.message : 'storage unavailable'),
            { cause: error },
          );
        } finally {
          await changed(s);
        }
      },
      onExport: async () => {
        const db = await openPersonalProgress();
        try {
          await db.migrate(browserStorage()?.getItem('kinetic-completed') ?? null);
        } finally {
          db.close();
        }
        exportProgressBackup(await collectProgressBackup());
      },
      onClear: async () => {
        try {
          await clearLocalProgress();
        } catch (error) {
          throw Error(
            'Some local progress may remain. ' +
              (error instanceof Error ? error.message : 'Retry after checking device storage.'),
            { cause: error },
          );
        } finally {
          await changed(s);
        }
        try {
          browserStorage()?.setItem('kinetic-completed', '[]');
        } catch {
          /* IndexedDB retains the cleared migration marker. */
        }
      },
    }),
    el('progress-backups-panel'),
  );
}
