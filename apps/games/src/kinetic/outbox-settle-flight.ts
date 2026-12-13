import type { EditFlight } from './outbox-flight.ts';
import { settlePending, type SettledEdit, type Storage } from './outbox-operations.ts';
import type { DraftCause } from './outbox-queue.ts';
import { reportEditSettlement, settlementOutcome, type EditSettlement } from './outbox-settlement.ts';

/**
 * Settles the head of the queue durably, then reports it and every command the
 * answer turned into a draft. Returns the outcome the save status shows.
 */
export async function settleFlight(
  storage: Storage,
  flight: EditFlight,
  cause: DraftCause | undefined,
  committed?: SettledEdit,
  settled?: EditSettlement,
) {
  const receipt = flight.receipt!;
  const result = await settlePending(storage, flight.queue, receipt, cause);
  flight.restore(result.remaining);
  for (const draft of result.settled) reportEditSettlement(committed, settled, draft.entry, draft.receipt);
  return settlementOutcome(receipt);
}
