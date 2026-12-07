import type { SharedEditorPort } from '../collaboration/editor-port';
import { attachSharedEditor } from './shared-editor-attachment.js';
import type { SharedEditorBindingPorts, SharedEditorBindingState } from './shared-editor-binding-types';

// One exclusive lease suspends the local document without changing its history.
// This is an editor boundary, not authorization; the caller owns the room service.
export function createSharedEditorBinding<Local, Prepared>(ports: SharedEditorBindingPorts<Local, Prepared>) {
  const state: SharedEditorBindingState<Local> = { current: null };
  const port: SharedEditorPort = {
    ...(ports.updateLayers ? { layerMetadata: true as const } : {}),
    ...(ports.replaceDocument ? { documentV2: true as const } : {}),
    ...(ports.prepareV3 && ports.replaceDocument && ports.loadV3Attachment
      ? {
          rasterV3: true as const,
          attachV3: async (...args: Parameters<NonNullable<SharedEditorPort['attachV3']>>) =>
            (await ports.loadV3Attachment!())(ports, state)(...args),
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
    access(tool: string) {
      return state.current?.commands.access(tool) ?? { allowed: true, reason: null };
    },
    flush() {
      state.current?.commands.flush();
    },
  };
}
