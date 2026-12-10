import { selectionIds, selectionVersion } from './selection-state.ts';
import { localController } from './local-edit-session.ts';
import type { EditorState } from './state.ts';

export const selectionActor = (s: EditorState) =>
  s.localSend ? 'local:' + (localController(s)?.draft.id ?? s.room) : s.member?.participantId;
const contexts = new WeakMap<EditorState, { key: string; version: number }>();
const sockets = new WeakMap<WebSocket, number>();
let nextSocket = 0;
function socketIdentity(socket?: WebSocket) {
  if (!socket) return 0;
  let identity = sockets.get(socket);
  if (!identity) sockets.set(socket, (identity = ++nextSocket));
  return identity;
}

export function selectionActionContext(s: EditorState, camera = false) {
  const key = JSON.stringify([
    s.room,
    selectionActor(s),
    s.member?.role,
    s.connected,
    socketIdentity(s.socket),
    s.level,
    s.phase,
    s.localSend ? localController(s)?.draft.revision : s.revision?.rev,
    selectionVersion(s),
    selectionIds(s),
  ]);
  let context = contexts.get(s);
  if (!context || context.key !== key) {
    context = { key, version: (context?.version ?? 0) + 1 };
    contexts.set(s, context);
  }
  return JSON.stringify([
    context.version,
    key,
    ...(camera ? [s.width, s.height, s.scale, s.ox, s.oy, s.orbit, s.yaw, s.pitch, s.roll] : []),
  ]);
}

export function selectionUnchanged(s: EditorState, expected?: string, camera = false) {
  return expected === undefined || selectionActionContext(s, camera) === expected;
}
