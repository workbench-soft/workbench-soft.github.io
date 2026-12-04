import type { SharedRoomError } from './shared-room-types';

export const sharedRoomErrors: Readonly<Record<SharedRoomError, string>> = Object.freeze({
  preview: 'The upload preview is unavailable. Complete the current edit and try again.',
  changed: 'Your local project changed. Refresh the preview and review it again before sharing.',
  conflict:
    'The shared project changed before this action was confirmed. Your draft is saved for export. Reopen the current project before trying again.',
  generation:
    'The shared project was resized or restored. Your saved copy and pending changes are preserved for export. Open the current project explicitly to continue.',
  invitation: 'This invitation is invalid, expired or already used. Ask the owner for a new link.',
  access: 'This action is not permitted. Your access may have changed. Export a copy of any unsaved artwork.',
  network: 'The collaboration service could not be reached. Check your connection and try again.',
  storage: 'Local shared-project storage is unavailable. Export a copy before leaving or closing Paint.',
  tab: 'This shared project is open in another tab. Close it there before opening it here.',
  limit: 'This project or room exceeds the collaboration service limits.',
  operation: 'The action could not finish. Try again or export a copy of your artwork.',
});

export function sharedRoomErrorCode(error: unknown): SharedRoomError {
  try {
    const code = typeof error === 'object' && error !== null ? Reflect.get(error, 'code') : error;
    return typeof code === 'string' && Object.hasOwn(sharedRoomErrors, code) ? (code as SharedRoomError) : 'operation';
  } catch {
    return 'operation';
  }
}

export function sharedRoomErrorMessage(error: unknown): string {
  return sharedRoomErrors[sharedRoomErrorCode(error)];
}
