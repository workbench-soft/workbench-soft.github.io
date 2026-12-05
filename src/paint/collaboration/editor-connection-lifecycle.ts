import { disposeEditorResources } from './editor-connection-cleanup';
import { createSharedEditorPresentation } from './editor-connection-presentation';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedEditorLease, SharedEditorPort } from './editor-port';
import type { createRasterProjection } from './raster-projection';
import type { createLayerMetadataProjection } from './editor-layer-projection';

type BindingState = {
  lease?: SharedEditorLease;
  projection?: ReturnType<typeof createRasterProjection>;
  layerProjection?: ReturnType<typeof createLayerMetadataProjection>;
  blocked: boolean;
  setupChanged: boolean;
  stopWatch: () => void;
  stops: (() => void)[];
};
export function createSharedEditorBindingLifecycle(
  options: SharedEditorConnectionOptions,
  port: SharedEditorPort,
  onBlocked: (error: unknown) => void,
  leave: () => void,
  stops: (() => void)[],
) {
  const presentation = createSharedEditorPresentation(options, port, leave);
  const state: BindingState = { blocked: false, setupChanged: false, stopWatch: () => {}, stops };
  const block = (error: unknown) => {
    if (state.blocked) return;
    state.blocked = true;
    presentation.block();
    state.lease?.refresh();
    onBlocked(error);
  };
  const freeze = (error: unknown) => {
    state.layerProjection?.dispose();
    state.projection?.dispose();
    block(error);
  };
  const dispose = () => {
    const observers = state.stopWatch;
    state.stopWatch = () => {};
    disposeEditorResources([observers, () => state.layerProjection?.dispose(), ...state.stops.splice(0).reverse()]);
  };
  const refresh = () => {
    state.setupChanged ||= !state.projection;
    try {
      presentation.refresh();
    } catch (error) {
      freeze(error);
      return;
    }
    state.lease?.refresh();
  };
  const flush = () => {
    state.layerProjection?.flush();
    state.projection?.flush();
  };
  return { state, presentation, block, freeze, dispose, refresh, flush };
}
