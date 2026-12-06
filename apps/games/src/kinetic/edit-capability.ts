import { HISTORY_CAPABILITY, isHistoryType } from '../shared/machine-history-command.ts';
import { FRAGMENT_CAPABILITY, isFragmentType } from '../shared/machine-fragment-command.ts';
import { GROUP_ACTIONS_CAPABILITY, isGroupActionType } from '../shared/machine-group-actions.ts';
import { ARRANGE_PARTS, ARRANGE_CAPABILITY } from '../shared/machine-arrange-command.ts';

const ordinaryEdits = new Set(['put', 'edit', 'delete', 'disconnect', 'unlink', 'link']);

// Recognize the operation even when its payload is invalid; it must never
// escape through a legacy transport while a capability is unavailable.
export function editCapability(edit: object): string | undefined {
  if (!('t' in edit)) return;
  if (edit.t === ARRANGE_PARTS) return ARRANGE_CAPABILITY;
  if (edit.t === 'translate-parts') return 'translate-parts';
  if (isGroupActionType(edit.t)) return GROUP_ACTIONS_CAPABILITY;
  if (isHistoryType(edit.t)) return HISTORY_CAPABILITY;
  if (isFragmentType(edit.t)) return FRAGMENT_CAPABILITY;
}

export function isDurableEdit(edit: object): boolean {
  return !!editCapability(edit) || ('t' in edit && typeof edit.t === 'string' && ordinaryEdits.has(edit.t));
}

export function capabilityNotice(capability: string): string {
  const label =
    capability === 'translate-parts'
      ? 'Group movement is'
      : capability === HISTORY_CAPABILITY
        ? 'Undo and redo are'
        : 'Group editing is';
  return label + ' unavailable in this room. Reconnect before trying again.';
}
export const durableEditTypes = new Set([
  ...ordinaryEdits,
  'translate-parts',
  ARRANGE_PARTS,
  'delete-parts',
  'duplicate-parts',
  'insert-fragment',
  'history-undo',
  'history-redo',
]);

export function unavailableEdit(capability: string) {
  const label =
    capability === 'translate-parts'
      ? 'Group movement is'
      : capability === GROUP_ACTIONS_CAPABILITY
        ? 'Group duplication and deletion are'
        : 'Undo and redo are';
  return label + ' unavailable in this room. Reconnect before trying again.';
}
