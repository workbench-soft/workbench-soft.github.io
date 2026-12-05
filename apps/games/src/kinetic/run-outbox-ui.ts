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
