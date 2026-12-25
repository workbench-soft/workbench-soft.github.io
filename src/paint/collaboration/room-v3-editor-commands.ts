import type { SharedEditorCommands, SharedRole } from './editor-port';
import type { RoomV3Session } from './room-v3-session';
import { editorStatusErrors } from './editor-status-model';
import { sharedRasterTools } from './tool-access';
import { createV3RasterEditorCommands } from './room-v3-editor-raster';
import { createV3LayerEditorCommands } from './room-v3-editor-layers';
import { createV3DocumentEditorCommands } from './room-v3-editor-document';
import type { DocumentV2Layer } from './document-v2-types';

const localTools = new Set(['hand', 'eyedropper', 'rectSelect', 'ellipseSelect', 'lasso', 'wand', 'smart']);
// Retouch tools whose strokes passed the shared v3 acceptance. V1 and V2 rooms keep refusing them.
const retouchTools = new Set(['smudge', 'spotHealing', 'healing', 'smoothing', 'dodge', 'burn', 'clone']);

// These tools publish complete pixels through the document command.
const resultTools = new Set(['text', 'transform', 'inpaint']);

export function createV3EditorCommands(options: {
  session: () => RoomV3Session;
  role: () => SharedRole;
  epoch: number;
  busy: () => boolean;
  failed: (error: unknown) => void;
  resize?: true;
  rasterTarget?: (layerId: string, revision: number) => boolean;
  released?: () => void;
  layers?: () => readonly DocumentV2Layer[];
  restore?: () => Promise<void>;
}): SharedEditorCommands {
  /** The session itself knows whether the connection allows the step. */
  function idle() {
    if (options.busy()) return false;
    options.released?.();
    return options.role() !== 'viewer';
  }
  function capture() {
    const status = options.session().status();
    if (!idle() || status.phase !== 'ready' || status.busy || status.pending || status.revision === null) return null;
    return { epoch: options.epoch, revision: status.revision };
  }
  const raster = options.rasterTarget ? createV3RasterEditorCommands(options, options.rasterTarget) : undefined;
  const { layers, restore } = options;
  const move = (direction: 'undo' | 'redo') => {
    if (!idle()) return;
    const session = options.session();
    if (direction === 'undo' ? !session.status().canUndo : !session.status().canRedo) return;
    void session[direction]().catch(options.failed);
  };
  return {
    access(tool) {
      if (tool === 'hand' || tool === 'eyedropper') return { allowed: true, reason: null };
      if (tool === 'upscale' && options.resize && capture()) return { allowed: true, reason: null };
      const status = options.session().status();
      const rasterTool = retouchTools.has(tool) || sharedRasterTools.has(tool);
      if (status.rejected && rasterTool)
        return { allowed: false, reason: 'Export or discard the rejected change from Saved shared projects first.' };
      if (rasterTool && status.full && status.queued) return { allowed: false, reason: editorStatusErrors.storage };
      if (raster && rasterTool && options.role() !== 'viewer' && (status.phase === 'ready' || status.offline))
        return { allowed: true, reason: null };
      const available = localTools.has(tool) || (resultTools.has(tool) && !!layers && !!restore && !status.rejected);
      if (available && options.role() !== 'viewer' && status.phase === 'ready' && !status.busy)
        return { allowed: true, reason: null };
      return {
        allowed: false,
        reason: 'This tool is unavailable in the current shared room or connection state.',
      };
    },
    canUndo: () => idle() && options.session().status().canUndo,
    canRedo: () => idle() && options.session().status().canRedo,
    undo: () => move('undo'),
    redo: () => move('redo'),
    flush: () => {},
    ...(raster ? { raster } : {}),
    ...(layers ? { layers: createV3LayerEditorCommands({ ...options, layers }) } : {}),
    ...(layers && restore
      ? { document: createV3DocumentEditorCommands({ ...options, capture, layers, restore }) }
      : {}),
    correction: {
      capture,
      edit(input) {
        const current = capture();
        if (!current || current.epoch !== input.epoch || current.revision !== input.revision)
          return Promise.reject(new Error('Shared correction target changed.'));
        return options.session().edit(input);
      },
    },
  };
}
