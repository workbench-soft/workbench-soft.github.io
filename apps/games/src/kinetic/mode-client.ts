import type { EditorState } from './state.ts';
import type { ModeState } from '../shared/machine-mode-types.ts';
import { NOTICE_CODES, type ModeCommand, type ModeNoticeCode } from '../shared/machine-mode-command.ts';
import { turnWake } from '../shared/machine-mode-turns.ts';
import type { Blueprint } from '../shared/machine.ts';
import { updateFeedback } from './feedback-ui.ts';
import { modeAnnouncement } from './mode-announce.ts';
import { modeCopy } from './mode-copy.ts';

export type ModeView = {
  state: ModeState;
  you?: string;
  worlds?: Record<string, Blueprint>;
  // Local time minus server time, so countdowns follow the server clock.
  skew: number;
};

const views = new WeakMap<EditorState, ModeView>();
const synced = new WeakSet<WebSocket>();
const wakes = new WeakMap<EditorState, ReturnType<typeof setTimeout>>();
const listeners = new Set<(s: EditorState) => void>();

export const modeView = (s: EditorState) => views.get(s);
export const onModeView = (listener: (s: EditorState) => void) => listeners.add(listener);

export function sendMode(s: EditorState, cmd: ModeCommand) {
  if (s.socket?.readyState === WebSocket.OPEN) s.socket.send(JSON.stringify(cmd));
}

// Ask the server to settle a timer or an absence exactly when it falls due.
function scheduleWake(s: EditorState, view: ModeView) {
  clearTimeout(wakes.get(s));
  const { state } = view;
  if (state.phase !== 'playing') return;
  const away = state.players.find((p) => p.participantId === state.turn?.active)?.awayAt;
  const due = state.turn ? turnWake(state.turn, away) : state.competition?.deadline;
  if (due === undefined) return;
  const delay = Math.max(0, due + view.skew - Date.now()) + 250;
  wakes.set(
    s,
    setTimeout(() => sendMode(s, { t: 'mode-wake' }), Math.min(delay, 2 ** 31 - 1)),
  );
}

// Returns true when the message belonged to the mode protocol.
export function receiveMode(s: EditorState, msg: Record<string, unknown>, socket: WebSocket): boolean {
  if (!synced.has(socket) && s.member && s.member.role !== 'viewer') {
    synced.add(socket);
    socket.send(JSON.stringify({ t: 'mode-sync' }));
  }
  if (msg.t === 'mode-notice') {
    const code = msg.code as ModeNoticeCode;
    if (NOTICE_CODES.includes(code)) updateFeedback('notice', modeCopy()[code]);
    return true;
  }
  const current = views.get(s)?.state;
  if (msg.t === 'peers' && current && current.mode !== 'free' && current.phase === 'playing')
    sendMode(s, { t: 'mode-wake' });
  if (msg.t !== 'mode' || !msg.state || typeof msg.now !== 'number') return false;
  const view: ModeView = {
    state: msg.state as ModeState,
    you: typeof msg.you === 'string' ? msg.you : undefined,
    worlds: msg.worlds as ModeView['worlds'],
    skew: Date.now() - msg.now,
  };
  const announcement = modeAnnouncement(views.get(s), view, modeCopy());
  views.set(s, view);
  if (announcement) updateFeedback('notice', announcement);
  scheduleWake(s, view);
  for (const listener of listeners) listener(s);
  return true;
}
