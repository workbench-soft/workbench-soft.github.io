import type { SelectionAction } from './selection-action-model.ts';

type Key = Pick<
  KeyboardEvent,
  'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey' | 'isComposing' | 'defaultPrevented'
>;

export function selectionShortcut(event: Key, enabled: boolean): SelectionAction | undefined {
  if (!enabled || event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey) return;
  const modified = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();
  if (!modified) return key === 'delete' || key === 'backspace' ? 'delete' : undefined;
  return key === 'c' ? 'copy' : key === 'v' ? 'paste' : key === 'd' ? 'duplicate' : undefined;
}
