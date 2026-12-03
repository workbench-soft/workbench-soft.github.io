export const initialEditorStatus = {
  status: 'Images stay on your device unless you use private Gemini.',
  dimensions: '',
  recoveryStatus: 'Checking browser storage…',
};

// Each indicator has its own subscription; pointer updates do not render the sidebar.
export function createEditorStatus(renderNative) {
  const values = { ...initialEditorStatus };
  const listeners = new Map();
  const port = {
    getValue: (id) => values[id],
    subscribe(id, listener) {
      if (!listeners.has(id)) listeners.set(id, new Set());
      const group = listeners.get(id);
      group.add(listener);
      return () => group.delete(listener);
    },
  };
  return {
    ...port,
    set(id, value) {
      if (!Object.hasOwn(values, id) || values[id] === value) return;
      values[id] = value;
      const group = listeners.get(id);
      if (!group?.size) renderNative(id, value);
      else for (const listener of group) listener();
    },
    publish(target) {
      target.addEventListener('paint:request-editor-status', (event) => event.detail?.(port));
      target.dispatchEvent(new Event('paint:editor-status-ready'));
    },
  };
}
