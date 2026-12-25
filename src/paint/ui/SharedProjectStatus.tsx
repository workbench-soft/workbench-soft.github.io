import { useRef, useSyncExternalStore } from 'react';
import { getEditorStatus } from '../collaboration/editor-status';
import { editorConnectionLabel } from '../collaboration/editor-status-model';
import { SharedProjectPanel } from './SharedProjectPanel';
import { SharedParticipants } from './SharedParticipants';
import { translate } from './translate';
import { fill, uiText } from './ui-text';

export function SharedProjectStatus({ target }: { target: EventTarget }) {
  const port = getEditorStatus(target);
  const state = useSyncExternalStore(port.subscribe, port.getSnapshot, () => null);
  const details = useRef<HTMLDetailsElement>(null);
  if (!state) return null;
  const { people } = uiText();
  const label = translate(editorConnectionLabel(state)).text;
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
      <summary aria-label={`${people.shared}: ${label}`}>
        <span role="status" aria-live="polite" aria-atomic="true">
          {fill(people.sharedState, label)}
        </span>
      </summary>
      <SharedProjectPanel state={state} port={port} participants={<SharedParticipants target={target} />} />
    </details>
  );
}
