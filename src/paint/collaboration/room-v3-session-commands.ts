import { SharedRoomFailure } from './room-api';
import { prepareRoomV3Correction } from './room-v3-prepare-correction';
import { sendRoomV3Correction } from './room-v3-send-correction';
import type { V3SessionState } from './room-v3-session-state';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3CorrectionInput } from './room-v3-session-types';
import { createV3HistoryCommands } from './room-v3-session-history';
import { createV3SessionRequeue } from './room-v3-session-requeue';
import { createV3SessionSend } from './room-v3-session-send';

export function createV3SessionCommands(
  ports: V3SessionResources,
  state: V3SessionState,
  signal: AbortSignal,
  uuid: () => string,
) {
  const { journal, writer, identity } = ports;
  const guard = (epoch: number, revision: number) => {
    signal.throwIfAborted();
    const current = state.current().state;
    if (current.member.role === 'viewer') throw new SharedRoomFailure('access');
    if (current.epoch !== epoch || current.revision !== revision) throw new SharedRoomFailure('conflict');
  };
  const requeue = createV3SessionRequeue(ports, state);
  /** False when no request waits, or when the refused stroke is back in the queue. */
  async function retry() {
    const pending = await journal.read();
    if (!pending) return false;
    const current = state.current().state;
    if (pending.draft.commit.epoch !== current.epoch) throw new SharedRoomFailure('generation');
    if (pending.rejected && !pending.receipt) throw new SharedRoomFailure('conflict', 409);
    if (!pending.receipt && current.member.role === 'viewer') throw new SharedRoomFailure('access');
    const receipt =
      pending.receipt ??
      (await sendRoomV3Correction({
        ...ports,
        signal,
        uploadAssets: writer.upload,
      }).catch(async (error: unknown) => {
        if (error instanceof SharedRoomFailure && error.code === 'conflict' && error.status === 409) {
          const latest = (await state.refresh()).state;
          if (latest.revision > pending.draft.commit.expectedRevision) {
            if (await requeue(pending)) return null;
            await journal.markRejected(pending.draft.commit.id).then(state.show);
          }
        }
        throw error;
      }));
    if (receipt === null) return false;
    if (!receipt) throw new SharedRoomFailure('operation');
    await state.refresh(receipt.revision);
    signal.throwIfAborted();
    await journal.completeSaved(receipt.id);
    return true;
  }
  async function writable() {
    if (!(await journal.idle())) throw new SharedRoomFailure('conflict');
    const current = (await state.refresh()).state;
    guard(current.epoch, current.revision);
    return current;
  }
  const send = createV3SessionSend(ports, state, retry);
  return {
    send,
    async reconcile() {
      try {
        await send();
      } catch (error) {
        if (
          !(
            error instanceof SharedRoomFailure &&
            error.code === 'conflict' &&
            error.status === 409 &&
            (await journal.read())?.rejected
          )
        )
          throw error;
      }
    },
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
    ...createV3HistoryCommands({ ports, state, signal, uuid, guard, writable, retry: send }),
  };
}
