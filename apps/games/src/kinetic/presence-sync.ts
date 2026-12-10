import type { EditorState } from './state.ts';
import { selectionIds } from './selection-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { presenceCopy } from './presence-copy.ts';
import { expireRemotePresence, partHolder } from './presence-model.ts';
import {
  PRESENCE,
  PRESENCE_PARTS,
  PRESENCE_REFRESH,
  PRESENCE_VERSION,
  emptyClaim,
  type PresenceClaim,
} from '../shared/machine-presence.ts';

// Above the server's 150 ms floor so network jitter does not drop the latest claim.
export const PRESENCE_SEND_INTERVAL = 250;
const idle = JSON.stringify({ selected: [] });
type Local = { sent: string; sentAt: number; noticed: string; timer?: ReturnType<typeof setTimeout> };
const locals = new WeakMap<EditorState, Local>();

export function localClaim(s: Pick<EditorState, 'selected' | 'selectedIds' | 'drag'>): PresenceClaim {
  const selected = selectionIds(s).slice(0, PRESENCE_PARTS);
  return s.drag ? { selected, dragging: s.drag.id } : { selected };
}

function local(s: EditorState) {
  let value = locals.get(s);
  if (!value) locals.set(s, (value = { sent: idle, sentAt: -Infinity, noticed: '' }));
  return value;
}

function schedule(s: EditorState, entry: Local, ms: number) {
  clearTimeout(entry.timer);
  entry.timer = setTimeout(s.invalidate, ms);
}

// Soft lease: name the other player, never block the local edit.
function noticeHolder(s: EditorState, entry: Local, claim: PresenceClaim, now: number) {
  const key = claim.selected.join(' ');
  if (key === entry.noticed) return;
  entry.noticed = key;
  const holder = claim.selected.length ? partHolder(s, claim.selected, now) : undefined;
  if (!holder) return;
  const copy = presenceCopy();
  updateFeedback('notice', copy.editing(copy.player(holder.label)));
}

const online = (s: EditorState) => !s.localSend && s.connected && !!s.own && s.socket?.readyState === WebSocket.OPEN;

export function syncPresence(s: EditorState, now = Date.now()) {
  const entry = local(s);
  const claim = localClaim(s);
  noticeHolder(s, entry, claim, now);
  if (!online(s)) return;
  const key = JSON.stringify(claim);
  const refresh = !emptyClaim(claim) && now - entry.sentAt >= PRESENCE_REFRESH;
  if (key === entry.sent && !refresh) return;
  const wait = PRESENCE_SEND_INTERVAL - (now - entry.sentAt);
  if (wait > 0) return schedule(s, entry, wait);
  s.socket?.send(JSON.stringify({ t: PRESENCE, v: PRESENCE_VERSION, ...claim }));
  entry.sent = key;
  entry.sentAt = now;
  if (emptyClaim(claim)) clearTimeout(entry.timer);
  else schedule(s, entry, PRESENCE_REFRESH);
}

// A new socket starts with no claim on the server, so the next frame sends the current one.
export function resetLocalPresence(s: EditorState) {
  const entry = local(s);
  entry.sent = idle;
  entry.sentAt = -Infinity;
  s.invalidate();
}

// Called every drawn frame: send the local claim and report whether a remote claim expired.
export function presenceFrame(s: EditorState, now = Date.now()) {
  syncPresence(s, now);
  return expireRemotePresence(s, now);
}
