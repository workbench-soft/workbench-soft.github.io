import { SharedRoomFailure } from './room-api';
import { forgetV3Membership, listV3Recoveries } from './room-v3-recovery-list';
import { requireV3Membership } from './room-v3-membership-info';
import { membershipStorage, type V3MembershipContext } from './room-v3-membership-context';
import { recoverV3GenerationCandidate } from './room-v3-recovery-candidate';
import { v3MembershipIdentity } from './room-v3-recovery';
import { openRoomV3Journal } from './room-v3-journal';
import type { createV3CoordinatorActive } from './room-v3-coordinator-active';
import type { V3CoordinatorSettings } from './room-v3-coordinator-types';

export function createV3RecoveryControls(
  context: V3MembershipContext & {
    active: ReturnType<typeof createV3CoordinatorActive>;
    signal: AbortSignal;
    settings: V3CoordinatorSettings;
    mutate: <T>(action: () => Promise<T>, mode?: 'creating' | 'joining') => Promise<T>;
  },
  prepare: () => Promise<unknown>,
  resume: (id: string) => Promise<void>,
) {
  const { active, mutate, settings } = context;
  async function record(id: string) {
    active.local();
    await context.claim(id);
    const raw = await membershipStorage(() => context.storage.get(id));
    if (!raw) throw new SharedRoomFailure('access');
    active.local();
    return requireV3Membership(raw, context.api.origin);
  }
  return {
    recover: (id: string) =>
      mutate(async () => {
        await prepare();
        await active.recover(await record(id));
      }, 'joining'),
    recoverGenerationDraft: (id: string) =>
      mutate(async () => {
        await prepare();
        const saved = await record(id);
        const candidate = await recoverV3GenerationCandidate(saved, context.storage, settings, context.signal);
        active.local();
        await active.viewRetained(saved, candidate);
      }, 'joining'),
    retryGeneration: (id: string) =>
      mutate(async () => {
        const saved = await record(id);
        const journal = await openRoomV3Journal(v3MembershipIdentity(saved), settings.journalName);
        try {
          const entry = await journal.readGeneration();
          if (!entry) throw new SharedRoomFailure('operation');
          if (entry.rejected) throw new SharedRoomFailure('conflict');
        } finally {
          journal.close();
        }
        await resume(id);
      }, 'joining'),
    discardGenerationDraft: (id: string, requestId?: string) =>
      mutate(async () => {
        if (!requestId) throw new SharedRoomFailure('changed');
        const saved = await record(id);
        const journal = await openRoomV3Journal(v3MembershipIdentity(saved), settings.journalName);
        try {
          await journal.discardRejectedGeneration(requestId);
        } finally {
          journal.close();
        }
      }),
    forget: (id: string) =>
      mutate(async () => {
        active.local();
        await forgetV3Membership(context, id, settings);
      }),
    recoveries: () => listV3Recoveries(context, settings),
  };
}
