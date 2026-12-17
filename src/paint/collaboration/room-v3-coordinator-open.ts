import { SharedRoomFailure } from './room-api';
import { connectRoomV3Editor } from './room-v3-editor-connection';
import { membershipStorage, type V3MembershipContext } from './room-v3-membership-context';
import type { V3Membership } from './room-v3-membership-types';
import type { V3CoordinatorSettings } from './room-v3-coordinator-types';
import type { SharedRoomRole } from './shared-room-types';
import type { RoomV3Session } from './room-v3-session';

export type ActiveV3Room = {
  record: V3Membership;
  documentVersion: 3;
  session: { role: () => SharedRoomRole } | null;
  transport?: RoomV3Session;
  retainedEpoch?: number;
  leave: () => Promise<void>;
};
export type ActiveV3Context = V3MembershipContext & {
  target: Document;
  signal: AbortSignal;
  settings: V3CoordinatorSettings;
  changed: () => void;
  left: () => Promise<void>;
};
export type ActiveV3Lifetime = { guard: () => void; onLeave: () => Promise<void> };

export async function openV3CoordinatorRoom(
  context: ActiveV3Context,
  record: V3Membership,
  { guard, onLeave }: ActiveV3Lifetime,
): Promise<ActiveV3Room> {
  if (!record.initialized || !record.member) throw new SharedRoomFailure('access');
  const connection = await connectRoomV3Editor({
    ...context.settings,
    enableCheckpoints: context.settings.enableGenerations,
    enableRestores: context.settings.enableGenerations,
    target: context.target,
    identity: record.identity,
    credential: { room: record.room, token: record.token },
    memberId: record.member.id,
    epoch: record.epoch,
    minimumRevision: record.revision,
    consent: true,
    assertActive: guard,
    changed: context.changed,
    onError: context.changed,
    onLeave,
  });
  try {
    guard();
    const member = connection.member();
    if (!member || member.id !== record.member.id) throw new SharedRoomFailure('access');
    const { initialization: _initialization, ...rest } = record;
    const ready = {
      ...rest,
      member,
      revision: connection.session.status().revision ?? record.revision,
      updatedAt: Date.now(),
      active: true,
    };
    // Only discard creation staging after a canonical checkpoint is saved.
    await membershipStorage(() => context.storage.complete(ready));
    guard();
    const role = (): SharedRoomRole => {
      const value = connection.member();
      return connection.session.status().phase === 'ready' && value && value.expiresAt > Date.now()
        ? value.role
        : 'viewer';
    };
    return {
      record: ready,
      documentVersion: 3,
      session: { role },
      transport: connection.session,
      leave: connection.leave,
    };
  } catch (error) {
    await connection.leave();
    throw error;
  }
}
