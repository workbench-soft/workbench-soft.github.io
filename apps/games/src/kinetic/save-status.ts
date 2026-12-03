import type { FlightStatus } from './outbox-flight.ts';

export type SaveStatus =
  | 'local-saving'
  | 'local-saved'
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

export const saveLabels: Record<SaveStatus, string> = {
  'local-saving': 'Saving local draft…',
  'local-saved': 'Draft saved on this device. Not synchronized.',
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
