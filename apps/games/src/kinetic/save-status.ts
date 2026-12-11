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

export const saveLabels: Record<SaveStatus, string> = {
  'local-saving': 'Saving local project…',
  'local-saved': 'Project saved on this device.',
  'local-conflict': 'Project changed in another tab. Your attempted edit is available to export or save separately.',
  'local-conflict-saved':
    'Project changed in another tab. Your attempted edit was saved as a separate recovered project.',
  'local-error': 'Local save failed. Export your attempted edit or save it as a separate project.',
  'local-unavailable': 'Local project unavailable. Choose another project or restore a saved revision.',
  'local-run-error': 'The run checkpoint could not be saved. Your saved blueprint is intact.',
  loading: 'Opening local edit storage…',
  offline: 'Offline — waiting for room connection.',
  saving: 'Saving edit — awaiting confirmation…',
  waiting: 'Pending edit retained — waiting for synchronization.',
  saved: 'All local edits confirmed by the room.',
  conflict: 'Edit conflict — original change retained locally.',
  rejected: 'Edit rejected — original change retained locally.',
  error: 'Local edit storage unavailable — reload before editing.',
  viewer: 'View only — following the shared room.',
  legacy: 'Connected — durable edit recovery unavailable on this client.',
  unsupported: 'Unsupported room edit protocol — editing unavailable.',
};
