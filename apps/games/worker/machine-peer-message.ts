import type { Command } from '../src/shared/machine-commands.ts';
import { parseEditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import { TRANSLATE_PARTS } from '../src/shared/machine-translate.ts';
import { isHistoryType } from '../src/shared/machine-history-command.ts';
import { isFragmentType } from '../src/shared/machine-fragment-command.ts';
import { isGroupActionType } from '../src/shared/machine-group-actions.ts';
import { ARRANGE_PARTS } from '../src/shared/machine-arrange-command.ts';

export const ORDINARY_MESSAGE_LIMIT = 4096;
export const BULK_EDIT_MESSAGE_LIMIT = 128 * 1024;
export const TRANSLATION_MESSAGE_LIMIT = BULK_EDIT_MESSAGE_LIMIT;

export function parsePeerMessage(raw: string | ArrayBuffer): Command | undefined {
  if (typeof raw !== 'string' || raw.length > BULK_EDIT_MESSAGE_LIMIT) return;
  let msg: unknown;
  try {
    msg = JSON.parse(raw);
  } catch {
    return;
  }
  if (!msg || typeof msg !== 'object' || !('t' in msg) || typeof msg.t !== 'string') return;
  // Bulk design edits and history are never legacy, unreceipted operations.
  if (
    msg.t === ARRANGE_PARTS ||
    msg.t === TRANSLATE_PARTS ||
    isHistoryType(msg.t) ||
    isFragmentType(msg.t) ||
    isGroupActionType(msg.t)
  )
    return;
  if (raw.length > ORDINARY_MESSAGE_LIMIT) {
    const envelope = parseEditEnvelope(msg);
    return envelope &&
      (envelope.edit.t === ARRANGE_PARTS ||
        envelope.edit.t === TRANSLATE_PARTS ||
        isFragmentType(envelope.edit.t) ||
        isGroupActionType(envelope.edit.t))
      ? envelope
      : undefined;
  }
  return msg as Command;
}
