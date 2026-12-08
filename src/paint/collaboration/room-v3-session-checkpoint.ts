import { SharedRoomFailure } from './room-api';
import { prepareV3Checkpoint } from './room-v3-prepare-checkpoint';
import { submitV3Checkpoint } from './room-v3-submit-checkpoint';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionState } from './room-v3-session-state';

export function createV3CheckpointCommands(options: {
  ports: V3SessionResources;
  state: V3SessionState;
  signal: AbortSignal;
  uuid: () => string;
  enabled?: true;
}) {
  const { ports, state, signal } = options;
  const { journal, identity, writer } = ports;
  const submit = () => submitV3Checkpoint({ ...ports, signal, uploadAssets: writer.upload });
  return {
    async reconcile(epoch: number) {
      const receipt = await submit();
      if (receipt && receipt.epoch > epoch) throw new SharedRoomFailure('generation');
    },
    async checkpoint() {
      if (options.enabled !== true) throw new SharedRoomFailure('operation');
      if ((await journal.read()) || (await journal.readGeneration())) throw new SharedRoomFailure('conflict');
      const current = await state.refresh();
      if (current.state.member.role !== 'owner') throw new SharedRoomFailure('access');
      const assertCurrent = () => {
        signal.throwIfAborted();
        const next = state.current().state;
        if (next.member.role !== 'owner') throw new SharedRoomFailure('access');
        if (next.epoch !== current.state.epoch || next.revision !== current.state.revision)
          throw new SharedRoomFailure('changed');
      };
      const draft = await prepareV3Checkpoint({
        ...current,
        identity,
        id: options.uuid(),
        stage: (input) => writer.stage(input, signal),
        assertCurrent,
      });
      await journal.enqueueGeneration(draft);
      const receipt = await submit();
      if (!receipt) throw new SharedRoomFailure('storage');
      return receipt;
    },
  };
}
