import type { SharedEditorCommands, SharedRole } from './editor-port';
import type { RoomV3Session } from './room-v3-session';

const localTools = new Set(['hand', 'eyedropper', 'rectSelect', 'ellipseSelect', 'lasso', 'wand']);

export function createV3EditorCommands(options: {
  session: () => RoomV3Session;
  role: () => SharedRole;
  epoch: number;
  busy: () => boolean;
  failed: (error: unknown) => void;
}): SharedEditorCommands {
  function capture() {
    const status = options.session().status();
    if (
      options.role() === 'viewer' ||
      status.phase !== 'ready' ||
      status.busy ||
      status.pending ||
      status.revision === null ||
      options.busy()
    )
      return null;
    return { epoch: options.epoch, revision: status.revision };
  }
  const move = (direction: 'undo' | 'redo') => {
    if (!capture()) return;
    const session = options.session();
    if (direction === 'undo' ? !session.status().canUndo : !session.status().canRedo) return;
    void session[direction]().catch(options.failed);
  };
  return {
    access(tool) {
      if (tool === 'hand' || tool === 'eyedropper') return { allowed: true, reason: null };
      const status = options.session().status();
      if (localTools.has(tool) && options.role() !== 'viewer' && status.phase === 'ready' && !status.busy)
        return { allowed: true, reason: null };
      return {
        allowed: false,
        reason: 'Only synchronized correction and local selection tools are available in this room.',
      };
    },
    canUndo: () => !!capture() && options.session().status().canUndo,
    canRedo: () => !!capture() && options.session().status().canRedo,
    undo: () => move('undo'),
    redo: () => move('redo'),
    flush: () => {},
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
