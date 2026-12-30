import { useCallback, useSyncExternalStore } from 'react';
import { translate } from './translate';
import { resultLocales } from './result-copy';
import { en } from './text/file-en';
import type { EditorStatusId, EditorStatusPort } from './editor-status-types';

const historyResults = [resultLocales.en.undone, resultLocales.en.redone].map((message) => message.split('{0}')[0]);
const [savedStart, savedEnd] = en.savedLocally.split('{0}');

function isRoutineAutosave(message: string) {
  return (
    (message.startsWith('Saving ') && message.endsWith(' locally…')) ||
    (message.startsWith(savedStart) && message.endsWith(savedEnd))
  );
}

export function EditorStatus({ id, port }: { id: EditorStatusId; port: EditorStatusPort }) {
  const subscribe = useCallback((listener: () => void) => port.subscribe(id, listener), [id, port]);
  const getSnapshot = useCallback(() => port.getValue(id), [id, port]);
  const message = useSyncExternalStore(subscribe, getSnapshot);
  const { text, lang } = translate(message);
  if (id === 'recoveryStatus') {
    return (
      <>
        <p className="guide" id="recoveryStatus" lang={lang}>
          {text}
        </p>
        <span className="spoken" id="recoveryAnnouncement" role="status" lang={lang}>
          {isRoutineAutosave(message) ? '' : text}
        </span>
      </>
    );
  }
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
