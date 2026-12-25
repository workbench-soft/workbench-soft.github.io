import { SharedRoomFailure } from './room-api';
import { cropV3Result } from './room-v3-crop-result';
import { prepareRoomV3Document, type V3DocumentInput } from './room-v3-prepare-document';
import { prepareRoomV3Layer, type V3LayerInput } from './room-v3-prepare-layer';
import type { V3SessionResources } from './room-v3-session-resources';
import type { V3SessionState } from './room-v3-session-state';
import type { RoomV3State } from './room-v3-state';

export type V3EditSession = {
  ports: V3SessionResources;
  state: V3SessionState;
  signal: AbortSignal;
  uuid: () => string;
  guard: (epoch: number, revision: number) => void;
  retry: () => Promise<boolean>;
};

// As with a stroke, the finished edit is saved before any request.
function cropResults(state: V3SessionState, edit: V3DocumentInput['edit']) {
  const { raster } = state.current().projection;
  const results = edit.results?.map((result) => {
    const layer = raster.layers.find((item) => item.id === result.layerId);
    return layer ? cropV3Result(result, raster.width, layer.pixels) : result;
  });
  return results ? { ...edit, results } : edit;
}

export function createV3LayerSession({ ports, state, signal, uuid, guard, retry }: V3EditSession) {
  const { journal, identity, writer } = ports;
  async function requireFree() {
    if ((await journal.read()) || (await journal.readGeneration())) throw new SharedRoomFailure('conflict');
  }
  function prepareLayer(current: RoomV3State, input: V3LayerInput) {
    const assertCurrent = () => guard(input.epoch, input.revision);
    return prepareRoomV3Layer({ identity, state: current, input, id: uuid(), assertCurrent });
  }
  return {
    requireFree,
    prepareLayer,
    async layers(input: V3LayerInput) {
      await requireFree();
      await journal.enqueue(prepareLayer(state.current().state, input), 'edit');
      return retry();
    },
    async document(input: V3DocumentInput) {
      await requireFree();
      const draft = await prepareRoomV3Document({
        identity,
        state: state.current().state,
        input: { ...input, edit: cropResults(state, input.edit) },
        id: uuid(),
        stage: (asset) => writer.stage(asset, signal),
        assertCurrent: () => guard(input.epoch, input.revision),
      }).catch((error: unknown) => {
        signal.throwIfAborted();
        // A refused result keeps the room connected, like a refused layer edit.
        throw error instanceof SharedRoomFailure ? error : new SharedRoomFailure('conflict');
      });
      if (!draft) return false;
      await journal.enqueue(draft, 'edit');
      return retry();
    },
  };
}
