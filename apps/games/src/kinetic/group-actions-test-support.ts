import { groupState } from './group-test-support.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import type { DuplicateParts } from '../shared/machine-group-actions.ts';
import { pendingEdit } from './outbox-recovery.ts';

export const groupCommandId = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
export const groupRoom = 'a'.repeat(24);

export function actionState() {
  const s = groupState();
  s.revision = { rev: 5, editProtocol: 1, editCapabilities: ['translate-parts', 'group-actions'] };
  rememberSaveStatus(s, 'saved');
  return s;
}

export function copyCommand(): DuplicateParts {
  return {
    t: 'duplicate-parts',
    bases: actionState().design.parts.slice(0, 2),
    ids: ['copy-a', 'copy-b'],
    dx: 24,
    dy: 24,
  };
}

export function copyPending() {
  return pendingEdit(groupRoom, actionState().member!.participantId, {
    t: 'edit-command',
    v: 1,
    commandId: groupCommandId,
    expectedRev: 5,
    edit: copyCommand(),
  });
}
