import { OutboxRecovery } from './outbox-recovery.ts';
import type { EditorState } from './state.ts';
import { readRefusal } from './edit-refusal.ts';
import { prepareEdits } from './outbox-create.ts';
import type { DurableEditController } from './outbox-controller.ts';
import { parseEditResult, supportsVersionedEdits } from './revision-sync.ts';
import { isDurableEdit } from './edit-capability.ts';
import { updateFeedback } from './feedback-ui.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { admitDurableEdit } from './outbox-edit-guard.ts';
import { sendReplacement } from './run-outbox-ui.ts';
import { outboxLink } from './outbox-socket.ts';
import { parseResumeReceipts } from '../shared/machine-resume.ts';
import { outboxNoticeCopy, outboxQueueCopy } from './outbox-notice-copy.ts';
import { readQueued } from './save-status-state.ts';
import { QUEUE_LIMIT, QUEUEABLE } from './outbox-queue.ts';

const controllers = new OutboxRecovery<DurableEditController>();
const notice = (message: string) => updateFeedback('notice', message);

export async function prepareOutbox(s: EditorState) {
  const member = s.member;
  if (!member || member.role === 'viewer') return;
  try {
    await prepareEdits(s, member.participantId, controllers);
  } catch {
    showSaveStatus(s, 'error');
    notice(outboxNoticeCopy().storageError);
  }
}

export function syncOutbox(s: EditorState, socket: WebSocket) {
  if (s.member?.role === 'viewer') return showSaveStatus(s, 'viewer');
  if (!s.member) return showSaveStatus(s, 'legacy');
  if (controllers.failed(s)) return showSaveStatus(s, 'error');
  const controller = controllers.get(s);
  if (controller) controller.snapshot(s.revision, outboxLink(s, socket));
  else if (!supportsVersionedEdits(s.revision)) showSaveStatus(s, 'unsupported');
}

export function disconnectOutbox(s: EditorState) {
  const controller = controllers.get(s);
  if (controller) controller.disconnect();
  else showSaveStatus(s, controllers.failed(s) ? 'error' : 'offline');
}

export function receiveEditResult(s: EditorState, value: unknown) {
  const result = parseEditResult(value);
  const reason = result && readRefusal(s, result);
  if (result) controllers.get(s)?.accept(result);
  if (reason) notice(reason);
}

export function receiveResumeReceipts(s: EditorState, value: unknown) {
  const answer = parseResumeReceipts(value);
  if (answer) controllers.get(s)?.receipts(answer);
}

// undefined means legacy transport may handle the message. Never downgrade an authenticated edit.
export function sendDurable(s: EditorState, value: object): boolean | undefined {
  if (!('t' in value) || value.t === 'cursor') return;
  if (!admitDurableEdit(s, value)) return false;
  if (!s.member) return;
  if (!supportsVersionedEdits(s.revision)) {
    notice(outboxNoticeCopy().protocol);
    return false;
  }
  const controller = controllers.get(s);
  const queueable = QUEUEABLE.has(value.t as string);
  if (!controller || !controller.accepting || (controller.blocked && !queueable)) {
    const full = queueable && readQueued(s) >= QUEUE_LIMIT;
    notice(full ? outboxQueueCopy().full : outboxNoticeCopy().waiting);
    return false;
  }
  const replacement = sendReplacement(s, value);
  if (replacement !== undefined) return replacement;
  if (!isDurableEdit(value)) return;
  if (!controller.submit(value)) {
    notice(outboxNoticeCopy().notQueued);
    return false;
  }
  return true;
}
