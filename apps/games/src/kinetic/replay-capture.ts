import type { EditorState } from './state.ts';
import { runClient } from './run-control-state.ts';
import { inspectionState } from './inspection-state.ts';
import { captureLocalReplay, hasLocalInspection } from './inspection-local.ts';
import { inspectionError } from './inspection-parse.ts';

type Pending = { requestId: string; socket: WebSocket; finish: (value?: unknown, error?: Error) => void };
const pending = new WeakMap<EditorState, Pending>();
export function replayCaptureReason(s: EditorState) {
  const run = runClient(s);
  if (!s.connected) return 'Reconnect before capturing a replay.';
  if (!inspectionState(s).supported) return 'Replay capture is unavailable in this room.';
  if (s.phase === 'running') return 'Pause the simulation to capture its current run.';
  if (!run.view?.tick) return 'Run or Step the machine before capturing a replay.';
  if (!['idle', 'unsupported'].includes(run.status)) return 'Wait for the simulation to finish saving.';
  return '';
}
export function captureReplay(s: EditorState, signal: AbortSignal): Promise<unknown> {
  const reason = replayCaptureReason(s);
  if (signal.aborted) return Promise.reject(Error('Replay capture cancelled.'));
  if (reason) return Promise.reject(Error(reason));
  if (hasLocalInspection(s)) return captureLocalReplay(s);
  const socket = s.socket,
    view = runClient(s).view;
  if (!socket || socket.readyState !== WebSocket.OPEN || !view || !s.revision)
    return Promise.reject(Error('Reconnect before capturing a replay.'));
  disconnectReplay(s);
  const requestId = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const abort = () => finish(undefined, Error('Replay capture cancelled.'));
    const timer = setTimeout(
      () => finish(undefined, Error('Replay capture timed out. Reconnect and try again.')),
      8000,
    );
    const finish: Pending['finish'] = (value, error) => {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      pending.delete(s);
      if (error) reject(error);
      else resolve(value);
    };
    signal.addEventListener('abort', abort, { once: true });
    pending.set(s, { requestId, socket, finish });
    try {
      socket.send(
        JSON.stringify({
          t: 'replay-request',
          v: 1,
          requestId,
          expectedRev: s.revision!.rev,
          expectedControlRev: view.controlRev,
        }),
      );
    } catch {
      finish(undefined, Error('Connection interrupted. Reconnect and capture again.'));
    }
  });
}
export function receiveReplay(s: EditorState, value: unknown, socket: WebSocket) {
  const flight = pending.get(s);
  if (!flight || flight.socket !== socket || !value || typeof value !== 'object') return false;
  const packet = value as { t: string; v: number; requestId: string; document: unknown };
  if (packet.requestId !== flight.requestId || packet.v !== 1) return false;
  const error = inspectionError(value);
  if (error) flight.finish(undefined, Error(error.message));
  else if (packet.t === 'replay-result') flight.finish(packet.document);
  else return false;
  return true;
}
export function disconnectReplay(s: EditorState) {
  pending.get(s)?.finish(undefined, Error('Connection interrupted. Capture the replay again after reconnecting.'));
}
