import { h, render } from 'preact';
import { LocalDrafts } from '../components/kinetic/LocalDrafts.tsx';
import { openLocalDrafts } from './local-draft-storage.ts';
import { openBackups, type SavedBackup } from './blueprint-backup-storage.ts';
import type { LocalDraft } from './local-draft-record.ts';
import type { EditorState } from './state.ts';
import { currentBackup, publishDraft } from './local-draft-actions.ts';
import { openDraft, openOnlineRoom } from './local-route.ts';
import { exportBackup } from './blueprint-backup-file.ts';
import { supportsMembership } from './member-connect.ts';
import { el } from './dom.ts';

const panels = new WeakMap<EditorState, () => void>();

function mount(s: EditorState) {
  let drafts: LocalDraft[] = [];
  let backups: SavedBackup[] = [];
  let status = 'Loading local drafts…';
  let last = '';
  let queue = Promise.resolve();

  function run(action?: (db: Awaited<ReturnType<typeof openLocalDrafts>>) => Promise<void>) {
    const task = queue.then(async () => {
      const db = await openLocalDrafts();
      try {
        if (action) await action(db);
        drafts = await db.list();
        const saved = await openBackups();
        try {
          backups = await saved.list();
        } finally {
          saved.close();
        }
        status = '';
      } finally {
        db.close();
        show();
      }
    });
    queue = task.catch(() => {
      status = 'Local draft storage unavailable.';
      show();
    });
    return task;
  }

  function show() {
    const canCopy = s.connected && !!s.revision && s.member?.role !== 'viewer';
    render(
      h(LocalDrafts, {
        room: s.room,
        drafts,
        backups,
        canCopy,
        online: navigator.onLine && supportsMembership(new URL(location.href)),
        status,
        onCreate: async (source) => {
          if (source === 'current' && (!s.connected || !s.revision || s.member?.role === 'viewer')) {
            throw new Error('Current design unavailable.');
          }
          const backup = source && source !== 'current' ? source.backup : currentBackup(s, !!source);
          await run(async (db) => openDraft((await db.create(backup)).id));
        },
        onOpen: openDraft,
        onRemove: (draft) =>
          run(async (db) => {
            if (!(await db.remove(draft.id, draft.revision))) throw new Error('Draft changed. Refresh and try again.');
          }),
        onExport: (draft) => exportBackup(draft.backup),
        onPublish: async (draft) => openOnlineRoom(await publishDraft(draft)),
        onRefresh: () => run(),
      }),
      el('local-drafts-panel'),
    );
  }
  window.addEventListener('online', show);
  window.addEventListener('offline', show);
  show();
  void run().catch(() => undefined);
  return () => {
    const key = JSON.stringify([s.connected, s.member?.role, s.room, s.revision?.rev]);
    if (last === key) return;
    last = key;
    show();
    if (s.room.startsWith('local-')) void run().catch(() => undefined);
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
