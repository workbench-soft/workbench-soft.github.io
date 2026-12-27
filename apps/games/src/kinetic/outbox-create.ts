import { EditFlight } from './outbox-flight.ts';
import { DurableEditController } from './outbox-controller.ts';
import { openOutbox } from './outbox-storage.ts';
import { emitEditSettlement } from './edit-settlement.ts';
import { updateFeedback } from './feedback-ui.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { settleGroupCopies } from './group-action-result.ts';
import { inspector } from './inspector.ts';
import { refusalNotice } from './edit-refusal.ts';
import type { OutboxRecovery } from './outbox-recovery.ts';
import type { EditorState } from './state.ts';

export function prepareEdits(s: EditorState, actor: string, controllers: OutboxRecovery<DurableEditController>) {
  return controllers.prepare(
    s,
    () => {
      showSaveStatus(s, 'loading');
      return openOutbox();
    },
    (storage, failed) =>
      new DurableEditController(
        new EditFlight(s.room, actor),
        storage,
        (message) => updateFeedback('notice', refusalNotice(s, message)),
        (status, queued) => {
          if (status === 'error') failed();
          showSaveStatus(s, status, queued);
        },
        (entry, receipt) => {
          if (settleGroupCopies(s, entry, receipt)) inspector(s);
        },
        (edit, accepted) => emitEditSettlement(s, edit, accepted),
      ),
  );
}
