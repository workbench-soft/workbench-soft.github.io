import type { Update } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { createRoomV3Receiver } from './room-v3-receiver';
import type { CorrectionProjection } from './document-v3-projection';
import type { RoomV3State } from './room-v3-state';
import type { V3SessionOptions } from './room-v3-session-types';
import type { V3SessionResources } from './room-v3-session-resources';
import { serverMember } from './room-load-values';
import { readCorrectionHistory } from './room-v3-history-read';
import { planCorrectionHistory } from './room-v3-history-plan';

export function createV3SessionState(options: V3SessionOptions, ports: V3SessionResources, assertActive: () => void) {
  const { identity, credential, api, cache, journal } = ports;
  let accepted: { state: RoomV3State; projection: CorrectionProjection } | undefined;
  const receiver = createRoomV3Receiver({
    identity: { ...identity, epoch: options.epoch, revision: options.minimumRevision ?? 0 },
    ensureAssets: cache.ensure,
    readAsset: cache.read,
    async publish(projection, state) {
      assertActive();
      await journal.saveCheckpoint(state);
      assertActive();
      await options.publish(projection, state);
      assertActive();
      accepted = { projection, state };
    },
  });
  const current = () => {
    assertActive();
    if (!accepted) throw new SharedRoomFailure('operation');
    serverMember(accepted.state.member);
    return accepted;
  };
  async function refresh(revision = 0) {
    assertActive();
    const state = await api.state(credential, {
      memberId: identity.memberId,
      epoch: options.epoch,
      revision: Math.max(revision, options.minimumRevision ?? 0, accepted?.state.revision ?? 0),
    });
    assertActive();
    await receiver.state(state);
    return current();
  }
  return {
    current,
    revision: () => accepted?.state.revision ?? null,
    member: () => accepted?.state.member ?? null,
    presenceSize: () => accepted?.projection.snapshot.raster.header ?? { width: 0, height: 0 },
    refresh,
    async state(raw: unknown) {
      assertActive();
      await receiver.state(raw);
    },
    async update(raw: Update) {
      assertActive();
      if (raw.epoch !== options.epoch) throw new SharedRoomFailure('generation');
      const revision = accepted?.state.revision ?? 0;
      // An HTTP refresh may already include updates queued on the socket.
      if (raw.revision <= revision) return;
      if (raw.revision !== revision + 1) await refresh(raw.revision);
      else await receiver.update(raw);
    },
    async availability() {
      if (!accepted || accepted.state.member.role === 'viewer') return { canUndo: false, canRedo: false };
      const { snapshot } = accepted.projection;
      const history = readCorrectionHistory(await journal.history(), snapshot);
      if (history.revision > accepted.state.revision) return { canUndo: false, canRedo: false };
      return {
        canUndo: !!planCorrectionHistory(history, snapshot, identity.memberId, 'undo'),
        canRedo: !!planCorrectionHistory(history, snapshot, identity.memberId, 'redo'),
      };
    },
    dispose() {
      receiver.dispose();
      accepted = undefined;
    },
  };
}
export type V3SessionState = ReturnType<typeof createV3SessionState>;
