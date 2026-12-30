import { useCallback, useSyncExternalStore } from 'react';
import { translate } from './translate';
import { resultLocales } from './result-copy';
import type { EditorStatusId, EditorStatusPort } from './editor-status-types';

const historyResults = [resultLocales.en.undone, resultLocales.en.redone].map((message) => message.split('{0}')[0]);

export function EditorStatus({ id, port }: { id: EditorStatusId; port: EditorStatusPort }) {
  const subscribe = useCallback((listener: () => void) => port.subscribe(id, listener), [id, port]);
  const getSnapshot = useCallback(() => port.getValue(id), [id, port]);
  const message = useSyncExternalStore(subscribe, getSnapshot);
  const { text, lang } = translate(message);
  if (id !== 'status') return <span lang={lang}>{text}</span>;
  const priority = historyResults.some((prefix) => message.startsWith(prefix));
  return (
    <>
      <span id="status" role="status" aria-live={priority ? 'off' : 'polite'}>
        <span lang={lang}>{text}</span>
      </span>
      <span id="statusResult" className="spoken" aria-live="assertive" aria-atomic="true" lang={lang}>
        {priority ? text : ''}
      </span>
    </>
  );
}
