import { decodeProject } from './project-decode.js';
import { restoreRecoveryRasters } from './recovery-raster-storage.js';
import type { DecodeOptions } from './project-decode.js';

type Layer = { id: number; canvas: HTMLCanvasElement };
type Options<L extends Layer> = DecodeOptions<L>['limits'] &
  Pick<DecodeOptions<L>, 'blendModes' | 'newLayer'> & {
    resizeHistory: WeakSet<object>;
    rasterTransforms?: DecodeOptions<L>['cache'];
  };

export async function decodeProjectState<L extends Layer>(
  project: unknown,
  draftId: string | null,
  pixels: Map<number, HTMLCanvasElement>,
  options: Options<L>,
) {
  const { maxPixels, maxLayers, maxLayerPixels, blendModes, newLayer, resizeHistory, rasterTransforms } = options;
  const restored = draftId ? await restoreRecoveryRasters(project, pixels) : project;
  const decoded = await decodeProject(restored, {
    limits: { maxPixels, maxLayers, maxLayerPixels },
    blendModes,
    recovery: Boolean(draftId),
    newLayer,
    pixels,
    cache: rasterTransforms,
  });
  const state = { ...decoded, revision: Symbol() };
  if ((project as { resized?: unknown }).resized) resizeHistory.add(state);
  return state;
}
