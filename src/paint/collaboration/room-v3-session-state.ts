import type { Update } from '../../../apps/paint/src/protocol';
import { SharedRoomFailure } from './room-api';
import { createRoomV3Receiver } from './room-v3-receiver';
import { createV3SessionView } from './room-v3-session-view';
import type { V3SessionOptions } from './room-v3-session-types';
import type { V3SessionResources } from './room-v3-session-resources';
import { planCombinedHistory } from './room-v3-combined-history-plan';

export function createV3SessionState(options: V3SessionOptions, ports: V3SessionResources, assertActive: () => void) {
  const { identity, credential, api, cache, journal, queue } = ports;
  const view = createV3SessionView(options.publish, queue.unsent, assertActive);
  const { current } = view;
  const receiver = createRoomV3Receiver({
    identity: { ...identity, epoch: options.epoch, revision: options.minimumRevision ?? 0 },
    ensureAssets: cache.ensure,
    readAsset: cache.read,
    async publish(projection, state) {
      assertActive();
      await journal.saveCheckpoint(state);
      assertActive();
      await view.confirm(projection, state);
    },
  });
  async function refresh(revision = 0) {
    assertActive();
    const state = await api.state(credential, {
      memberId: identity.memberId,
      epoch: options.epoch,
      revision: Math.max(revision, options.minimumRevision ?? 0, view.confirmed()?.state.revision ?? 0),
    });
    assertActive();
    await receiver.state(state);
    return current();
  }
  return {
    current,
    /** Shows the unsent strokes again after one was added or taken out. */
    show: view.refresh,
    /** The pixels on screen, with the unsent strokes. */
    pixels: view.pixels,
    revision: () => view.confirmed()?.state.revision ?? null,
    member: () => view.confirmed()?.state.member ?? null,
    presenceSize: () => view.confirmed()?.projection.snapshot.raster.header ?? { width: 0, height: 0 },
    refresh,
    async state(raw: unknown) {
      assertActive();
      await receiver.state(raw);
    },
    async update(raw: Update) {
      assertActive();
      if (raw.epoch !== options.epoch) throw new SharedRoomFailure('generation');
      const revision = view.confirmed()?.state.revision ?? 0;
      // An HTTP refresh may already include updates queued on the socket.
      if (raw.revision <= revision) return;
      if (raw.revision !== revision + 1) await refresh(raw.revision);
      else await receiver.update(raw);
    },
    async availability() {
      const accepted = view.confirmed();
      if (!accepted || accepted.state.member.role === 'viewer') return { canUndo: false, canRedo: false };
      const { snapshot } = accepted.projection;
      const history = await journal.histories();
      const revision = accepted.state.revision;
      return {
        canUndo: !!planCombinedHistory(history, snapshot, identity.memberId, revision, 'undo'),
        canRedo: !!planCombinedHistory(history, snapshot, identity.memberId, revision, 'redo'),
      };
    },
    dispose() {
      receiver.dispose();
      view.dispose();
    },
  };
}
export type V3SessionState = ReturnType<typeof createV3SessionState>;
