import { h, render } from 'preact';
import { BlueprintBackups } from '../components/kinetic/BlueprintBackups.tsx';
import { decodeBackup } from '../shared/machine-blueprint-backup.ts';
import { openBackups, type SavedBackup } from './blueprint-backup-storage.ts';
import { readBackupFile, exportBackup } from './blueprint-backup-file.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { forkPrivateRoom } from './private-room-api.ts';
import { roomLink } from './room-address.ts';
import { supportsMembership } from './member-connect.ts';
import { localBackupCopy } from './local-backup-copy.ts';

const panels = new WeakMap<EditorState, () => void>();

export function updateBlueprintBackups(s: EditorState) {
  let show = panels.get(s);
  if (show) {
    show();
    return;
  }
  let backups: SavedBackup[] = [];
  let rendered = '';
  const run = async (action?: (db: Awaited<ReturnType<typeof openBackups>>) => Promise<unknown>) => {
    const db = await openBackups();
    try {
      if (action) await action(db);
      backups = await db.list();
      rendered = '';
      show?.();
      if (action) window.dispatchEvent(new Event('kinetic-backups-updated'));
    } finally {
      db.close();
    }
  };
  show = () => {
    const canSave = s.connected && !!s.revision && s.member?.role !== 'viewer';
    const canFork = supportsMembership(new URL(location.href)) && navigator.onLine;
    const key = JSON.stringify([canSave, canFork]);
    if (rendered === key) return;
    rendered = key;
    render(
      h(BlueprintBackups, {
        canSave,
        canFork,
        backups,
        onSave: async (name) => {
          if (!s.connected || !s.revision || s.member?.role === 'viewer') throw new Error(localBackupCopy().notReady);
          const backup = decodeBackup({
            schemaVersion: 1,
            catalogVersion: 1,
            name,
            savedAt: Date.now(),
            level: s.level,
            design: s.design,
          });
          await run((db) => db.add(backup));
        },
        onRead: readBackupFile,
        onImport: async (backup) => {
          await run((db) => db.add(backup));
        },
        onExport: (entry) => exportBackup(entry.backup),
        onFork: async (entry) => {
          const room = await forkPrivateRoom(entry.backup);
          location.assign(roomLink(new URL(location.href), room));
        },
        onRemove: (id) => run((db) => db.remove(id)),
        onRefresh: () => run(),
      }),
      el('blueprint-backups-panel'),
    );
  };
  panels.set(s, show);
  window.addEventListener('kinetic-backups-updated', () => void run().catch(() => undefined));
  window.addEventListener('online', show);
  window.addEventListener('offline', show);
  show();
  void run().catch(() => undefined);
}
