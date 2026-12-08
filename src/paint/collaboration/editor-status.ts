import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { normalizeEditorStatus } from './editor-status-model';
import type {
  EditorStatusActions,
  EditorStatusLease,
  EditorStatusPort,
  EditorStatusSnapshot,
} from './editor-status-types';

// A stable target-scoped port survives leaving/rejoining and separate engine/UI bundles.
const key = Symbol.for('workbench-soft.paint.collaboration-status.v1');
type Record = {
  port: EditorStatusPort;
  publish: (initial: Partial<EditorStatusSnapshot>, actions: EditorStatusActions) => EditorStatusLease;
};

function statusRecord(target: EventTarget): Record {
  const existing = Reflect.get(target, key) as Record | undefined;
  if (existing) return existing;
  let snapshot: EditorStatusSnapshot | null = null;
  let owner: symbol | null = null;
  let commands: EditorStatusActions | null = null;
  const listeners = new Set<() => void>();
  function set(next: EditorStatusSnapshot | null) {
    if (
      snapshot === next ||
      (snapshot &&
        next &&
        Object.keys(next).every(
          (field) => snapshot?.[field as keyof EditorStatusSnapshot] === next[field as keyof EditorStatusSnapshot],
        ))
    )
      return;
    snapshot = next;
    for (const listener of listeners) listener();
  }
  const port: EditorStatusPort = {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    leave: () => commands?.leave(),
    exportProject: () => commands?.exportProject(),
    async discardRejected() {
      if (!commands?.discardRejected) throw new Error('No rejected recovery copy is open.');
      await commands.discardRejected();
    },
  };
  const record: Record = {
    port,
    publish(initial, actions) {
      if (owner) throw new Error('A shared project status is already attached.');
      const next = normalizeEditorStatus(initial);
      const identity = Symbol('shared-status-owner');
      owner = identity;
      commands = actions;
      set(next);
      return {
        update(patch) {
          if (owner === identity) set(normalizeEditorStatus({ ...snapshot, ...patch }));
        },
        dispose() {
          if (owner !== identity) return;
          owner = null;
          commands = null;
          set(null);
        },
      };
    },
  };
  Reflect.set(target, key, record);
  registerPaintPort(target, 'collaboration-status', port);
  return record;
}

export function getEditorStatus(target: EventTarget): EditorStatusPort {
  return statusRecord(target).port;
}

// Only a trusted attached editor supplies these facts; provider sync is never a durability acknowledgement.
export function publishEditorStatus(
  target: EventTarget,
  initial: Partial<EditorStatusSnapshot>,
  actions: EditorStatusActions,
): EditorStatusLease {
  return statusRecord(target).publish(initial, actions);
}
