import { createSharedLayerCommands } from './editor-layer-commands';
import { createLayerMetadataProjection } from './editor-layer-projection';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedEditorPort } from './editor-port';
import type { captureSharedEditorDocument } from './editor-connection-snapshot';
import type { createSharedEditorBindingLifecycle } from './editor-connection-lifecycle';
import type { SharedHistory } from './shared-history';

type Lifecycle = ReturnType<typeof createSharedEditorBindingLifecycle>;
export function createBindingLayerProjection(port: SharedEditorPort, lifecycle: Lifecycle) {
  const { state, freeze } = lifecycle;
  return createLayerMetadataProjection({
    busy: () => !state.lease || port.busy(),
    apply: (layers) => state.lease!.updateLayers!(layers),
    restrict: (layers) => state.lease?.cancelRestrictedGesture?.(layers),
    failed: freeze,
  });
}
export function createBindingLayerCommands(
  options: SharedEditorConnectionOptions,
  port: SharedEditorPort,
  initial: ReturnType<typeof captureSharedEditorDocument>,
  history: SharedHistory,
  lifecycle: Lifecycle,
) {
  return createSharedLayerCommands({
    metadata: initial.metadata,
    history,
    role: options.role,
    blocked: () => lifecycle.state.blocked,
    busy: port.busy,
    read: initial.validateLayers,
    changed: lifecycle.presentation.changed,
  });
}
