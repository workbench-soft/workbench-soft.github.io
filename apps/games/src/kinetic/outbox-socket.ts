import type { EditorState } from './state.ts';
import type { Link } from './outbox-link.ts';
import { RESUME, RESUME_PROTOCOL } from '../shared/machine-resume.ts';

/** The outbox's view of one room socket. It refuses to send once a newer socket replaced it. */
export function outboxLink(s: EditorState, socket: WebSocket): Link {
  const open = () => {
    if (s.socket !== socket || socket.readyState !== WebSocket.OPEN) throw new Error('socket closed');
  };
  return {
    send: (command) => {
      open();
      socket.send(JSON.stringify(command));
    },
    reconnect: () => socket.close(),
    resume: (pending, lastRev) => {
      open();
      socket.send(JSON.stringify({ t: RESUME, v: RESUME_PROTOCOL, lastRev, pending }));
    },
  };
}
