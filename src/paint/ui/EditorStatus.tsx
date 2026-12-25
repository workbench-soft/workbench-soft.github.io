import { useCallback, useSyncExternalStore } from 'react';
import { statusText } from './status-text';
import type { EditorStatusId, EditorStatusPort } from './editor-status-types';

export function EditorStatus({ id, port }: { id: EditorStatusId; port: EditorStatusPort }) {
  const subscribe = useCallback((listener: () => void) => port.subscribe(id, listener), [id, port]);
  const getSnapshot = useCallback(() => port.getValue(id), [id, port]);
  const { text, lang } = statusText(useSyncExternalStore(subscribe, getSnapshot));
  return <span lang={lang}>{text}</span>;
}
