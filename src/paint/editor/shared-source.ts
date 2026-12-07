import { model } from './state-model.js';
import { recovery } from './state-recovery.js';
import { shared } from './state-shared.js';
import { surfaces } from './state-surfaces.js';
import { settleOpacity } from './document-raster.js';
import { documentState } from './document-capture.js';
import { refreshHistory } from './project-open.js';
import { renderLayers } from './layer-presentation.js';
import { reconcileSharedTool } from './shared-tool-recovery.js';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { loadV3Editor, currentV3Editor } from './shared-v3-editor-loader.js';
import type { ShareSourcePort } from '../collaboration/share-source-types';

export function initializeSharedSource() {
  let source: ReturnType<ReturnType<typeof currentV3Editor>['createVersionedShareSource']> | undefined;
  async function load() {
    await loadV3Editor();
    return (source ??= currentV3Editor().createVersionedShareSource({
      busy: shared.sharedEditor.port.busy,
      local: () => !shared.sharedEditor.active,
      revision: () => model.documentRevisions.revision,
      settle: settleOpacity,
      id: () => crypto.randomUUID(),
      name: () => recovery.projectName,
      state: documentState,
      cache: surfaces.rasterTransforms,
    }));
  }
  const port: ShareSourcePort = {
    preview: async (version) => (await load()).preview(version),
    capture(id, version) {
      if (!source) throw new Error('Review the artwork before sharing.');
      return source.capture(id, version);
    },
    async captureCurrent() {
      const commands = shared.sharedEditor.commands;
      const current = await load();
      if (
        !shared.sharedEditor.active ||
        shared.sharedEditor.commands !== commands ||
        (!shared.sharedHold &&
          (shared.sharedEditor.port.busy() || !shared.sharedEditor.commands?.document?.access('result').allowed))
      )
        throw new Error('Finish the current edit before capturing the shared project.');
      return current.captureCurrent();
    },
    hold(recovery = false) {
        if (
          !shared.sharedEditor.active ||
          shared.sharedHold ||
          shared.sharedEditor.port.busy() ||
          shared.sharedDocumentEdits.pending ||
          (!recovery && !shared.sharedEditor.commands?.document?.access('result').allowed)
        )
          throw new Error('Finish the current edit before changing the shared generation.');
        shared.sharedHold = true;
        model.loadingProject = true;
        refreshHistory();
        renderLayers();
        let held = true;
        return () => {
          if (!held) return;
          held = false;
          shared.sharedHold = false;
          model.loadingProject = false;
          reconcileSharedTool();
          refreshHistory();
          renderLayers();
          shared.sharedEditor.flush();
        };
    },
  };
  registerPaintPort(document, 'sharing-source', port);
}
