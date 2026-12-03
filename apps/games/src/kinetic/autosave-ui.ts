import { h, render } from 'preact';
import { AutosaveRecovery } from '../components/kinetic/AutosaveRecovery.tsx';
import { decodeAutosave, publicAutosaveRoom, type Autosave } from './autosave-record.ts';
import { openAutosaves } from './autosave-storage.ts';
import { openBackups } from './blueprint-backup-storage.ts';
import { exportBackup } from './blueprint-backup-file.ts';
import { forkPrivateRoom } from './private-room-api.ts';
import { roomLink } from './room-address.ts';
import { supportsMembership } from './member-connect.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

function mount(s: EditorState) {
  let entry: Autosave | undefined;
  let status = 'Loading local recovery…';
  let lastRev = -1;
  let pending: Autosave | undefined;
  let busy = false;

  function show() {
    render(
      h(AutosaveRecovery, {
        entry,
        status,
        online: navigator.onLine && supportsMembership(new URL(location.href)),
        onExport: (saved) => exportBackup(saved.backup),
        onKeep: async (saved) => {
          const db = await openBackups();
          try {
            await db.add(saved.backup);
          } finally {
            db.close();
          }
        },
        onFork: async (saved) => {
          const room = await forkPrivateRoom(saved.backup);
          location.assign(roomLink(new URL(location.href), room));
        },
      }),
      el('autosave-recovery-panel'),
    );
  }

  async function pump() {
    if (busy) return;
    busy = true;
    try {
      const db = await openAutosaves();
      try {
        do {
          const next = pending;
          pending = undefined;
          if (next) await db.write(next);
          entry = await db.read(s.room);
          status = entry ? 'Local recovery copy saved.' : 'No local recovery copy yet.';
          show();
        } while (pending);
      } finally {
        db.close();
      }
    } catch {
      status = 'Local autosave failed. Online room is unaffected.';
      lastRev = -1;
      show();
    } finally {
      busy = false;
    }
  }

  window.addEventListener('online', show);
  window.addEventListener('offline', show);
  show();
  void pump();
  return () => {
    if (!s.connected || !s.revision || s.revision.rev <= lastRev) return;
    try {
      pending = decodeAutosave({
        schemaVersion: 1,
        room: s.room,
        rev: s.revision.rev,
        backup: {
          schemaVersion: 1,
          catalogVersion: 1,
          name: 'Workshop autosave ' + s.room.slice(0, 8),
          savedAt: Date.now(),
          level: s.level,
          design: s.design,
        },
      });
      lastRev = pending.rev;
      void pump();
    } catch {
      status = 'Invalid design; local recovery not updated.';
      show();
    }
  };
}

const panels = new WeakMap<EditorState, () => void>();
export function updateAutosave(s: EditorState) {
  if (!publicAutosaveRoom(s.room)) return;
  let update = panels.get(s);
  if (!update) {
    update = mount(s);
    panels.set(s, update);
  }
  update();
}
