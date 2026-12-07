import { SharedRoomFailure } from './room-api';
import { prepareRoomV3Correction } from './room-v3-prepare-correction';
import { prepareRoomV3HistoryCorrection } from './room-v3-history-command';
import { sendRoomV3Correction } from './room-v3-send-correction';
import type { V3SessionState } from './room-v3-session-state';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3CorrectionInput } from './room-v3-session-types';
import { prepareRoomV3Raster, type V3RasterInput } from './room-v3-prepare-raster';

export function createV3SessionCommands(
  ports: V3SessionResources,
  state: V3SessionState,
  signal: AbortSignal,
  uuid: () => string,
) {
  const { journal, writer, cache, identity } = ports;
  const guard = (epoch: number, revision: number) => {
    signal.throwIfAborted();
    const current = state.current().state;
    if (current.member.role === 'viewer') throw new SharedRoomFailure('access');
    if (current.epoch !== epoch || current.revision !== revision) throw new SharedRoomFailure('conflict');
  };
  async function retry() {
    const pending = await journal.read();
    if (!pending) return false;
    const current = state.current().state;
    if (pending.draft.commit.epoch !== current.epoch) throw new SharedRoomFailure('generation');
    if (!pending.receipt && current.member.role === 'viewer') throw new SharedRoomFailure('access');
    const receipt =
      pending.receipt ??
      (await sendRoomV3Correction({
        ...ports,
        signal,
        uploadAssets: writer.upload,
      }).catch((error: unknown) => {
        if (error instanceof SharedRoomFailure && error.status === 409) throw new SharedRoomFailure('conflict', 409);
        throw error;
      }));
    if (!receipt) throw new SharedRoomFailure('operation');
    await state.refresh(receipt.revision);
    signal.throwIfAborted();
    await journal.completeSaved(receipt.id);
    return true;
  }
  async function writable() {
    if (await journal.read()) throw new SharedRoomFailure('conflict');
    const current = (await state.refresh()).state;
    guard(current.epoch, current.revision);
    return current;
  }
  return {
    retry,
    async edit(input: V3CorrectionInput) {
      const current = await writable();
      guard(input.epoch, input.revision);
      const prepared = await prepareRoomV3Correction({
        identity,
        state: current,
        target: input.target,
        correction: input.correction,
        id: uuid(),
        stage: (asset) => writer.stage(asset, signal),
        assertCurrent: () => guard(current.epoch, current.revision),
      });
      if (!prepared) return false;
      await journal.enqueue(prepared.draft);
      return retry();
    },
    async raster(input: V3RasterInput) {
      const current = await writable();
      guard(input.epoch, input.revision);
      const draft = prepareRoomV3Raster({
        identity,
        state: current,
        input,
        id: uuid(),
        assertCurrent: () => guard(input.epoch, input.revision),
      });
      await journal.enqueue(draft);
      return retry();
    },
    async inverse(direction: 'undo' | 'redo') {
      const current = await writable();
      const prepared = await prepareRoomV3HistoryCorrection({
        identity,
        state: current,
        history: await journal.history(),
        direction,
        id: uuid(),
        ensureAssets: (manifest) => cache.ensure(manifest, signal),
        assertCurrent: () => guard(current.epoch, current.revision),
      });
      if (!prepared) return false;
      await journal.enqueue(prepared.draft, direction);
      return retry();
    },
  };
}
