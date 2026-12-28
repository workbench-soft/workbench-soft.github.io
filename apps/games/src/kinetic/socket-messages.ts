import type { EditorState } from './state.ts';
import type { Incoming } from './protocol.ts';
import type { watchSocket } from './socket-liveness.ts';
import { inMissionOrder } from './mission-data-gate.ts';
import { receiveRoomMessage } from './connection-message.ts';

type Welcome = Extract<Incoming, { t: 'welcome' }>;

/**
 * The message handler of one room socket. Once a newer socket replaces it, every
 * late message from this one is dropped, so an old connection cannot change state.
 */
export function socketMessages(
  s: EditorState,
  socket: WebSocket,
  liveness: ReturnType<typeof watchSocket>,
  verify: (msg: Welcome) => boolean,
) {
  let welcomed = false;
  let frameAck = false;
  let frameCount = 0;
  return (event: { data: unknown }) => {
    if (s.socket !== socket || s.membershipDenied) return;
    let msg: Incoming;
    try {
      msg = JSON.parse(String(event.data)) as Incoming;
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'welcome') {
      if (!verify(msg)) return;
      s.own = msg.id;
      welcomed = true;
      frameAck = msg.frameAck === true;
      liveness.welcome(msg.heartbeat);
    }
    if (!welcomed) return;
    if (msg.t === 'pong') return liveness.pong(msg.v);
    receiveRoomMessage(s, msg, socket);
    // A snapshot of a mission waits for the mission data, so ask only after it was applied.
    if (msg.t === 'state')
      inMissionOrder(socket, undefined, () => {
        if (s.socket === socket && s.connected) liveness.synchronized();
      });
    if (frameAck && msg.t === 'frame' && ++frameCount % 4 === 0 && socket.readyState === WebSocket.OPEN)
      socket.send(JSON.stringify({ t: 'frame-ack', count: frameCount }));
  };
}
