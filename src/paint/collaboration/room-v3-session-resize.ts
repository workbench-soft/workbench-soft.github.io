import { SharedRoomFailure } from './room-api';
import { prepareV3Resize } from './room-v3-prepare-resize';
import { submitV3Checkpoint } from './room-v3-submit-checkpoint';
import type { RoomV3State } from './room-v3-state';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionState } from './room-v3-session-state';
import type { ShareSource } from './share-source-types';

export function createV3SessionResize(options: {
  ports: V3SessionResources;
  state: V3SessionState;
  signal: AbortSignal;
  uuid: () => string;
  enabled?: true;
}) {
  const { ports, signal, state } = options;
  const { journal, identity, writer } = ports;
  return async (basis: Pick<RoomV3State, 'epoch' | 'revision'>, source: ShareSource) => {
    if (options.enabled !== true) throw new SharedRoomFailure('operation');
    if ((await journal.read()) || (await journal.readGeneration())) throw new SharedRoomFailure('conflict');
    const current = await state.refresh();
    function assertCurrent() {
      signal.throwIfAborted();
      const next = state.current().state;
      if (next.member.role === 'viewer') throw new SharedRoomFailure('access');
      if (next.epoch !== basis.epoch || next.revision !== basis.revision) throw new SharedRoomFailure('changed');
    }
    const draft = await prepareV3Resize({
      identity,
      state: current.state,
      id: options.uuid(),
      source,
      stage: (asset) => writer.stage(asset, signal),
      assertCurrent,
    });
    await journal.enqueueGeneration(draft);
    const receipt = await submitV3Checkpoint({ ...ports, signal, uploadAssets: writer.upload });
    if (!receipt) throw new SharedRoomFailure('storage');
    return receipt;
  };
}
