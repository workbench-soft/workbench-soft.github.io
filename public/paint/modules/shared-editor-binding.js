// Generated from src/paint/engine/shared-editor-binding.ts. Do not edit directly.
import { attachSharedEditor } from './shared-editor-attachment.js';
export function createSharedEditorBinding(ports) {
  const state = { current: null };
  const port = {
    ...(ports.updateLayers ? { layerMetadata: true } : {}),
    ...(ports.replaceDocument ? { documentV2: true } : {}),
    ...(ports.prepareV3 && ports.replaceDocument && ports.loadV3Attachment
      ? {
          rasterV3: true,
          attachV3: async (...args) => (await ports.loadV3Attachment())(ports, state)(...args),
        }
      : {}),
    busy: ports.busy,
    exportProject: ports.exportProject,
    async prepare() {
      if (state.current) throw new Error('Finish the current edit before joining a shared project.');
      await ports.ready?.();
      if (state.current || ports.busy()) throw new Error('Finish the current edit before joining a shared project.');
      await ports.prepareLocal?.();
    },
    attach: (document, commands) => attachSharedEditor(ports, state, document, commands),
  };
  return {
    port,
    get active() {
      return state.current !== null;
    },
    get commands() {
      return state.current?.commands;
    },
    access(tool) {
      return state.current?.commands.access(tool) ?? { allowed: true, reason: null };
    },
    flush() {
      state.current?.commands.flush();
    },
  };
}
