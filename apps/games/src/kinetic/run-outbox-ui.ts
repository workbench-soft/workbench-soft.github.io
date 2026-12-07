import { submitRunAction } from './run-control-submit.ts';
import type { EditorState } from './state.ts';
import type { RunOperation } from '../shared/machine-run-control-command.ts';
import { RunFlight } from './run-outbox-flight.ts';
import { RunOutboxController } from './run-outbox-controller.ts';
import { openRunOutbox } from './run-outbox-storage.ts';
import { runClient } from './run-control-state.ts';
import { parseRunResult } from './run-control-parse.ts';
import { updateRunAvailability } from './run-control-availability.ts';
import { updateFeedback } from './feedback-ui.ts';
import { isLevel } from '../shared/machine-levels.ts';

const controllers = new WeakMap<EditorState, RunOutboxController>();
export async function prepareRunOutbox(s: EditorState) {
  if (!s.member || s.member.role === 'viewer' || controllers.has(s)) return;
  const state = runClient(s);
  try {
    const storage = await openRunOutbox();
    const controller = new RunOutboxController(
      new RunFlight(s.room, s.member.participantId),
      storage,
      (status, message) => {
        if (state.status === status && message === undefined) return;
        state.status = status;
        if (message) {
          state.message = message;
          updateFeedback('notice', message);
        }
        updateRunAvailability(s);
      },
    );
    controllers.set(s, controller);
    await controller.load();
  } catch {
    state.status = 'error';
    state.message = 'Simulation storage is unavailable. Reload before continuing.';
  }
}
export function syncRunOutbox(s: EditorState, socket = s.socket) {
  if (!socket || s.socket !== socket) return;
  const state = runClient(s);
  if (!s.member || s.member.role === 'viewer') {
    state.status = 'unsupported';
    return;
  }
  controllers.get(s)?.snapshot(
    state.view && s.revision
      ? {
          rev: s.revision.rev,
          view: state.view,
          capabilities: state.capabilities,
          pose: state.pose,
        }
      : undefined,
    {
      send: (command) => {
        if (s.socket !== socket || socket.readyState !== WebSocket.OPEN) throw Error('Socket closed');
        socket.send(JSON.stringify(command));
      },
      reconnect: () => {
        if (s.socket === socket) socket.close();
      },
    },
  );
}
export function disconnectRunOutbox(s: EditorState) {
  const state = runClient(s);
  state.frame = undefined;
  state.pose = undefined;
  controllers.get(s)?.disconnect();
}
export function receiveRunResult(s: EditorState, value: unknown) {
  const result = parseRunResult(value);
  if (result) controllers.get(s)?.accept(result);
}
export const submitRunControl = (s: EditorState, op: RunOperation) =>
  submitRunAction(s, op, () => controllers.get(s)?.submit(op) ?? false);

// An older server may accept a new legacy action, but a pending outbox never
// falls back to raw transport (the common edit guard blocks it first).
export function sendReplacement(s: EditorState, value: object): boolean | undefined {
  if (!('t' in value) || (value.t !== 'reset' && value.t !== 'level')) return;
  const state = runClient(s);
  if (!state.capabilities.includes(value.t)) return;
  const op =
    value.t === 'reset'
      ? { t: 'reset' as const }
      : 'level' in value && isLevel(value.level)
        ? { t: 'level' as const, level: value.level }
        : undefined;
  if (op && controllers.get(s)?.submit(op)) return true;
  updateFeedback('notice', 'Wait for the saved simulation action or reconnect before changing the mission.');
  return false;
}
