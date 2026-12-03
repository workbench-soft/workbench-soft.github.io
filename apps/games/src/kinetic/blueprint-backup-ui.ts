import { h, render } from 'preact';
import { BlueprintBackups } from '../components/kinetic/BlueprintBackups.tsx';
import { decodeBackup } from '../shared/machine-blueprint-backup.ts';
import { openBackups, type SavedBackup } from './blueprint-backup-storage.ts';
import { readBackupFile, exportBackup } from './blueprint-backup-file.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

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
    } finally {
      db.close();
    }
  };
  show = () => {
    const canSave = s.connected && !!s.revision && s.member?.role !== 'viewer';
    const key = String(canSave);
    if (rendered === key) return;
    rendered = key;
    render(
      h(BlueprintBackups, {
        canSave,
        backups,
        onSave: async (name) => {
          if (!s.connected || !s.revision || s.member?.role === 'viewer') throw new Error('Workshop not ready');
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
        onImport: async (file) => {
          const backup = await readBackupFile(file);
          await run((db) => db.add(backup));
        },
        onExport: (entry) => exportBackup(entry.backup),
        onRemove: (id) => run((db) => db.remove(id)),
        onRefresh: () => run(),
      }),
      el('blueprint-backups-panel'),
    );
  };
  panels.set(s, show);
  show();
  void run().catch(() => undefined);
}
