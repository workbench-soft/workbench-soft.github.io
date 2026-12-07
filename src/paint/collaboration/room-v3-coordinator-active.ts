import { SharedRoomFailure } from './room-api';
import { connectRoomV3Editor } from './room-v3-editor-connection';
import { attachV3Recovery } from './room-v3-recovery-editor';
import { membershipStorage, type V3MembershipContext } from './room-v3-membership-context';
import type { V3Membership } from './room-v3-membership-types';
import type { V3CoordinatorSettings } from './room-v3-coordinator-types';
import type { SharedRoomRole, SharedRoomState } from './shared-room-types';
import type { RoomV3Session } from './room-v3-session';

type Active = {
  record: V3Membership;
  documentVersion: 3;
  session: { role: () => SharedRoomRole } | null;
  transport?: RoomV3Session;
  leave: () => Promise<void>;
};

export function createV3CoordinatorActive(context: V3MembershipContext & {
  target: Document; signal: AbortSignal; settings: V3CoordinatorSettings;
  changed: () => void; left: () => Promise<void>;
}) {
  let active: Active | null = null;
  let identity: symbol | undefined;
  function local() {
    context.assertActive();
    if (active) throw new SharedRoomFailure('operation');
  }
  function lifetime() {
    local();
    const token = Symbol();
    identity = token;
    return async () => {
      if (identity !== token) return;
      identity = undefined;
      active = null;
      await context.left();
    };
  }
  return {
    get: () => active,
    local,
    async open(record: V3Membership) {
      if (!record.initialized || !record.member) throw new SharedRoomFailure('access');
      const onLeave = lifetime();
      const connection = await connectRoomV3Editor({
        ...context.settings, target: context.target,
        credential: { room: record.room, token: record.token }, memberId: record.member.id,
        epoch: record.epoch, minimumRevision: record.revision, consent: true, assertActive: context.assertActive,
        changed: context.changed, onError: context.changed, onLeave,
      });
      try {
        context.assertActive();
        const member = connection.member();
        if (!member || member.id !== record.member.id) throw new SharedRoomFailure('access');
        const { initialization: _initialization, ...rest } = record;
        const ready = { ...rest, member, revision: connection.session.status().revision ?? record.revision,
          updatedAt: Date.now() };
        // The session saved its canonical checkpoint before publication. Only now discard creation staging.
        await membershipStorage(() => context.storage.complete(ready));
        context.assertActive();
        const role = (): SharedRoomRole => {
          const value = connection.member();
          return connection.session.status().phase === 'ready' && value && value.expiresAt > Date.now()
            ? value.role : 'viewer';
        };
        active = { record: ready, documentVersion: 3, session: { role }, transport: connection.session, leave: connection.leave };
      } catch (error) {
        await connection.leave();
        throw error;
      }
    },
    async recover(record: V3Membership) {
      const onLeave = lifetime();
      const connection = await attachV3Recovery({ ...context.settings, ...context, record, onLeave });
      active = { record, documentVersion: 3, session: null, leave: connection.leave };
    },
    state(): Partial<SharedRoomState> {
      if (!active) return { mode: 'local', role: undefined, projectName: undefined,
        documentVersion: undefined, epoch: undefined, canReconnect: false };
      const status = active.transport?.status();
      return { mode: 'shared', role: active.session?.role() ?? 'viewer', projectName: active.record.name,
        documentVersion: 3, epoch: active.record.epoch, error: status?.error ?? null,
        canReconnect: status?.phase === 'offline', canCheckpoint: false, canReplaceGeneration: false,
        canReadGenerations: false };
    },
    dispose: () => active?.leave(),
  };
}
