import { isPartGroupEditType } from '../src/shared/machine-part-groups.ts';
import * as protocol from '../src/shared/machine-edit-envelope.ts';
import { TRANSLATE_PARTS } from '../src/shared/machine-translate.ts';
import { isHistoryType } from '../src/shared/machine-history-command.ts';
import { isFragmentType } from '../src/shared/machine-fragment-command.ts';
import { isGroupActionType } from '../src/shared/machine-group-actions.ts';
import { ARRANGE_PARTS } from '../src/shared/machine-arrange-command.ts';
import { coversEditRevisions, matchReceipt, type EditReceipt } from './machine-edit-receipts.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import { editPlacementCode } from '../src/shared/machine-terrain-edit.ts';
import { isOperation } from '../src/shared/machine-room-records.ts';
import { concurrentPlacementBlocked } from './machine-concurrent-placement.ts';

export async function versionedRoomEdit(
  session: MachineRoomSession,
  receipts: EditReceipt[],
  envelope: protocol.EditEnvelope,
  actorId?: string,
): Promise<protocol.EditAck | protocol.EditReject> {
  const { commandId, expectedRev } = envelope;
  const reject = (reason: protocol.EditReject['reason']): protocol.EditReject => ({
    t: 'edit-reject',
    commandId,
    rev: session.record.rev,
    reason,
  });
  const authenticated =
    isPartGroupEditType(envelope.edit.t) ||
    envelope.edit.t === ARRANGE_PARTS ||
    envelope.edit.t === TRANSLATE_PARTS ||
    isHistoryType(envelope.edit.t) ||
    isFragmentType(envelope.edit.t) ||
    isGroupActionType(envelope.edit.t);
  if (authenticated && !protocol.isCommandId(actorId)) return reject('invalid');
  const wasRunning = session.sim.running;
  const fingerprint = await protocol.editFingerprint(envelope);
  const previous = matchReceipt(receipts, envelope, fingerprint, actorId);
  if (previous === 'id-reused') return reject('id-reused');
  if (previous) return { t: 'edit-ack', commandId, rev: previous.rev };
  if (session.history.has(actorId, commandId)) return reject('id-reused');
  const currentRev = session.record.rev;
  const concurrent = expectedRev !== currentRev;
  if (
    concurrent &&
    !(
      envelope.allowConcurrentPlacement &&
      envelope.edit.t === 'put' &&
      coversEditRevisions(receipts, expectedRev, currentRev)
    )
  )
    return reject('conflict');
  if (wasRunning || session.sim.running) return reject('invalid');
  if (envelope.allowConcurrentPlacement && concurrentPlacementBlocked(session.record, envelope.edit))
    return reject(concurrent ? 'conflict' : 'invalid');
  const op = isOperation(envelope.edit.t) ? { op: envelope.edit.t } : {};
  const receipt = {
    commandId,
    fingerprint,
    rev: currentRev + 1,
    ...(actorId ? { actorId } : {}),
    ...op,
    at: Date.now(),
  };
  if (!(await session.edit(envelope.edit, receipt))) {
    const code = concurrent ? undefined : editPlacementCode(session.record.design, session.record.level, envelope.edit);
    return { ...reject(concurrent ? 'conflict' : 'invalid'), ...(code ? { code } : {}) };
  }
  return { t: 'edit-ack', commandId, rev: receipt.rev };
}
