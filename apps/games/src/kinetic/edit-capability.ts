import { HISTORY_CAPABILITY, isHistoryType } from '../shared/machine-history-command.ts';
import { GROUP_ACTIONS_CAPABILITY, isGroupActionType } from '../shared/machine-group-actions.ts';

export const durableEditTypes = new Set([
  'put',
  'edit',
  'delete',
  'disconnect',
  'unlink',
  'link',
  'translate-parts',
  'delete-parts',
  'duplicate-parts',
  'history-undo',
  'history-redo',
]);

// Recognize the operation even when its payload is invalid; it must never
// escape through a legacy transport while a capability is unavailable.
export function editCapability(edit: object): string | undefined {
  if (!('t' in edit)) return;
  if (edit.t === 'translate-parts') return 'translate-parts';
  if (isGroupActionType(edit.t)) return GROUP_ACTIONS_CAPABILITY;
  if (isHistoryType(edit.t)) return HISTORY_CAPABILITY;
}

export function unavailableEdit(capability: string) {
  const label =
    capability === 'translate-parts'
      ? 'Group movement is'
      : capability === GROUP_ACTIONS_CAPABILITY
        ? 'Group duplication and deletion are'
        : 'Undo and redo are';
  return label + ' unavailable in this room. Reconnect before trying again.';
}
