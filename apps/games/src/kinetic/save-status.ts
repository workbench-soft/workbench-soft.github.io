import { runTextCopy } from './run-text-copy.ts';
import { outboxQueueCopy } from './outbox-queue-copy.ts';
import { countText } from './i18n/count-text.ts';
import type { EditFlight, FlightStatus } from './outbox-flight.ts';
import { supportsVersionedEdits } from './revision-sync.ts';

export type SaveStatus =
  | 'local-saving'
  | 'local-saved'
  | 'local-conflict'
  | 'local-conflict-saved'
  | 'local-error'
  | 'local-unavailable'
  | 'local-run-error'
  | 'loading'
  | 'offline'
  | 'saving'
  | 'waiting'
  | 'saved'
  | 'conflict'
  | 'rejected'
  | 'error'
  | 'viewer'
  | 'legacy'
  | 'unsupported';

export type SaveFlags = { ready: boolean; busy: boolean; failed: boolean; outcome?: 'conflict' | 'rejected' };

export function saveStatus(flags: SaveFlags, online: boolean, flight: FlightStatus): SaveStatus {
  if (flags.failed) return 'error';
  if (!flags.ready) return 'loading';
  if (!online) return flags.busy || flight !== 'idle' ? 'waiting' : 'offline';
  if (flight === 'hold') return 'waiting';
  if (flags.busy || flight !== 'idle') return 'saving';
  return flags.outcome ?? 'saved';
}

export function outboxSaveStatus(flags: SaveFlags, online: boolean, flight: EditFlight): SaveStatus {
  if (!flags.failed && online && !supportsVersionedEdits(flight.revision)) return 'unsupported';
  return saveStatus(flags, online, flight.status);
}

// Read once by the status line; the page reloads when the language changes.
export const saveLabels: Record<SaveStatus, string> = runTextCopy().labels;

/** The status in words, with the number of edits that still wait to be sent. */
export function saveStatusText(status: SaveStatus, queued: number) {
  const copy = outboxQueueCopy();
  return saveLabels[status] + (queued > 0 ? ' ' + countText(copy.lang, copy.queued, queued) : '');
}
