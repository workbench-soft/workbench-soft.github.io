import { saveLabels, type SaveStatus as Status } from '../../kinetic/save-status.ts';
import { outboxQueueCopy } from '../../kinetic/outbox-queue-copy.ts';
import { countText } from '../../kinetic/i18n/count-text.ts';

export function SaveStatus({ status, queued = 0 }: { status: Status; queued?: number }) {
  const copy = outboxQueueCopy();
  return (
    <output id="save-status" data-status={status} data-queued={queued}>
      {saveLabels[status]}
      {queued > 0 && ' ' + countText(copy.lang, copy.queued, queued)}
    </output>
  );
}
