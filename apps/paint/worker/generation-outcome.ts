import type { PaintRoom } from './room';
import type { MemberRecord, Receipt } from './record';
import { provesStaleGeneration } from './generation-outcome-window';
import { fail } from './errors';
import { readGeneration } from './generation-input';

// Called under the same serialized room queue as generation commits.
// Missing receipts outside the bounded ledger cannot prove non-acceptance.
export async function generationOutcome(room: PaintRoom, member: MemberRecord, input: unknown) {
  const { record, body, id, fingerprint, key } = await readGeneration(room, member, input);
  if (record.documentVersion !== 3) fail(409, 'generation-not-supported');
  const expectedEpoch = body.expectedEpoch as number;
  const expectedRevision = body.expectedRevision as number;
  if (
    !Number.isSafeInteger(expectedEpoch) ||
    expectedEpoch < 1 ||
    !Number.isSafeInteger(expectedRevision) ||
    expectedRevision < 1
  )
    fail(400, 'invalid-generation');
  const receipt = await room.ctx.storage.get<Receipt>(key);
  if (receipt) {
    if (
      receipt.fingerprint !== fingerprint ||
      receipt.epoch !== expectedEpoch + 1 ||
      receipt.revision !== expectedRevision + 1
    )
      fail(409, 'generation-outcome-unknown');
    return { v: 1, type: 'ack', id, epoch: receipt.epoch, revision: receipt.revision, durable: true };
  }
  const epoch = record.epoch!;
  const revision = record.revision;
  if (!provesStaleGeneration(record, expectedEpoch, expectedRevision, key))
    fail(409, 'generation-outcome-unknown');
  return { v: 1, type: 'generation-rejected', id, expectedEpoch, expectedRevision, epoch, revision };
}
