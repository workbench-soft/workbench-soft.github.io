// Generated from src/paint/engine/history-shortcut.ts. Do not edit directly.
export function historyShortcut(event, editingText = false) {
  if (editingText || event.defaultPrevented || event.isComposing || event.altKey) return null;
  if (!event.ctrlKey && !event.metaKey) return null;
  const key = event.key.toLowerCase();
  const nonLatin = !/^[a-z]$/.test(key);
  if (key === 'z' || (nonLatin && event.code === 'KeyZ')) return event.shiftKey ? 'redo' : 'undo';
  if (key === 'y' || (nonLatin && event.code === 'KeyY')) return 'redo';
  return null;
}
