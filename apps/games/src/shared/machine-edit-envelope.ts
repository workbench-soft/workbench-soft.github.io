import type { ModeNoticeCode } from './machine-mode-notice.ts';
import { isPartGroupEdit, SAVE_PART_GROUP, REMOVE_PART_GROUP } from './machine-part-groups.ts';
import { validNamedPort } from './machine-wire-roles.ts';
import { isPart } from './machine.ts';
import type { Command } from './machine-commands.ts';
import { isTranslateParts, TRANSLATE_PARTS } from './machine-translate.ts';
import { isHistoryEdit } from './machine-history-command.ts';
import { isFragmentEdit } from './machine-fragment-command.ts';
import { isDuplicateParts } from './machine-group-command.ts';
import { ARRANGE_PARTS, isArrangeParts } from './machine-arrange-command.ts';
import type { PlacementCode } from './machine-terrain-placement.ts';
export { editFingerprint } from './machine-edit-fingerprint.ts';

export const EDIT_PROTOCOL = 1;
export const EDIT_COMMAND = 'edit-command';
export const CONCURRENT_PLACEMENT_CAPABILITY = 'concurrent-placement';
const idPattern = /^[a-zA-Z0-9-]{1,48}$/;
const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

export type EditEnvelope = {
  t: typeof EDIT_COMMAND;
  v: typeof EDIT_PROTOCOL;
  commandId: string;
  expectedRev: number;
  allowConcurrentPlacement?: true;
  edit: Command;
};
export type EditAck = { t: 'edit-ack'; commandId: string; rev: number };
export type EditReject = {
  t: 'edit-reject';
  commandId: string;
  rev: number;
  reason: 'conflict' | 'invalid' | 'id-reused';
  // W17: why an invalid edit broke a wall, zone or niche rule.
  // N06–N08: the game mode rule that refused it.
  code?: PlacementCode | ModeNoticeCode;
};

const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const partId = (value: unknown) => typeof value === 'string' && idPattern.test(value);
export const isCommandId = (value: unknown): value is string => typeof value === 'string' && uuidPattern.test(value);

function validEdit(value: unknown): value is Command {
  if (!object(value)) return false;
  switch (value.t) {
    case SAVE_PART_GROUP:
    case REMOVE_PART_GROUP:
      return isPartGroupEdit(value);
    case ARRANGE_PARTS:
      return isArrangeParts(value);
    case 'duplicate-parts':
      return isDuplicateParts(value);
    case 'delete-parts':
    case 'insert-fragment':
      return isFragmentEdit(value);
    case 'history-undo':
    case 'history-redo':
      return isHistoryEdit(value);
    case TRANSLATE_PARTS:
      return isTranslateParts(value);
    case 'put':
      return isPart(value.part);
    case 'edit':
      return isPart(value.part) && isPart(value.base) && value.part.id === value.base.id;
    case 'delete':
    case 'disconnect':
    case 'unlink':
      return partId(value.id);
    case 'link':
      return partId(value.from) && partId(value.to) && validNamedPort('wire', value.targetPort);
    default:
      return false;
  }
}

export function parseEditEnvelope(value: unknown): EditEnvelope | undefined {
  if (!object(value) || value.t !== EDIT_COMMAND || value.v !== EDIT_PROTOCOL) return;
  const { commandId, expectedRev, edit, allowConcurrentPlacement } = value;
  if (
    !isCommandId(commandId) ||
    typeof expectedRev !== 'number' ||
    !Number.isSafeInteger(expectedRev) ||
    expectedRev < 0 ||
    expectedRev >= Number.MAX_SAFE_INTEGER ||
    !validEdit(edit)
  )
    return;
  if (allowConcurrentPlacement !== undefined && (allowConcurrentPlacement !== true || edit.t !== 'put')) return;
  return {
    t: EDIT_COMMAND,
    v: EDIT_PROTOCOL,
    commandId,
    expectedRev,
    edit,
    ...(allowConcurrentPlacement ? { allowConcurrentPlacement } : {}),
  };
}
