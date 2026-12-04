import type { EditorSharedPorts } from './shared-types';
import { inpaint } from './state-inpaint.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { shared } from './state-shared.js';
import { activeLayer } from './document-state.js';
import { discardSharedOpacity } from './shared-layer-actions.js';
import { cancelNavigation } from './pointer-events.js';
import { say } from './tool-settings.js';
import { setAltHeld, syncTemporaryTool } from './temporary-tools.js';
import { choose, updateGuide } from './tool-palette.js';
import { refreshHistory } from './project-open.js';
import { renderLayers } from './layer-presentation.js';

export function createSharedGuardPorts(): Pick<EditorSharedPorts, 'cancelRestrictedGesture' | 'cancel' | 'refresh'> {
  return {
    cancelRestrictedGesture(metadata) {
      const item = activeLayer();
      const next = metadata.find((layer) => layer.id === item.layerKey);
      if (next && !((next.locked && !item.locked) || (!next.visible && item.visible))) return;
      if (model.opacityTransaction.pending) discardSharedOpacity();
      if (input.gesture && input.gesture.kind !== 'pan') {
        cancelNavigation();
        say('The layer became locked or hidden. The unfinished stroke was canceled.');
      }
    },
    cancel() {
      discardSharedOpacity();
      cancelNavigation();
      if (!shared.sharedDocumentEdits.committing) {
        inpaint.aiRequest?.abort();
        shared.sharedDocumentEdits.cancel();
      }
    },
    refresh() {
      if (
        shared.sharedEditor.active &&
        model.opacityTransaction.pending &&
        !shared.sharedEditor.access('brush').allowed
      )
        discardSharedOpacity();
      if (shared.sharedEditor.active && !shared.sharedEditor.access(input.tool).allowed) {
        discardSharedOpacity();
        if (input.gesture) cancelNavigation();
        if (!shared.sharedDocumentEdits.starting && !shared.sharedDocumentEdits.pending) {
          setAltHeld(false);
          input.altReturnTool = null;
          choose('hand');
        }
      }
      syncTemporaryTool(false);
      refreshHistory();
      renderLayers();
      updateGuide();
    },
  };
}
