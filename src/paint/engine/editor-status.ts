import { registerPaintPort } from './paint-port-registry.js';
import type { EditorStatusId, EditorStatusPort } from '../ui/editor-status-types';

export const initialEditorStatus: Record<EditorStatusId, string> = {
  status: 'Images stay on your device unless you use private Gemini.',
  dimensions: '',
  recoveryStatus: 'Checking browser storage…',
};

// Each indicator has its own subscription; pointer updates do not render the sidebar.
export function createEditorStatus(renderNative: (id: EditorStatusId, value: string) => void) {
  const values = { ...initialEditorStatus };
  const listeners = new Map<EditorStatusId, Set<() => void>>();
  const port: EditorStatusPort = {
    getValue: (id) => values[id],
    subscribe(id, listener) {
      if (!listeners.has(id)) listeners.set(id, new Set());
      const group = listeners.get(id)!;
      group.add(listener);
      return () => group.delete(listener);
    },
  };
  return {
    ...port,
    set(id: EditorStatusId, value: string) {
      if (!Object.hasOwn(values, id) || values[id] === value) return;
      values[id] = value;
      const group = listeners.get(id);
      if (!group?.size) renderNative(id, value);
      else for (const listener of group) listener();
    },
    publish(target: EventTarget) {
      return registerPaintPort(target, 'editor-status', port);
    },
  };
}
