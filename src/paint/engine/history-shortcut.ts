// Preserve native text editing while supporting history from tool controls.
type HistoryEvent = Pick<
  KeyboardEvent,
  'key' | 'code' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey' | 'isComposing' | 'defaultPrevented'
>;

export function historyShortcut(event: HistoryEvent, editingText = false) {
  if (editingText || event.defaultPrevented || event.isComposing || event.altKey) return null;
  if (!event.ctrlKey && !event.metaKey) return null;
  const key = event.key.toLowerCase();
  const nonLatin = !/^[a-z]$/.test(key);
  if (key === 'z' || (nonLatin && event.code === 'KeyZ')) return event.shiftKey ? 'redo' : 'undo';
  if (key === 'y' || (nonLatin && event.code === 'KeyY')) return 'redo';
  return null;
}
