import { isPartGroupEditType } from '../src/shared/machine-part-groups.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import { parseEditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import { TRANSLATE_PARTS } from '../src/shared/machine-translate.ts';
import { isHistoryType } from '../src/shared/machine-history-command.ts';
import { isFragmentType } from '../src/shared/machine-fragment-command.ts';
import { RUN_COMMAND, type RunCommand } from '../src/shared/machine-run-control-command.ts';
import { TRANSPORT_COMMAND, parseTransportCommand } from '../src/shared/machine-transport-command.ts';
import { parseRunCommand } from '../src/shared/machine-run-control-envelope.ts';
import { isGroupActionType } from '../src/shared/machine-group-actions.ts';
import { ARRANGE_PARTS } from '../src/shared/machine-arrange-command.ts';
import { parseInspectionCommand } from '../src/shared/machine-inspection-protocol.ts';
import { keepRound } from '../src/shared/machine-room-policy.ts';

export const ORDINARY_MESSAGE_LIMIT = 4096;
export const BULK_EDIT_MESSAGE_LIMIT = 128 * 1024;
export const TRANSLATION_MESSAGE_LIMIT = BULK_EDIT_MESSAGE_LIMIT;

export function parsePeerMessage(raw: string | ArrayBuffer): Command | RunCommand | undefined {
  if (typeof raw !== 'string' || raw.length > BULK_EDIT_MESSAGE_LIMIT) return;
  let msg: unknown;
  try {
    msg = JSON.parse(raw);
  } catch {
    return;
  }
  if (!msg || typeof msg !== 'object' || !('t' in msg) || typeof msg.t !== 'string') return;
  if (msg.t === 'inspect-subscribe' || msg.t === 'replay-request')
    return raw.length <= ORDINARY_MESSAGE_LIMIT ? parseInspectionCommand(msg) : undefined;
  if (msg.t === 'step' || msg.t === 'speed' || msg.t === 'run-step' || msg.t === 'run-speed') return;
  if (msg.t === TRANSPORT_COMMAND)
    return raw.length <= ORDINARY_MESSAGE_LIMIT ? keepRound(msg, parseTransportCommand(msg)) : undefined;
  if (msg.t === RUN_COMMAND)
    return raw.length <= ORDINARY_MESSAGE_LIMIT ? keepRound(msg, parseRunCommand(msg)) : undefined;
  // Bulk design edits and history are never legacy, unreceipted operations.
  if (
    isPartGroupEditType(msg.t) ||
    msg.t === ARRANGE_PARTS ||
    msg.t === TRANSLATE_PARTS ||
    isHistoryType(msg.t) ||
    isFragmentType(msg.t) ||
    isGroupActionType(msg.t)
  )
    return;
  if (raw.length > ORDINARY_MESSAGE_LIMIT) {
    const envelope = keepRound(msg, parseEditEnvelope(msg));
    return envelope &&
      (isPartGroupEditType(envelope.edit.t) ||
        envelope.edit.t === ARRANGE_PARTS ||
        envelope.edit.t === TRANSLATE_PARTS ||
        isFragmentType(envelope.edit.t) ||
        isGroupActionType(envelope.edit.t))
      ? envelope
      : undefined;
  }
  return msg as Command;
}
