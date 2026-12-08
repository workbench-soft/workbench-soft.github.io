import { SharedRoomFailure } from './room-api';
import { prepareV3Checkpoint } from './room-v3-prepare-checkpoint';
import { submitV3Checkpoint } from './room-v3-submit-checkpoint';
import { listV3Generations, loadV3RetainedGeneration } from './room-v3-retained-generation';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionState } from './room-v3-session-state';
import type { V3RestoreInput } from './room-v3-session-types';

export function createV3CheckpointCommands(options: {
  ports: V3SessionResources;
  state: V3SessionState;
  signal: AbortSignal;
  uuid: () => string;
  enabled?: true;
  enableRestores?: true;
}) {
  const { ports, state, signal } = options;
  const { journal, identity, writer } = ports;
  const submit = () => submitV3Checkpoint({ ...ports, signal, uploadAssets: writer.upload });
  async function replace(restore?: V3RestoreInput) {
    if ((restore ? options.enableRestores : options.enabled) !== true) throw new SharedRoomFailure('operation');
    if ((await journal.read()) || (await journal.readGeneration())) throw new SharedRoomFailure('conflict');
    const current = await state.refresh();
    const requireRole = (role: string) => {
      if (role === 'viewer' || (!restore && role !== 'owner')) throw new SharedRoomFailure('access');
    };
    requireRole(current.state.member.role);
    const assertCurrent = () => {
      signal.throwIfAborted();
      const next = state.current().state;
      requireRole(next.member.role);
      if (next.epoch !== current.state.epoch || next.revision !== current.state.revision)
        throw new SharedRoomFailure('changed');
    };
    const retained = restore
      ? await loadV3RetainedGeneration(ports, current.state, restore, signal, assertCurrent)
      : undefined;
    const draft = await prepareV3Checkpoint({
      ...current,
      retained,
      identity,
      id: options.uuid(),
      stage: (input) => writer.stage(input, signal),
      assertCurrent,
    });
    await journal.enqueueGeneration(draft);
    const receipt = await submit();
    if (!receipt) throw new SharedRoomFailure('storage');
    return receipt;
  }
  return {
    async reconcile(epoch: number) {
      const receipt = await submit();
      if (receipt && receipt.epoch > epoch) throw new SharedRoomFailure('generation');
    },
    async list() {
      if (options.enableRestores !== true) throw new SharedRoomFailure('operation');
      return listV3Generations(ports, (await state.refresh()).state, signal);
    },
    checkpoint: () => replace(),
    restore(input: V3RestoreInput) {
      if (!input) throw new SharedRoomFailure('operation');
      return replace(input);
    },
  };
}
