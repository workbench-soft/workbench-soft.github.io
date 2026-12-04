import { validNamedPort } from './machine-wire-roles.ts';
import { partSignature } from './machine-part-settings.ts';
import { isPart } from './machine.ts';
import type { Command } from './machine-commands.ts';
import { isTranslateParts, translatePartsSignature, TRANSLATE_PARTS } from './machine-translate.ts';
import { isHistoryEdit } from './machine-history-command.ts';
import { isGroupAction, groupActionSignature, DELETE_PARTS, DUPLICATE_PARTS } from './machine-group-command.ts';

export const EDIT_PROTOCOL = 1;
export const EDIT_COMMAND = 'edit-command';
const idPattern = /^[a-zA-Z0-9-]{1,48}$/;
const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

export type EditEnvelope = {
  t: typeof EDIT_COMMAND;
  v: typeof EDIT_PROTOCOL;
  commandId: string;
  expectedRev: number;
  edit: Command;
};
export type EditAck = { t: 'edit-ack'; commandId: string; rev: number };
export type EditReject = {
  t: 'edit-reject';
  commandId: string;
  rev: number;
  reason: 'conflict' | 'invalid' | 'id-reused';
};

const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const partId = (value: unknown) => typeof value === 'string' && idPattern.test(value);
export const isCommandId = (value: unknown): value is string => typeof value === 'string' && uuidPattern.test(value);

function validEdit(value: unknown): value is Command {
  if (!object(value)) return false;
  switch (value.t) {
    case DELETE_PARTS:
    case DUPLICATE_PARTS:
      return isGroupAction(value);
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
  const { commandId, expectedRev, edit } = value;
  if (
    !isCommandId(commandId) ||
    typeof expectedRev !== 'number' ||
    !Number.isSafeInteger(expectedRev) ||
    expectedRev < 0 ||
    expectedRev >= Number.MAX_SAFE_INTEGER ||
    !validEdit(edit)
  )
    return;
  return { t: EDIT_COMMAND, v: EDIT_PROTOCOL, commandId, expectedRev, edit };
}

const pose = partSignature;

export async function editFingerprint(envelope: EditEnvelope): Promise<string> {
  const { edit, expectedRev } = envelope;
  const payload = isGroupAction(edit)
    ? groupActionSignature(edit)
    : isTranslateParts(edit)
      ? translatePartsSignature(edit)
      : edit.t === 'put'
        ? [pose(edit.part!)]
        : edit.t === 'edit'
          ? [pose(edit.part!), pose(edit.base!)]
          : edit.t === 'link'
            ? edit.targetPort === undefined
              ? [edit.from, edit.to]
              : [edit.from, edit.to, edit.targetPort]
            : [edit.id];
  const bytes = new TextEncoder().encode(JSON.stringify([expectedRev, edit.t, payload]));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('');
}
