import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { RasterPatch } from './shared-raster';

export type FixtureCommit = { kind: string; layerKey: string; rasterizedText: boolean; patch: RasterPatch };
export function editorCommitFixture(target: EventTarget) {
  const listeners = new Set<(commit: FixtureCommit) => void>();
  return {
    mount: () =>
      registerPaintPort(target, 'raster-commits', {
        subscribe(listener: (commit: FixtureCommit) => void) {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
      }),
    publish(commit: FixtureCommit) {
      for (const listener of listeners) listener(commit);
    },
  };
}
