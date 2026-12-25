import { saveStatusText, type SaveStatus as Status } from '../../kinetic/save-status.ts';

// Plain text: save-status-announce.ts speaks for it, also while the inspector is closed.
export function SaveStatus({ status, queued = 0 }: { status: Status; queued?: number }) {
  return (
    <p id="save-status" data-status={status} data-queued={queued}>
      {saveStatusText(status, queued)}
    </p>
  );
}
