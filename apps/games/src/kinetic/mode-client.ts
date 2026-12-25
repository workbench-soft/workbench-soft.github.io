import type { EditorState } from './state.ts';
import type { ModeState } from '../shared/machine-mode-types.ts';
import type { ModeCommand } from '../shared/machine-mode-command.ts';
import { isModeNoticeCode } from '../shared/machine-mode-notice.ts';
import { authorizeAction } from '../shared/machine-mode-policy.ts';
import { hostWake, turnWake } from '../shared/machine-mode-turns.ts';
import type { Blueprint } from '../shared/machine.ts';
import { updateFeedback } from './feedback-ui.ts';
import { modeCopy } from './mode-copy.ts';
import { modeNews } from './mode-view-model.ts';

export type ModeView = {
  state: ModeState;
  you?: string;
  worlds?: Record<string, Blueprint>;
  // Local time minus server time, so countdowns follow the server clock.
  skew: number;
};

const views = new WeakMap<EditorState, ModeView>();
const synced = new WeakSet<WebSocket>();
type Timers = WeakMap<EditorState, ReturnType<typeof setTimeout>>;
const wakes: Timers = new WeakMap();
const arrivals: Timers = new WeakMap();
const listeners = new Set<(s: EditorState) => void>();

export const modeView = (s: EditorState) => views.get(s);
export const onModeView = (listener: (s: EditorState) => void) => listeners.add(listener);

/** Why the game mode keeps this player from running the machine now, if it does. */
export function modeRunBlock(s: EditorState): string | undefined {
  const view = views.get(s);
  const code = view && authorizeAction(view.state, view.you, { kind: 'run' });
  return code && modeCopy()[code === 'competition-locked' ? 'runLocked' : code];
}

/** False when the connection just dropped and the command could not leave. */
export function sendMode(s: EditorState, cmd: ModeCommand) {
  if (s.socket?.readyState !== WebSocket.OPEN) return false;
  s.socket.send(JSON.stringify(cmd));
  return true;
}

// Ask the server to settle a timer or an absence exactly when it falls due.
function scheduleWake(s: EditorState, view: ModeView) {
  clearTimeout(wakes.get(s));
  const { state } = view;
  if (state.mode === 'free') return;
  const away = state.players.find((p) => p.participantId === state.turn?.active)?.awayAt;
  const round = state.turn ? turnWake(state.turn, away) : state.competition?.deadline;
  const due = Math.min(hostWake(state) ?? Infinity, (state.phase === 'playing' && round) || Infinity);
  if (due === Infinity) return;
  wakeIn(wakes, s, Math.max(0, due + view.skew - Date.now()) + 250);
}

// When a whole room rejoins, a wake for each arrival would spend the server's allowance
// for this player's own commands, so arrivals share one wake.
function wakeIn(timers: Timers, s: EditorState, delay: number) {
  clearTimeout(timers.get(s));
  timers.set(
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
    if (isModeNoticeCode(msg.code)) updateFeedback('notice', modeCopy()[msg.code]);
    return true;
  }
  const current = views.get(s)?.state;
  if (msg.t === 'peers' && current && current.mode !== 'free') wakeIn(arrivals, s, 250);
  if (msg.t !== 'mode' || !msg.state || typeof msg.now !== 'number') return false;
  const view: ModeView = {
    state: msg.state as ModeState,
    you: typeof msg.you === 'string' ? msg.you : undefined,
    worlds: msg.worlds as ModeView['worlds'],
    skew: Date.now() - msg.now,
  };
  const news = modeNews(current, view, modeCopy());
  if (news) updateFeedback('notice', news);
  views.set(s, view);
  scheduleWake(s, view);
  for (const listener of listeners) listener(s);
  return true;
}
