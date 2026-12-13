import { h, render } from 'preact';
import { LocalDrafts } from '../components/kinetic/LocalDrafts.tsx';
import { openLocalDrafts, type LocalDraftStorage } from './local-draft-storage.ts';
import { openBackups, type SavedBackup } from './blueprint-backup-storage.ts';
import type { LocalDraft } from './local-draft-record.ts';
import type { EditorState } from './state.ts';
import { supportsMembership } from './member-connect.ts';
import { localDraftPanelActions } from './local-draft-panel-actions.ts';
import { localController } from './local-edit-session.ts';
import { el } from './dom.ts';
import { localProjectCopy } from './local-project-copy.ts';

const panels = new WeakMap<EditorState, () => void>();
function mount(s: EditorState) {
  let drafts: LocalDraft[] = [];
  let backups: SavedBackup[] = [];
  let issues: { id: string; reason: string }[] = [];
  let status = localProjectCopy().loading;
  let last = '';
  let queue = Promise.resolve();
  async function readBackups() {
    try {
      const db = await openBackups();
      try {
        backups = await db.list();
      } finally {
        db.close();
      }
    } catch {
      backups = [];
      status = localProjectCopy().backupsUnavailable;
    }
  }
  function run(action?: (db: LocalDraftStorage) => Promise<void>) {
    const task = queue.then(async () => {
      const db = await openLocalDrafts();
      try {
        if (action) await action(db);
        drafts = await db.list();
        issues = await db.issues();
        status = '';
      } finally {
        db.close();
      }
      await readBackups();
      show();
    });
    queue = task.catch((error) => {
      status = error instanceof Error ? error.message : localProjectCopy().storageUnavailable;
      show();
    });
    return task;
  }
  function show() {
    const controller = localController(s);
    const canCopy = s.connected && !!s.revision && s.member?.role !== 'viewer' && !controller?.blocked;
    render(
      h(LocalDrafts, {
        room: s.room,
        drafts,
        backups,
        issues,
        canCopy,
        status,
        recovery: controller?.recovery,
        saving: controller?.busy ?? false,
        online: navigator.onLine && supportsMembership(new URL(location.href)),
        ...localDraftPanelActions(s, run),
      }),
      el('local-drafts-panel'),
    );
  }
  window.addEventListener('online', show);
  window.addEventListener('offline', show);
  window.addEventListener('kinetic-local-projects-updated', () => {
    show();
    void run().catch(() => undefined);
  });
  window.addEventListener('kinetic-backups-updated', () => void run().catch(() => undefined));
  show();
  void run().catch(() => undefined);
  return () => {
    const key = JSON.stringify([s.connected, s.member?.role, s.room, s.revision?.rev]);
    if (last === key) return;
    last = key;
    show();
  };
}
export function updateLocalDrafts(s: EditorState) {
  let update = panels.get(s);
  if (!update) {
    update = mount(s);
    panels.set(s, update);
  }
  update();
}
