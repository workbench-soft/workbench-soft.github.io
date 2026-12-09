import { isPartGroupEditType } from '../src/shared/machine-part-groups.ts';
import { applyEdit, type Command } from '../src/shared/machine-commands.ts';
import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { TRANSLATE_PARTS } from '../src/shared/machine-translate.ts';
import { isHistoryEdit, isHistoryType } from '../src/shared/machine-history-command.ts';
import { isFragmentType } from '../src/shared/machine-fragment-command.ts';
import { isGroupActionType } from '../src/shared/machine-group-actions.ts';
import { ARRANGE_PARTS } from '../src/shared/machine-arrange-command.ts';
import type { EditReceipt } from './machine-edit-receipts.ts';
import type { MachineRoomSession } from './machine-room-session.ts';

export async function sessionEdit(session: MachineRoomSession, msg: Command, receipt?: EditReceipt, actor?: string) {
  const { sim, record, history } = session;
  const special =
    isPartGroupEditType(msg.t) ||
    msg.t === ARRANGE_PARTS ||
    msg.t === TRANSLATE_PARTS ||
    isHistoryType(msg.t) ||
    isFragmentType(msg.t) ||
    isGroupActionType(msg.t);
  if (sim.phase !== 'edit' || (special && !isCommandId(receipt?.actorId))) return false;
  const inverse = isHistoryEdit(msg);
  const design = inverse ? history.apply(record, msg, receipt!.actorId!) : structuredClone(record.design);
  if (!design || (!inverse && !applyEdit(design, record.level, msg))) return false;
  await session.resetTo({ ...record, design, rev: record.rev + 1, won: false }, receipt, msg, actor);
  return true;
}
