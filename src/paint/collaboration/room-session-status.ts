import { normalizeEditorStatus } from './editor-status-model';
import type { EditorStatusSnapshot } from './editor-status-types';

export function createRoomSessionStatus(initial: Partial<EditorStatusSnapshot>) {
  let snapshot = normalizeEditorStatus(initial);
  const listeners = new Set<() => void>();
  return {
    source: {
      getSnapshot: () => snapshot,
      subscribe(listener: () => void) {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
    },
    update(patch: Partial<EditorStatusSnapshot>) {
      const next = normalizeEditorStatus({ ...snapshot, ...patch });
      if (JSON.stringify(snapshot) === JSON.stringify(next)) return;
      snapshot = next;
      for (const listener of listeners) listener();
    },
    dispose: () => listeners.clear(),
  };
}
