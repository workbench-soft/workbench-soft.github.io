import type { SharedEditorCommands, SharedRole } from './editor-port';
import type { createSharedRasterDocument } from './shared-raster';
import { sharedToolAccess } from './tool-access';
import { commandRole } from './editor-command-role';

export function createSharedEditorCommands(ports: {
  raster: ReturnType<typeof createSharedRasterDocument>;
  role: () => SharedRole;
  blocked: () => boolean;
  busy: () => boolean;
  flush: () => void;
  refresh: () => void;
  changed: () => void;
  failed: (error: unknown) => void;
}): SharedEditorCommands {
  const editable = () => !ports.blocked() && ['owner', 'editor'].includes(commandRole(ports.role));
  const moveHistory = (direction: 'undo' | 'redo') => {
    if (!editable() || ports.busy()) return;
    const available = direction === 'undo' ? ports.raster.canUndo() : ports.raster.canRedo();
    if (!available) return;
    try {
      if (ports.raster[direction]()) ports.changed();
      ports.refresh();
    } catch (error) {
      ports.failed(error);
    }
  };
  return {
    access(tool) {
      const access = sharedToolAccess(tool, commandRole(ports.role), !ports.blocked());
      if (!access.allowed && ports.blocked())
        return { allowed: false, reason: 'Shared editing is paused. Export your work or leave and rejoin.' };
      return access;
    },
    canUndo: () => editable() && ports.raster.canUndo(),
    canRedo: () => editable() && ports.raster.canRedo(),
    undo: () => moveHistory('undo'),
    redo: () => moveHistory('redo'),
    flush: ports.flush,
  };
}
