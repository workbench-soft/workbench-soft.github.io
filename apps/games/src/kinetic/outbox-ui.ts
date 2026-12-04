import type { EditorState } from './state.ts';
import { EditFlight } from './outbox-flight.ts';
import { DurableEditController } from './outbox-controller.ts';
import { openOutbox } from './outbox-storage.ts';
import { parseEditResult, supportsVersionedEdits } from './revision-sync.ts';
import { editCapability } from './edit-capability.ts';
import { updateFeedback } from './feedback-ui.ts';
import { showSaveStatus } from './save-status-ui.ts';

const controllers = new WeakMap<EditorState, DurableEditController>();
const failures = new WeakSet<EditorState>();
const edits = new Set([
  'put',
  'edit',
  'delete',
  'disconnect',
  'unlink',
  'link',
  'translate-parts',
  'history-undo',
  'history-redo',
]);
const notice = (message: string) => updateFeedback('notice', message);

export async function prepareOutbox(s: EditorState) {
  if (!s.member || s.member.role === 'viewer' || controllers.has(s) || failures.has(s)) return;
  showSaveStatus(s, 'loading');
  try {
    const storage = await openOutbox();
    const flight = new EditFlight(s.room, s.member.participantId);
    const controller = new DurableEditController(flight, storage, notice, (status) => showSaveStatus(s, status));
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
}

// undefined means legacy transport may handle the message. Never downgrade an authenticated edit.
export function sendDurable(s: EditorState, value: object): boolean | undefined {
  if (!('t' in value) || value.t === 'cursor') return;
  const capability = editCapability(value);
  if (
    capability &&
    (!s.member || !supportsVersionedEdits(s.revision) || !s.revision?.editCapabilities?.includes(capability))
  ) {
    const label = capability === 'translate-parts' ? 'Group movement is' : 'Undo and redo are';
    notice(label + ' unavailable in this room. Reconnect before trying again.');
    return false;
  }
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
  if (typeof value.t !== 'string' || !edits.has(value.t)) return;
  if (!controller.submit(value)) {
    notice('Edit could not be queued. Review your change and try again.');
    return false;
  }
  return true;
}
