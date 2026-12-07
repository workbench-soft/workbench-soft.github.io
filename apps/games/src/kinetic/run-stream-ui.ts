import type { EditorState } from './state.ts';
import { runClient } from './run-control-state.ts';
import { RunStreamLiveness } from './run-stream-liveness.ts';

const streams = new WeakMap<WebSocket, RunStreamLiveness>();

export function observeRunStream(s: EditorState, socket: WebSocket) {
  const state = runClient(s),
    view = state.view;
  const key =
    s.connected && s.running && view?.runId
      ? [view.runId, view.controlRev, state.frame ?? -1].join(':')
      : undefined;
  let watch = streams.get(socket);
  if (!watch && key !== undefined) {
    watch = new RunStreamLiveness(
      () => socket.close(4001, 'Simulation stream timed out'),
      () => document.visibilityState !== 'hidden',
    );
    const resume = () => watch!.resume();
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('online', resume);
    socket.addEventListener(
      'close',
      () => {
        watch!.stop();
        document.removeEventListener('visibilitychange', resume);
        window.removeEventListener('online', resume);
        streams.delete(socket);
      },
      { once: true },
    );
    streams.set(socket, watch);
  }
  watch?.observe(key);
}
