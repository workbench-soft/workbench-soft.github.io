import { useCallback, useSyncExternalStore } from 'react';
import type { EditorStatusId, EditorStatusPort } from './editor-status-types';

export function EditorStatus({ id, port }: { id: EditorStatusId; port: EditorStatusPort }) {
  const subscribe = useCallback((listener: () => void) => port.subscribe(id, listener), [id, port]);
  const getSnapshot = useCallback(() => port.getValue(id), [id, port]);
  return useSyncExternalStore(subscribe, getSnapshot);
}
