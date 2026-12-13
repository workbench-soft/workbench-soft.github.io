import { ACTIVITY_LIMIT, type ActivityEntry, type ActorLabel } from '../src/shared/machine-room-records.ts';
import type { EditReceipt } from './machine-edit-receipts.ts';
import type { Participant } from './machine-member-capability.ts';

export type Roster = readonly Participant[] | undefined;

/**
 * A roster position and role in place of a participant id. Anonymous public
 * sockets read as guests (0); a revoked member reads as a former member.
 */
export function actorLabel(roster: Roster, actorId: string | undefined, viewer?: string): ActorLabel {
  if (actorId === undefined) return { who: 0 };
  const index = roster ? roster.findIndex((member) => member.participantId === actorId) : -1;
  const member = roster?.[index];
  return {
    who: index + 1,
    ...(member ? { role: member.role } : roster ? { former: true as const } : {}),
    ...(actorId === viewer ? { self: true as const } : {}),
  };
}

/** The last 32 receipted edits, newest first, for one viewer. */
export function roomActivity(receipts: readonly EditReceipt[], roster: Roster, viewer?: string): ActivityEntry[] {
  return receipts
    .toSorted((a, b) => b.rev - a.rev)
    .slice(0, ACTIVITY_LIMIT)
    .map((receipt) => ({
      ...actorLabel(roster, receipt.actorId, viewer),
      op: receipt.op ?? 'edit',
      rev: receipt.rev,
      ...(receipt.at ? { at: receipt.at } : {}),
    }));
}
