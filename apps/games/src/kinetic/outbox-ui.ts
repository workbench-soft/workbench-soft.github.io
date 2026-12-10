import type { EditorState } from './state.ts';
import { EditFlight } from './outbox-flight.ts';
import { DurableEditController } from './outbox-controller.ts';
import { openOutbox } from './outbox-storage.ts';
import { parseEditResult, supportsVersionedEdits } from './revision-sync.ts';
import { isDurableEdit } from './edit-capability.ts';
import { emitEditSettlement } from './edit-settlement.ts';
import { updateFeedback } from './feedback-ui.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { admitDurableEdit } from './outbox-edit-guard.ts';
import { settleGroupCopies } from './group-action-result.ts';
import { inspector } from './inspector.ts';
import { sendReplacement } from './run-outbox-ui.ts';
import { placementText } from './terrain-reason.ts';

const controllers = new WeakMap<EditorState, DurableEditController>();
const failures = new WeakSet<EditorState>();
const notice = (message: string) => updateFeedback('notice', message);

export async function prepareOutbox(s: EditorState) {
  if (!s.member || s.member.role === 'viewer' || controllers.has(s) || failures.has(s)) return;
  showSaveStatus(s, 'loading');
  try {
    const storage = await openOutbox();
    const flight = new EditFlight(s.room, s.member.participantId);
    const controller = new DurableEditController(
      flight,
      storage,
      notice,
      (status) => showSaveStatus(s, status),
      (entry, receipt) => {
        if (settleGroupCopies(s, entry, receipt)) inspector(s);
      },
      (edit, accepted) => emitEditSettlement(s, edit, accepted),
    );
    controllers.set(s, controller);
    await controller.load();
  } catch {
    failures.add(s);
    showSaveStatus(s, 'error');
    notice('Local edit storage is unavailable. Reload before editing.');
  }
}

export function syncOutbox(s: EditorState, socket: WebSocket) {
  if (s.member?.role === 'viewer') return showSaveStatus(s, 'viewer');
  if (!s.member) return showSaveStatus(s, 'legacy');
  if (failures.has(s)) return showSaveStatus(s, 'error');
  controllers.get(s)?.snapshot(s.revision, {
    send: (command) => {
      if (s.socket !== socket || socket.readyState !== WebSocket.OPEN) throw new Error('Socket closed');
      socket.send(JSON.stringify(command));
    },
    reconnect: () => socket.close(),
  });
  if (!supportsVersionedEdits(s.revision)) showSaveStatus(s, 'unsupported');
}

export function disconnectOutbox(s: EditorState) {
  const controller = controllers.get(s);
  if (controller) controller.disconnect();
  else showSaveStatus(s, failures.has(s) ? 'error' : 'offline');
}

export function receiveEditResult(s: EditorState, value: unknown) {
  const result = parseEditResult(value);
  if (result) controllers.get(s)?.accept(result);
  if (result?.t === 'edit-reject' && result.code) notice(placementText(result.code, s.level));
}

// undefined means legacy transport may handle the message. Never downgrade an authenticated edit.
export function sendDurable(s: EditorState, value: object): boolean | undefined {
  if (!('t' in value) || value.t === 'cursor') return;
  if (!admitDurableEdit(s, value)) return false;
  if (!s.member) return;
  if (!supportsVersionedEdits(s.revision)) {
    notice('Room edit protocol is unavailable. Reconnect before editing.');
    return false;
  }
  const controller = controllers.get(s);
  if (!controller || controller.blocked) {
    notice('Waiting for local command storage or the previous edit. Please try again.');
    return false;
  }
  const replacement = sendReplacement(s, value);
  if (replacement !== undefined) return replacement;
  if (!isDurableEdit(value)) return;
  if (!controller.submit(value)) {
    notice('Edit could not be queued. Review your change and try again.');
    return false;
  }
  return true;
}
