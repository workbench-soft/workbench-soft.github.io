import { openRoomV3Journal } from './room-v3-journal';
import { roomV3DraftKey } from './room-v3-draft';
import { openRoomStorage } from './room-storage';
import { v3MembershipIdentity, type V3RecoveryOptions } from './room-v3-recovery';
import { requireV3Membership } from './room-v3-membership-info';
import { membershipStorage, type V3MembershipContext } from './room-v3-membership-context';
import { SharedRoomFailure } from './room-api';
import type { SharedRecovery } from './shared-room-types';

export async function listV3Recoveries(context: V3MembershipContext, options: V3RecoveryOptions) {
  return membershipStorage(async () => {
    const records = (await context.storage.list()).filter((record) => record.origin === context.api.origin);
    const items: SharedRecovery[] = [];
    for (const record of records.sort((a, b) => b.updatedAt - a.updatedAt)) {
      let pending = 0,
        checkpoint = false,
        rejected = false;
      let generationDraft: SharedRecovery['generationDraft'];
      if (record.member) {
        const journal = await openRoomV3Journal(v3MembershipIdentity(record), options.journalName);
        try {
          ({ pending, checkpoint, rejected } = await journal.recoverySummary());
          const generation = await journal.readGeneration();
          if (generation)
            generationDraft = {
              reason: generation.draft.request.reason,
              requestId: generation.draft.request.id,
              retryable: !generation.rejected && record.member.expiresAt > Date.now(),
              discardable: !!generation.rejected,
              rejected: !!generation.rejected,
              acknowledged: !!generation.receipt,
            };
        } finally {
          journal.close();
        }
      }
      items.push({
        id: record.id,
        projectName: record.name,
        documentVersion: 3,
        active: record.active !== false,
        updatedAt: record.updatedAt,
        rejected,
        epoch: record.epoch,
        pendingOperations: pending + Number(!record.initialized && !!record.initialization),
        canRecover: checkpoint || pending > 0 || !!record.initialization,
        ...(generationDraft ? { generationDraft } : {}),
        ...(record.member && record.member.expiresAt <= Date.now()
          ? { reason: 'access' as const }
          : rejected
            ? { reason: 'commit' as const }
            : {}),
      });
    }
    return items;
  });
}

export async function forgetV3Membership(context: V3MembershipContext, id: string, options: V3RecoveryOptions) {
  context.assertActive();
  await context.claim(id);
  const raw = await membershipStorage(() => context.storage.get(id));
  if (!raw) throw new SharedRoomFailure('access');
  const record = requireV3Membership(raw, context.api.origin);
  await membershipStorage(async () => {
    if (record.member) {
      const identity = v3MembershipIdentity(record);
      const journal = await openRoomV3Journal(identity, options.journalName);
      try {
        const storage = await openRoomStorage(options.assetDatabase ?? 'paint:authorized-shared:v3-assets');
        try {
          await storage.remove(roomV3DraftKey(identity));
          await journal.forget();
        } finally {
          storage.close();
        }
      } finally {
        journal.close();
      }
    }
    // Keep the membership until all member-scoped data has been removed.
    await context.storage.remove(id);
  });
}
