import { useRef, useSyncExternalStore } from 'react';
import { getEditorStatus } from '../collaboration/editor-status';
import { editorConnectionLabel } from '../collaboration/editor-status-model';
import { SharedProjectPanel } from './SharedProjectPanel';
import { SharedParticipants } from './SharedParticipants';

export function SharedProjectStatus({ target }: { target: EventTarget }) {
  const port = getEditorStatus(target);
  const state = useSyncExternalStore(port.subscribe, port.getSnapshot, () => null);
  const details = useRef<HTMLDetailsElement>(null);
  if (!state) return null;
  return (
    <details
      className="shared-project"
      ref={details}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !details.current?.open) return;
        event.preventDefault();
        event.stopPropagation();
        details.current.open = false;
        details.current.querySelector('summary')?.focus();
      }}
    >
      <summary aria-label={`Shared project: ${editorConnectionLabel(state)}`}>
        <span role="status" aria-live="polite" aria-atomic="true">
          Shared · {editorConnectionLabel(state)}
        </span>
      </summary>
      <SharedProjectPanel state={state} port={port} participants={<SharedParticipants target={target} />} />
    </details>
  );
}
