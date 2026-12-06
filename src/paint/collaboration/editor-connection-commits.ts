import type { createCanvasRasterAdapter } from './canvas-raster-adapter';
import { connectRasterCommits } from './raster-commit-bridge';

export function connectSharedEditorCommits(
  target: EventTarget,
  adapter: ReturnType<typeof createCanvasRasterAdapter>,
  blocked: () => boolean,
  changed: () => void,
  rejected: (error: unknown) => void,
) {
  return connectRasterCommits(
    target,
    {
      ...adapter,
      commitPatch(id, patch) {
        if (blocked()) throw new Error('Shared editing is paused.');
        const committed = adapter.commitPatch(id, patch);
        if (committed) changed();
        return committed;
      },
    },
    rejected,
  );
}
