import { limits } from '../../../apps/paint/src/protocol-limits';
import type { SharedV3RasterCommands } from '../collaboration/editor-port';
import { createCorrectionLoader } from './color-correction-loader.js';

type Runtime = typeof import('./liquify-shared-preview.js');
let attempt = 0;
const preview = createCorrectionLoader<Runtime>(() => {
  const url = new URL('./modules/liquify-shared-preview.js', import.meta.url);
  if (attempt++) url.searchParams.set('retry', String(attempt));
  return import(url.href);
});

type Surfaces = () => readonly [CanvasRenderingContext2D, CanvasRenderingContext2D | undefined];

export async function openV3Liquify(
  currentCommands: () => SharedV3RasterCommands | undefined,
  layerId: string,
  surfaces: Surfaces,
  makeCanvas: () => HTMLCanvasElement,
  assertLayer: () => void,
) {
  const commands = currentCommands();
  const basis = commands?.capture(layerId);
  if (!commands || !basis) return { reason: 'busy' as const };
  const { epoch, revision } = basis;

  const assertCurrent = () => {
    assertLayer();
    const current = currentCommands() === commands && commands.capture(layerId);
    if (!current || current.epoch !== epoch || current.revision !== revision)
      throw new Error('Shared Liquify target changed.');
  };

  const { createSharedLiquifyPreviewSession } = await preview.load();
  assertCurrent();
  return {
    session: createSharedLiquifyPreviewSession(...surfaces(), {
      makeCanvas,
      maxBytes: limits.updateBytes,
      assertCurrent,
      async commit(patch, guard) {
        guard();
        await commands.commit({ ...basis, patch });
      },
    }),
  };
}
