import type { EditorStatusError, EditorStatusSnapshot } from './editor-status-types';

export const editorStatusErrors: Record<EditorStatusError, string> = {
  connection: 'The shared service could not be reached. Export a project copy to keep your work.',
  storage: 'Local shared-project storage is unavailable. Export a project copy before leaving.',
  access: 'Shared editing permission has changed. Export a project copy to keep unconfirmed changes.',
  conflict: 'The shared document changed in a way this editor cannot apply. Editing is paused. Export a copy.',
  projection: 'Shared changes could not be displayed. Editing is paused. Export a copy before leaving.',
  commit: 'An edit could not be shared. Editing is paused. Export a project copy before leaving.',
  'rejected-draft':
    'The server rejected a change after another edit. Your original draft is saved locally. Leave, then open its cached copy from Saved shared projects to export or discard it. This view shows the current server artwork.',
  'rejected-copy':
    'This read-only recovery copy contains the rejected change. Export it before discarding. The server artwork is unaffected.',
};

export function normalizeEditorStatus(value: Partial<EditorStatusSnapshot>): EditorStatusSnapshot {
  const projectName = value.projectName ?? 'Shared project';
  const historicalEpoch = value.historicalEpoch;
  const replacementDraft = value.replacementDraft;
  const copy = historicalEpoch !== undefined || replacementDraft === true;
  const role = value.role ?? 'viewer';
  const connection = value.connection ?? 'offline';
  const pendingOperations = value.pendingOperations ?? 0;
  const error = value.error ?? null;
  const providerSynced = value.providerSynced ?? false;
  const localReady = value.localReady ?? false;
  const durable = value.durable ?? false;
  if (
    (historicalEpoch !== undefined &&
      (!Number.isSafeInteger(historicalEpoch) ||
        historicalEpoch < 1 ||
        role !== 'viewer' ||
        pendingOperations !== 0)) ||
    (replacementDraft !== undefined &&
      (replacementDraft !== true ||
        historicalEpoch !== undefined ||
        role !== 'viewer' ||
        pendingOperations !== 0)) ||
    typeof projectName !== 'string' ||
    !projectName.trim() ||
    projectName.length > 120 ||
    !['owner', 'editor', 'viewer'].includes(role) ||
    !['connecting', 'connected', 'offline'].includes(connection) ||
    !Number.isSafeInteger(pendingOperations) ||
    pendingOperations < 0 ||
    (error !== null && !Object.hasOwn(editorStatusErrors, error)) ||
    [providerSynced, localReady, durable].some((flag) => typeof flag !== 'boolean')
  )
    throw new TypeError('Invalid shared project status.');
  return Object.freeze({
    projectName: projectName.trim(),
    ...(historicalEpoch === undefined ? {} : { historicalEpoch }),
    ...(replacementDraft === true ? { replacementDraft } : {}),
    role,
    connection,
    providerSynced,
    localReady,
    pendingOperations,
    durable: !copy && durable && pendingOperations === 0 && error === null,
    error,
  });
}

export function editorConnectionLabel(state: EditorStatusSnapshot) {
  if (state.replacementDraft) return 'Saved replacement';
  if (state.historicalEpoch !== undefined) return 'Previous version';
  if (state.error) return 'Needs attention';
  if (state.connection === 'offline') return 'Offline';
  if (state.connection === 'connecting') return 'Connecting';
  return state.providerSynced ? 'Connected' : 'Synchronizing';
}

export function editorSaveMessage(state: EditorStatusSnapshot) {
  if (state.replacementDraft)
    return 'Saved replacement draft. Reconnect to reconcile it with the current server artwork.';
  if (state.historicalEpoch !== undefined)
    return 'Verified previous server version. Current shared artwork is unchanged.';
  if (state.durable && !state.pendingOperations && !state.error) return 'Server save confirmed.';
  if (state.error === 'rejected-draft' || state.error === 'rejected-copy') return 'Rejected change retained locally.';
  if (state.pendingOperations)
    return `${state.pendingOperations} local change${state.pendingOperations === 1 ? '' : 's'} awaiting server confirmation.`;
  return state.providerSynced
    ? 'Peers are synchronized. A durable server save has not been confirmed.'
    : 'A durable server save has not been confirmed.';
}

export function needsLeaveConfirmation(state: EditorStatusSnapshot) {
  return (
    !state.replacementDraft &&
    state.historicalEpoch === undefined &&
    (!state.durable || state.pendingOperations > 0 || state.error !== null)
  );
}
